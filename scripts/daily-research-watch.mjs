import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { dirname } from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const ARXIV_ENDPOINT = 'https://export.arxiv.org/api/query';
const GOOGLE_TRENDS_ENDPOINT = 'https://trends.google.com/trending/rss';
const USER_AGENT = 'RoboSkin.ai Research Watch/1.0 (+https://roboskin.ai/editorial-policy)';
const TREND_GEOGRAPHIES = ['US', 'GB', 'DE', 'CA'];
const ARXIV_QUERY_BATCH_SIZE = 3;
const ARXIV_BATCH_MAX_RESULTS = 12;
const ARXIV_BATCH_DELAY_MS = 3_000;
// 12 sources × (20s fetch + 20s curl) + delays leaves room in the existing 10m job.
const SOURCE_TIMEOUT_MS = 20_000;
const execFileAsync = promisify(execFile);

const topicMatchers = [
  ['robot learning', /\b(?:robot learning|robotic learning|imitation learning|reinforcement learning for robots?|sim-to-real)\b/i],
  ['robot manipulation', /\b(?:robot(?:ic)? manipulation|dexterous manipulation|contact-rich manipulation)\b/i],
  ['robot VLA', /\b(?:vision-language-action|vision language action|vla)\b/i],
  ['robot foundation model', /\brobot(?:ics)? foundation model\b/i],
  ['robotics', /\brobot(?:s|ics|ic)?\b/i],
  ['humanoid robot', /\bhumanoid(?: robot| robotics)?\b/i],
  ['robot skin', /\brobot(?:ic)? skin\b/i],
  ['electronic skin', /\belectronic skin\b|\be-skin\b/i],
  ['tactile sensing', /\btactile\b/i],
  ['physical AI', /\bphysical ai\b/i],
  ['artificial intelligence', /\bartificial intelligence\b|\bai\b/i],
  ['automation', /\bautomation\b/i],
  ['sensors', /\bsensors?\b/i],
  ['NVIDIA', /\bnvidia\b/i],
  ['Tesla', /\btesla\b/i],
  ['Unitree', /\bunitree\b/i],
  ['Boston Dynamics', /\bboston dynamics\b/i],
  ['Figure AI', /\bfigure ai\b/i],
  ['OpenAI', /\bopenai\b/i],
];

const arxivQueryTerms = [
  'all:"robot skin"',
  'all:"electronic skin" AND (all:robot OR all:robotic)',
  'all:"tactile sensor" AND (all:robot OR all:manipulation)',
  'all:"tactile sensing" AND all:robot',
  'all:"physical AI"',
  'all:"humanoid robot"',
  'all:"robot learning"',
  'all:"robot manipulation"',
  '(all:"vision-language-action" OR all:"vision language action") AND (all:robot OR all:robotics)',
  'all:"visuo-tactile"',
  'all:"tactile world model"',
].map((term) => `(${term})`);

export function buildArxivUrls() {
  const urls = [];

  for (let index = 0; index < arxivQueryTerms.length; index += ARXIV_QUERY_BATCH_SIZE) {
    const url = new URL(ARXIV_ENDPOINT);
    url.search = new URLSearchParams({
      search_query: arxivQueryTerms.slice(index, index + ARXIV_QUERY_BATCH_SIZE).join(' OR '),
      start: '0',
      max_results: String(ARXIV_BATCH_MAX_RESULTS),
      sortBy: 'submittedDate',
      sortOrder: 'descending',
    }).toString();
    urls.push(url);
  }

  // Submitted-date discovery alone misses substantive revisions of older papers.
  return [...urls, ...urls.map((original) => {
    const revised = new URL(original);
    revised.searchParams.set('sortBy', 'lastUpdatedDate');
    return revised;
  })];
}

function decodeXml(value = '') {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = block.match(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}>`, 'i'));
  return decodeXml(match?.[1]);
}

function extractBlocks(xml, tag) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...xml.matchAll(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}>`, 'gi'))]
    .map((match) => match[1]);
}

function matchTopics(text) {
  return topicMatchers.filter(([, matcher]) => matcher.test(text)).map(([label]) => label);
}

export function parseArxivFeed(xml) {
  return extractBlocks(xml, 'entry').map((entry) => {
    const authors = extractBlocks(entry, 'author').map((author) => extractTag(author, 'name')).filter(Boolean);
    const categories = [...entry.matchAll(/<category[^>]*term=["']([^"']+)["'][^>]*\/?\s*>/gi)]
      .map((match) => decodeXml(match[1]));
    const sourceUrl = extractTag(entry, 'id').replace(/^http:/, 'https:');
    const title = extractTag(entry, 'title');
    const summary = extractTag(entry, 'summary');
    const topics = matchTopics(`${title} ${summary}`);

    return {
      id: sourceUrl.split('/').pop()?.replace(/v\d+$/, '') ?? sourceUrl,
      title,
      sourceUrl,
      published: extractTag(entry, 'published'),
      updated: extractTag(entry, 'updated'),
      authors,
      categories,
      summary,
      topics,
      relevanceScore: topics.length,
    };
  }).filter((entry) => entry.title && entry.sourceUrl);
}

export function parseGoogleTrendsFeed(xml, geo) {
  return extractBlocks(xml, 'item').map((item) => {
    const newsItems = extractBlocks(item, 'ht:news_item').map((newsItem) => ({
      title: extractTag(newsItem, 'ht:news_item_title'),
      source: extractTag(newsItem, 'ht:news_item_source'),
      url: extractTag(newsItem, 'ht:news_item_url'),
    })).filter((newsItem) => newsItem.title || newsItem.url);
    const title = extractTag(item, 'title');
    const topics = matchTopics(`${title} ${extractTag(item, 'description')} ${newsItems.map((entry) => entry.title).join(' ')}`);

    return {
      geo,
      title,
      traffic: extractTag(item, 'ht:approx_traffic'),
      published: extractTag(item, 'pubDate'),
      exploreUrl: extractTag(item, 'link'),
      newsItems,
      topics,
    };
  }).filter((entry) => entry.title && entry.topics.length > 0);
}

async function fetchText(url) {
  let fetchError = '';

  try {
    const response = await fetch(url, {
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
    });

    if (response.ok) {
      return { ok: true, status: response.status, error: '', text: await response.text(), transport: 'fetch' };
    }
    fetchError = `HTTP ${response.status}`;
  } catch (error) {
    const causeCode = error instanceof Error && error.cause && typeof error.cause === 'object' && 'code' in error.cause
      ? String(error.cause.code)
      : '';
    fetchError = `${error instanceof Error ? error.message : String(error)}${causeCode ? ` (${causeCode})` : ''}`;
  }

  try {
    const executable = process.platform === 'win32' ? 'curl.exe' : 'curl';
    const { stdout } = await execFileAsync(executable, [
      '--fail',
      '--location',
      '--silent',
      '--show-error',
      '--max-time',
      String(SOURCE_TIMEOUT_MS / 1_000),
      '--header',
      `User-Agent: ${USER_AGENT}`,
      '--header',
      'Accept: application/atom+xml, application/rss+xml, application/xml;q=0.9, text/xml;q=0.8',
      url.toString(),
    ], { encoding: 'utf8', maxBuffer: 5 * 1024 * 1024 });

    return { ok: true, status: 200, error: '', text: stdout, transport: 'curl' };
  } catch (error) {
    const exitCode = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'unknown';
    return { ok: false, status: 0, error: `${fetchError}; curl fallback failed (exit ${exitCode})`, text: '', transport: 'none' };
  }
}

function escapeTable(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
}

function truncate(value, length = 520) {
  return value.length <= length ? value : `${value.slice(0, length - 1).trimEnd()}…`;
}

// Use explicit title evidence for triage. A passing mention in an abstract
// is too weak to displace a paper about sensor hardware or a data release.
function tactileReviewRoute(title) {
  const touch = /\b(?:visuo|vision|video)?[- ]?tactile\b|\bhaptics?\b|\btouch\b/i.test(title);
  if (touch && /\b(?:data[ -]?sets?|data collection|demonstration corpus)\b/i.test(title)) return '/datasets';
  if (/\b(?:grippers?|grasping)\b/i.test(title) && /\bslip (?:detection|prediction)\b/i.test(title) && touch) {
    return '/applications/robot-gripper-tactile-sensor';
  }
  if (/\b(?:visuo[- ]?)?tactile (?:force |pressure |sensor )?(?:sensors?|arrays?|taxels?)\b/i.test(title)) return '/sensors';
  return null;
}

export function routePaper(paper) {
  if (paper.existingPath) return paper.existingPath;
  const focus = tactileReviewRoute(paper.title);
  if (focus === '/datasets') return focus;
  if (/world[ -](?:action[ -])?model/i.test(paper.title)) return '/robot-world-models';
  if (/tactile.*simulat|simulat.*tactile/i.test(paper.title)) return '/tactile-manipulation';
  if (focus) return focus;
  if (paper.topics.includes('robot skin') || paper.topics.includes('electronic skin')) return '/robot-skin';
  if (paper.topics.includes('humanoid robot')) return '/humanoid-robots';
  if (paper.topics.includes('robot foundation model')) return '/robot-foundation-models';
  if (paper.topics.includes('robot VLA')) return '/robot-vla-models';
  if (paper.topics.includes('robot learning')) return '/robot-learning';
  if (paper.topics.includes('robot manipulation')) return '/robot-manipulation';
  if (paper.topics.includes('tactile sensing') || paper.topics.includes('sensors')) return '/tactile-ai';
  if (paper.topics.includes('physical AI')) return '/physical-ai';
  return '/research';
}

// Read canonical article ownership without executing site code or adding dependencies
// to the read-only research workflow. Index the record's primary source only:
// references to another paper do not give this page ownership of that paper.
export function indexPublishedPapers(sources) {
  const index = new Map();
  for (const { text, prefix } of sources) {
    const records = [...text.matchAll(/^\s*id:\s*['"]([^'"]+)['"]/gm)];
    for (let i = 0; i < records.length; i++) {
      const record = text.slice(records[i].index, records[i + 1]?.index ?? text.length);
      const source = record.match(/^\s*sourceUrl:\s*['"]https:\/\/arxiv\.org\/(?:abs|html)\/(\d{4}\.\d{4,5})(?:v\d+)?['"]/m);
      if (source && !index.has(source[1])) index.set(source[1], `${prefix}/${records[i][1]}`);
    }
  }
  return index;
}

export function preparePaperCandidates(papers, publishedIndex = new Map()) {
  const byId = new Map();
  for (const paper of papers) {
    const previous = byId.get(paper.id);
    if (!previous || paper.updated > previous.updated) byId.set(paper.id, paper);
  }
  return [...byId.values()].map((paper) => {
    const existingPath = publishedIndex.get(paper.id);
    return {
      ...paper,
      existingPath: existingPath || null,
      editorialAction: existingPath ? 'review-existing-page' : 'review-primary-source',
    };
  }).sort((a, b) => Number(Boolean(tactileReviewRoute(b.title))) - Number(Boolean(tactileReviewRoute(a.title)))
    || (b.updated || b.published).localeCompare(a.updated || a.published)
    || b.relevanceScore - a.relevanceScore);
}

function shanghaiDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function buildReport({ generatedAt, papers, trends, sourceHealth }) {
  const dateKey = shanghaiDateKey(new Date(generatedAt));
  const paperRows = papers.length > 0
    ? papers.slice(0, 10).map((paper) => `| ${paper.published.slice(0, 10)} / ${(paper.updated || paper.published).slice(0, 10)} | [${escapeTable(paper.title)}](${paper.sourceUrl}) | ${escapeTable(paper.topics.join(', ') || 'query match')} | ${paper.existingPath ? 'Review existing page' : 'Review for'} ${routePaper(paper)} | ${paper.relevanceScore} |`).join('\n')
    : sourceHealth.arxiv.ok
      ? '| — | No paper candidates returned by a complete arXiv response | — | — | — |'
      : sourceHealth.arxiv.partial
        ? '| — | arXiv response was partial; candidate count is incomplete | — | Review source health before editorial use | — |'
        : '| — | arXiv source failed; candidate count is unavailable | — | Retry the source before editorial use | — |';
  const trendRows = trends.length > 0
    ? trends.map((trend) => `| ${trend.geo} | [${escapeTable(trend.title)}](${trend.exploreUrl}) | ${escapeTable(trend.traffic || 'not reported')} | ${escapeTable(trend.topics.join(', '))} |`).join('\n')
    : sourceHealth.trends.length > 0 && sourceHealth.trends.every((source) => source.ok)
      ? '| — | No robotics-related daily trend crossed the filter | — | No relevance inflation |'
      : '| — | Trend coverage incomplete or unavailable | — | Source failure is not zero demand |';
  const paperDetails = papers.slice(0, 10).map((paper, index) => [
    `### ${index + 1}. ${paper.title}`,
    '',
    `- Source: ${paper.sourceUrl}`,
    `- Published: ${paper.published || 'not reported'}`,
    `- Source updated: ${paper.updated || 'not reported'}; a revision is not a new first publication`,
    `- Authors: ${paper.authors.join(', ') || 'not reported'}`,
    `- Categories: ${paper.categories.join(', ') || 'not reported'}`,
    `- Matched topics: ${paper.topics.join(', ') || 'query match only'}`,
    `- Evidence stage: arXiv preprint; automated discovery only`,
    `- Proposed action: ${paper.existingPath ? 'review the existing canonical article' : 'review the full paper for a possible resource update'} at ${routePaper(paper)}; do not create a URL at queue stage`,
    `- Evidence limitation: abstract-level metadata only; reported values and claims have not yet been checked against the full paper`,
    `- Abstract excerpt: ${truncate(paper.summary)}`,
  ].join('\n')).join('\n\n');

  const arxivHealth = sourceHealth.arxiv.ok
    ? `OK via ${sourceHealth.arxiv.transport || 'fetch'} (${papers.length} parsed candidates from ${sourceHealth.arxiv.totalBatches ?? 1} complete batch${(sourceHealth.arxiv.totalBatches ?? 1) === 1 ? '' : 'es'})`
    : sourceHealth.arxiv.partial
      ? `PARTIAL — ${sourceHealth.arxiv.completedBatches ?? 0}/${sourceHealth.arxiv.totalBatches ?? '?'} query batches succeeded; ${papers.length} candidates were parsed from incomplete results; ${sourceHealth.arxiv.error}`
      : `FAILED — candidate count unavailable; ${sourceHealth.arxiv.error}`;
  const paperDetailsFallback = sourceHealth.arxiv.ok
    ? 'No paper detail is available for this complete run.'
    : sourceHealth.arxiv.partial
      ? 'No paper detail is available from the successful batches; the arXiv result set is incomplete, not zero.'
      : 'No paper detail is available because the arXiv source failed; the candidate count is unknown, not zero.';

  return `# RoboSkin.ai Daily Research Watch — ${dateKey}

Generated: ${generatedAt}
Editorial status: **candidate queue — nothing in this report is automatically published**

## Source health

- arXiv API: ${arxivHealth}
${sourceHealth.trends.map((source) => `- Google Trends ${source.geo}: ${source.ok ? `OK via ${source.transport || 'fetch'}` : `FAILED — ${source.error}`}`).join('\n')}

## Priority paper candidates

Review tactile datasets, sensor hardware and gripper slip studies first. For data releases, check a file, its terms and the split. For sensors, check the signal, reference measurement and task outcome. Record which steps can be reproduced and what remains untested. Keep each existing article as the primary destination for its revisions.

Both searches are deduplicated by arXiv ID. Explicit title matches appear first, then other topics. Each group is sorted by source update date. The search window and displayed results are limited.

| First published / updated | Paper | Matched topic | Proposed action | Topic matches (not demand) |
| --- | --- | --- | --- | ---: |
${paperRows}

${paperDetails || paperDetailsFallback}

## Google Trends daily signals

The RSS filter checks current daily searches in the United States, United Kingdom, Germany, and Canada. An empty complete response means no robotics-related term crossed the relevance filter. Failed markets remain unavailable. These daily signals are not keyword monthly search volumes or the weekly normalized Trends comparison.

| Market | Query | Approximate traffic | Matched topic |
| --- | --- | --- | --- |
${trendRows}

## Stable keyword-cluster checks

| Large term | Canonical route | Daily role |
| --- | --- | --- |
| tactile datasets | /datasets | Verify file availability, code and data terms, episode boundaries and reproducible checks. |
| tactile sensors | /sensors | Compare the signal, mounting and timing constraints for a specific task. |
| robotics | /research | Broad discovery term; route visitors into source-backed research rather than a thin generic page. |
| Physical AI | /physical-ai | Own the definition and connect physical intelligence to touch, control, and evidence. |
| humanoid robot | /humanoid-robots | Connect the broad embodiment term to Physical AI, whole-body touch, hands, and safety evidence. |
| robot learning | /robot-learning | Track demonstrations, reinforcement, robot datasets, sim-to-real transfer, tactile feedback, and real-world evaluation. |
| robot manipulation | /robot-manipulation | Track learning, grasping, dexterity, contact-rich control, and tactile feedback. |
| robot VLA | /robot-vla-models | Track vision-language-action interfaces, robot actions, embodiments, and evaluation. |
| robot foundation model | /robot-foundation-models | Track model roles, training data, embodiment transfer, access, tactile input, and evidence boundaries. |
| robot skin | /robot-skin | Preserve the site's core topical authority and commercial-intent entry point. |
| tactile sensor | /guides/tactile-sensor-for-robots | Capture component-level intent and route readers into benchmarks and the research index. |

- [Robotics / humanoid robot / robot manipulation / Physical AI / vision-language-action](https://trends.google.com/trends/explore?q=robotics,humanoid%20robot,robot%20manipulation,Physical%20AI,vision-language-action&hl=en)
- [Robot learning / imitation learning / reinforcement learning robotics / sim-to-real / robot datasets](https://trends.google.com/trends/explore?q=robot%20learning,imitation%20learning,reinforcement%20learning%20robotics,sim-to-real,robot%20datasets&hl=en)
- [Robot skin / electronic skin / tactile sensor / Physical AI / humanoid robot](https://trends.google.com/trends/explore?date=today%205-y&q=robot%20skin,electronic%20skin,tactile%20sensor,physical%20AI,humanoid%20robot)

## Editorial next action

1. Select at most one candidate with a primary source and a real evidence gap.
2. Read the full paper before drafting; verify values, dates, limitations, affiliations, and evidence status.
3. Prefer updating an existing canonical page when the search intent is already covered.
4. Publish a new URL only when it adds distinct source-backed value; never publish this queue verbatim.
5. Pair each accepted news item with a factual update to its long-lived dataset, sensor or research resource; a related link alone is insufficient.
6. Record the source version, primary query, resource update, limitations and accepted/rejected decision in the editorial log. Complete evidence and human content review before publication.
`;
}

export async function runResearchWatch({ outputPath = '.artifacts/daily-research-watch.md', now = new Date() } = {}) {
  const arxivUrls = buildArxivUrls();
  const arxivResponses = [];

  for (const [index, arxivUrl] of arxivUrls.entries()) {
    arxivResponses.push(await fetchText(arxivUrl));
    if (index < arxivUrls.length - 1) await delay(ARXIV_BATCH_DELAY_MS);
  }

  const trendResponses = [];

  for (const geo of TREND_GEOGRAPHIES) {
    trendResponses.push(await fetchText(`${GOOGLE_TRENDS_ENDPOINT}?geo=${geo}`));
    await delay(350);
  }

  const publishedIndex = indexPublishedPapers(await Promise.all([
    ['../src/lib/blog-data.ts', '/research'],
    ['../src/lib/news-data.ts', '/news'],
  ].map(async ([path, prefix]) => ({ text: await readFile(new URL(path, import.meta.url), 'utf8'), prefix }))));
  const papers = preparePaperCandidates(arxivResponses
    .filter((response) => response.ok)
    .flatMap((response) => parseArxivFeed(response.text)), publishedIndex).slice(0, 30);
  const trends = trendResponses.flatMap((response, index) => response.ok
    ? parseGoogleTrendsFeed(response.text, TREND_GEOGRAPHIES[index])
    : []);
  const failedArxivBatches = arxivResponses
    .map((response, index) => ({ response, index }))
    .filter(({ response }) => !response.ok);
  const completedArxivBatches = arxivResponses.length - failedArxivBatches.length;
  const sourceHealth = {
    arxiv: {
      ok: failedArxivBatches.length === 0,
      partial: completedArxivBatches > 0 && failedArxivBatches.length > 0,
      status: failedArxivBatches.length === 0 ? 200 : 0,
      error: failedArxivBatches.map(({ response, index }) => `batch ${index + 1}: ${response.error}`).join(' | '),
      transport: [...new Set(arxivResponses.filter((response) => response.ok).map((response) => response.transport))].join('+') || 'none',
      completedBatches: completedArxivBatches,
      totalBatches: arxivResponses.length,
    },
    trends: trendResponses.map((response, index) => ({
      geo: TREND_GEOGRAPHIES[index],
      ok: response.ok,
      status: response.status,
      error: response.error,
      transport: response.transport,
    })),
  };
  const generatedAt = now.toISOString();
  const report = buildReport({ generatedAt, papers, trends, sourceHealth });
  const jsonPath = outputPath.replace(/\.md$/i, '.json');

  await mkdir(dirname(outputPath), { recursive: true });
  await Promise.all([
    writeFile(outputPath, report, 'utf8'),
    writeFile(jsonPath, `${JSON.stringify({ generatedAt, papers, trends, sourceHealth }, null, 2)}\n`, 'utf8'),
  ]);

  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, report, 'utf8');
  }

  if (sourceHealth.arxiv.ok) {
    console.log(`Research watch wrote ${papers.length} paper candidates and ${trends.length} trend matches to ${outputPath}`);
  } else if (sourceHealth.arxiv.partial) {
    console.warn(`Research watch arXiv result is partial (${completedArxivBatches}/${arxivResponses.length} batches); wrote ${papers.length} incomplete paper candidates and ${trends.length} trend matches to ${outputPath}`);
  } else {
    console.error(`Research watch arXiv source failed; paper candidate count is unavailable. Wrote ${trends.length} trend matches to ${outputPath}`);
  }

  if (!sourceHealth.arxiv.ok) {
    process.exitCode = 1;
  }

  return { outputPath, jsonPath, papers, trends, sourceHealth };
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  await runResearchWatch({ outputPath: process.argv[2] || '.artifacts/daily-research-watch.md' });
}
