import { isLibraryCatalog } from '../src/lib/library-search.mjs';
import domino from '@mixmark-io/domino';
import { parseCsv } from './lib/research-index-csv.mjs';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { getNewsletterConfig } from '../src/lib/newsletter-config.mjs';
import { getDatasetEvidence } from '../src/lib/dataset-evidence.mjs';
import { validateDatasetDistributions } from './lib/dataset-structured-data.mjs';
import { inspectWorkingPaper } from './lib/working-paper-contract.mjs';
import { canonicalFor, canonicalFromHtml, canonicalOrigin } from './lib/release-urls.mjs';

const root = process.cwd();
const out = path.join(root, 'out');
const protectedUrls = JSON.parse(await readFile(path.join(root, 'config/protected-urls.json'), 'utf8'));
const noindexUrls = JSON.parse(await readFile(path.join(root, 'config/noindex-urls.json'), 'utf8'));
const redirects = JSON.parse(await readFile(path.join(root, 'config/protected-redirects.json'), 'utf8'));
const knowledgeGraphContract = JSON.parse(await readFile(path.join(root, 'config/knowledge-graph-contract.json'), 'utf8'));
const vercelConfig = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
let verifiedGraphEntityCount;
let verifiedResearchIndexCount;
let verifiedRssItemCount;
let verifiedSitemapUrlCount;

const exists = async (file) => access(file).then(() => true, () => false);
const candidatesFor = (pathname) => {
  if (pathname === '/') return [path.join(out, 'index.html')];
  const relative = pathname.replace(/^\//, '');
  return [path.join(out, `${relative}.html`), path.join(out, relative, 'index.html')];
};

async function listHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return listHtmlFiles(absolute);
    return entry.isFile() && entry.name.endsWith('.html') ? [absolute] : [];
  }));
  return nested.flat();
}

function parseJsonLd(html, label, failures) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length === 0) failures.push(`${label}: missing JSON-LD`);

  return blocks.flatMap((match, index) => {
    try {
      return [JSON.parse(match[1])];
    } catch (error) {
      failures.push(`${label}: JSON-LD block ${index + 1} is invalid (${error.message})`);
      return [];
    }
  });
}


const failures = [];
const inquiryLinkPages = new Set([
  '/', '/datasets', '/research-index', '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026',
]);
for (const absoluteUrl of protectedUrls) {
  const { pathname } = new URL(absoluteUrl);
  const candidates = candidatesFor(pathname);
  const outputFile = (await Promise.all(candidates.map(async (file) => [file, await exists(file)])))
    .find(([, present]) => present)?.[0];

  if (!outputFile) {
    if (!redirects[pathname]) failures.push(`${pathname}: missing export and redirect`);
    continue;
  }

  const html = await readFile(outputFile, 'utf8');
  if (/<a\b[^>]*\bhref=["'](?:https:\/\/roboskin\.ai)?\/research-services\?[^"']*["']/i.test(html)) {
    failures.push(`${pathname}: internal inquiry links must use the canonical path`);
  }
  if (inquiryLinkPages.has(pathname) && !/<a\b[^>]*\bhref=["']\/research-services#inquiry["']/i.test(html)) {
    failures.push(`${pathname}: missing the direct link to the inquiry form`);
  }
  const expectedPath = redirects[pathname] ?? pathname;
  const expectedCanonical = canonicalFor(expectedPath);
  const canonical = canonicalFromHtml(html);
  if (canonical !== expectedCanonical) failures.push(`${pathname}: expected canonical ${expectedCanonical}`);
  if ((html.match(/<h1\b/gi) ?? []).length !== 1) failures.push(`${pathname}: expected one H1`);
  if ((html.match(/<title>/gi) ?? []).length !== 1) failures.push(`${pathname}: expected one title`);
  if (!/<meta name="robots" content="index, follow"/i.test(html)) failures.push(`${pathname}: missing indexable robots metadata`);
  const jsonLd = parseJsonLd(html, pathname, failures);
  failures.push(...validateDatasetDistributions(jsonLd).map(error => `${pathname}: ${error}`));
  const paper = inspectWorkingPaper(html, jsonLd, pathname);
  failures.push(...paper.errors.map(error => `${pathname}: ${error}`));
  for (const download of paper.downloads) {
    if (!(await exists(path.join(out, download.slice(1))))) failures.push(`${pathname}: missing exported download ${download}`);
  }
  if (/www\.roboskin\.ai|https:\/\/[^"'<]*\.vercel\.app/i.test(`${canonical ?? ''}${JSON.stringify(jsonLd)}`)) {
    failures.push(`${pathname}: canonical or JSON-LD leaks a non-apex host`);
  }
}

for (const absoluteUrl of noindexUrls) {
  const { pathname } = new URL(absoluteUrl);
  const candidates = candidatesFor(pathname);
  const outputFile = (await Promise.all(candidates.map(async (file) => [file, await exists(file)])))
    .find(([, present]) => present)?.[0];

  if (!outputFile) {
    failures.push(`${pathname}: missing noindex export`);
    continue;
  }

  const html = await readFile(outputFile, 'utf8');
  if (/<link[^>]+type="text\/markdown"[^>]+_agent-markdown/i.test(html)) failures.push(pathname + ': noindex page advertises a Markdown file');
  if (canonicalFromHtml(html) !== canonicalFor(pathname)) failures.push(`${pathname}: invalid noindex canonical`);
  if ((html.match(/<h1\b/gi) ?? []).length !== 1) failures.push(`${pathname}: expected one H1`);
  if ((html.match(/<title>/gi) ?? []).length !== 1) failures.push(`${pathname}: expected one title`);
  if (!/<meta name="robots" content="noindex, follow"/i.test(html)) failures.push(`${pathname}: missing noindex, follow metadata`);
}

for (const file of ['crawler-robots.txt', 'sitemap.xml', 'news-sitemap.xml', 'research-index.csv', 'research-index.json', 'knowledge-graph.json', 'feed.xml', 'deployment.json', 'llms.txt', 'llms-full.txt']) {
  if (!(await exists(path.join(out, file)))) failures.push(`/${file}: missing generated output`);
}

for (const [pathname, relativeMarkdown] of [
  ['/', 'index.md'],
  ['/robot-skin', 'robot-skin.md'],
  ['/tactile-ai', 'tactile-ai.md'],
  ['/physical-ai', 'physical-ai.md'],
  ['/research-index', 'research-index.md'],
  ['/404', '404.md'],
]) {
  const markdownPath = path.join(out, '_agent-markdown', relativeMarkdown);
  if (!(await exists(markdownPath))) {
    failures.push(`${pathname}: missing agent Markdown representation`);
    continue;
  }
  const markdown = await readFile(markdownPath, 'utf8');
  if (pathname === '/404') {
    if (!markdown.startsWith('Status: 404 Not Found') || !markdown.includes('/sitemap.xml') || !markdown.includes('/llms.txt')) {
      failures.push('/404: incomplete agent recovery Markdown');
    }
  } else if (!markdown.startsWith(`Canonical URL: ${canonicalFor(pathname)}`) || !/^#\s+\S/m.test(markdown)) {
    failures.push(`${pathname}: invalid agent Markdown identity or heading`);
  }
  if (/<script\b|__next_f|self\.__next_f/i.test(markdown)) failures.push(`${pathname}: agent Markdown leaks framework payloads`);
}

const crawlerRobotsRoute = vercelConfig.routes?.find((route) => route.src === '/robots\\.txt');
if (crawlerRobotsRoute?.dest !== '/crawler-robots.txt'
  || !crawlerRobotsRoute.missing?.some((condition) => condition.type === 'header' && condition.key.toLowerCase() === 'rsc')
  || crawlerRobotsRoute.headers?.['Content-Type'] !== 'text/plain; charset=utf-8') {
  failures.push('/robots.txt: missing the non-RSC Vercel route to the crawler policy');
}

if (failures.length === 0) {
  const crawlerRobots = await readFile(path.join(out, 'crawler-robots.txt'), 'utf8');
  if (!/^User-agent:\s*\*/i.test(crawlerRobots)
    || !/^Allow:\s*\/$/im.test(crawlerRobots)
    || !crawlerRobots.includes('Sitemap: https://roboskin.ai/sitemap.xml')
    || !crawlerRobots.includes('Sitemap: https://roboskin.ai/news-sitemap.xml')
    || crawlerRobots.includes('$Sreact.fragment')
    || crawlerRobots.length > 2048) {
    failures.push('/crawler-robots.txt: invalid crawler policy');
  }

  const newsletterEndpoint = getNewsletterConfig(process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT, process.env.NEXT_PUBLIC_NEWSLETTER_VERIFIED_ON, process.env.NEXT_PUBLIC_NEWSLETTER_UNSUBSCRIBE_URL)?.endpoint ?? null;
  const htmlFiles = await listHtmlFiles(out);
  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    const label = `/${path.relative(out, file).replaceAll('\\', '/')}`;
    // A real href plus its character offset in an RSC key looks like a second URL.
    const payload = html.replaceAll('\\"', '"');
    if (/\["\$","a","(\/[^"]+)-\d+",\{"href":"\1"/.test(payload)) {
      failures.push(`${label}: serialized article key exposes a fictitious URL`);
    }
    const unavailable = html.match(/<section[^>]+class="[^"]*newsletter-form-unavailable[^"]*"[^>]*>[\s\S]*?<\/section>/i)?.[0];
    const providerForm = html.match(/<form[^>]+class="[^"]*newsletter-form[^"]*"[^>]*>[\s\S]*?<\/form>/i)?.[0];

    if (!newsletterEndpoint) {
      if (!unavailable) {
        failures.push(`${label}: missing closed Newsletter state`);
        continue;
      }
      if (providerForm) failures.push(`${label}: renders a Newsletter form without a valid HTTPS endpoint`);
      if (!unavailable.includes('Free newsletter is not open yet') || !unavailable.includes('/rss')) {
        failures.push(`${label}: closed Newsletter state is missing its status or RSS route`);
      }
      if (/<form\b|<input\b|\baction=|\bmethod=|Confirm by email|Unsubscribe at any time/i.test(unavailable)) {
        failures.push(`${label}: closed Newsletter state contains an email field, submit target, or confirmation promise`);
      }
    } else {
      if (!providerForm) {
        failures.push(`${label}: missing configured Newsletter provider form`);
        continue;
      }
      if (!/method="post"/i.test(providerForm) || !/type="email"/i.test(providerForm) || !/name="email"/i.test(providerForm) || !/name="embed" value="1"/i.test(providerForm)) {
        failures.push(`${label}: configured Newsletter form is missing its POST, email, or embed fields`);
      }
      if (!providerForm.includes(`action="${newsletterEndpoint}"`)) {
        failures.push(`${label}: configured Newsletter form does not use the validated HTTPS endpoint`);
      }
    }
  }

  const deployment = JSON.parse(await readFile(path.join(out, 'deployment.json'), 'utf8'));
  if (typeof deployment.commitSha !== 'string' || deployment.commitSha.length === 0) failures.push('/deployment.json: missing commit identity');
  const sitemapXml = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
  const sitemapEntries = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => ({
    url: match[1].match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
    lastModified: match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim(),
  }));
  const sitemapLocs = sitemapEntries.map((entry) => entry.url).filter(Boolean);
  const sitemapUrls = new Set(sitemapLocs);
  verifiedSitemapUrlCount = sitemapUrls.size;
  const searchCatalog = JSON.parse(await readFile(path.join(out, 'library-search.json'), 'utf8'));
  if (!isLibraryCatalog(searchCatalog)) throw new Error('/library-search.json: invalid or duplicate search entries');
  const destinations = new Set(searchCatalog.map(([href]) => href));
  const sitemapPaths = new Set(sitemapLocs.map((url) => new URL(url).pathname));
  for (const [href] of searchCatalog) {
    if (!sitemapPaths.has(href.split('#')[0])) failures.push(`Search destination outside sitemap: ${href}`);
  }
  const expectedSitemapUrls = new Set([
    ...protectedUrls.filter((url) => !redirects[new URL(url).pathname]),
    canonicalFor('/research-index'),
  ]);
  const unexpectedSitemapUrls = sitemapLocs.filter((url) => !expectedSitemapUrls.has(url));
  const missingSitemapUrls = [...expectedSitemapUrls].filter((url) => !sitemapUrls.has(url));
  const invalidSitemapUrls = sitemapLocs.filter((url) => new URL(url).origin !== canonicalOrigin);
  if (sitemapLocs.length !== sitemapUrls.size) failures.push('/sitemap.xml: duplicate loc entries');
  if (unexpectedSitemapUrls.length) failures.push(`/sitemap.xml: unexpected URLs ${unexpectedSitemapUrls.join(', ')}`);
  if (missingSitemapUrls.length) failures.push(`/sitemap.xml: missing URLs ${missingSitemapUrls.join(', ')}`);
  if (invalidSitemapUrls.length) failures.push(`/sitemap.xml: non-apex URLs ${invalidSitemapUrls.join(', ')}`);
  if (sitemapUrls.has(canonicalFor('/knowledge-graph.json'))) failures.push('/sitemap.xml: knowledge graph JSON must not be listed as an HTML page');

  for (const entry of sitemapEntries) {
    if (!entry.url || !entry.lastModified) {
      failures.push('/sitemap.xml: every URL must include loc and lastmod');
      continue;
    }

    const lastModifiedDate = entry.lastModified.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    if (!lastModifiedDate || Number.isNaN(Date.parse(`${lastModifiedDate}T00:00:00Z`))) {
      failures.push(`/sitemap.xml: invalid lastmod for ${entry.url}`);
      continue;
    }

    const { pathname } = new URL(entry.url);
    const outputFile = (await Promise.all(candidatesFor(pathname).map(async (file) => [file, await exists(file)])))
      .find(([, present]) => present)?.[0];
    if (!outputFile) {
      failures.push(`/sitemap.xml: missing HTML export for ${entry.url}`);
      continue;
    }

    const html = await readFile(outputFile, 'utf8');
    const canonical = canonicalFromHtml(html);
    if (!destinations.has(pathname)) failures.push(`Search catalog missing ${pathname}`);
    if (pathname === '/sensors' || pathname === '/datasets') {
      const records = new Set([...html.matchAll(/<tr\b[^>]*\bid="((?:sensor|dataset)-[^"]+)"/g)].map((match) => match[1]));
      if (!records.size) failures.push(`Missing search records on ${pathname}`);
      for (const id of records) {
        if (!destinations.has(`${pathname}#${id}`)) failures.push(`Search catalog missing ${pathname}#${id}`);
      }
      for (const href of destinations) {
        if (href.startsWith(pathname + '#') && !records.has(href.split('#')[1])) failures.push(`Missing search target ${href}`);
      }
    }
    if (pathname === '/datasets' || pathname === '/robotics-datasets') {
      const rows = domino.createDocument(html).querySelectorAll('tr[id^="dataset-"]');
      if (!rows.length) failures.push(`${pathname}: missing dataset rows`);
      const entries = pathname === '/datasets' ? JSON.parse(await readFile(path.join(out, 'datasets.json'), 'utf8')).entries : [];
      const labelExamples = new Map([
        ['prism-industrial-skill', 'Dataset page ↗'],
        ['touchscale', 'Dataset card ↗'],
        ['clamp', 'License text ↗'],
      ]);
      for (const row of rows) {
        const id = row.id.slice('dataset-'.length);
        const evidence = getDatasetEvidence({ id });
        const expected = evidence.licenseStatus === 'documented' && evidence.dataLicenseUrl;
        const cell = row.querySelector('td[data-label="Format / license"]');
        const links = cell?.querySelectorAll('a[href]');
        if (!links || (expected ? links.length !== 1 || links[0].getAttribute('href') !== expected : links.length !== 0)) {
          failures.push(`${pathname}#${row.id}: dataset-file license link differs from documented evidence`);
        }
        if (labelExamples.has(id) && links?.[0]?.textContent.trim() !== labelExamples.get(id)) {
          failures.push(`${pathname}#${row.id}: incorrect dataset-file license source label`);
        }
        const record = entries.find((item) => item.id === id);
        if (record && cell) {
          const terms = Array.from(cell.querySelectorAll('p'), (p) => p.textContent.trim());
          const sourceTerms = terms.filter((text) => text.startsWith('Code / source terms:'));
          const duplicate = record.license === evidence.dataLicense;
          if (!cell.textContent.includes(evidence.dataLicense)
            || sourceTerms.length !== (duplicate ? 0 : 1)
            || (!duplicate && sourceTerms[0] !== `Code / source terms: ${record.license}`)
            || (record.codeLicense && !terms.includes(`Code license: ${record.codeLicense}`))) {
            failures.push(`${pathname}#${row.id}: missing or duplicated dataset and code terms`);
          }
        }
      }
    }
    const head = domino.createDocument(html.split('</head>', 1)[0] + '</head><body></body>').head;
    const alternate = head.querySelectorAll('link[rel="alternate"][type="text/markdown"]');
    const markdownPath = '/_agent-markdown' + (pathname === '/' ? '/index' : pathname) + '.md';
    if (alternate.length !== 1 || alternate[0].getAttribute('href') !== canonicalFor(markdownPath)
      || !(await exists(path.join(out, markdownPath)))) {
      failures.push(pathname + ': missing or incorrect Markdown alternate');
    }
    if (!head.querySelector('link[rel="api-catalog"][href="/.well-known/api-catalog"]')) failures.push(pathname + ': missing API catalog');
    const pageIds = new Set([`${entry.url}#webpage`, canonical ? `${canonical}#webpage` : null].filter(Boolean));
    const jsonLdNodes = parseJsonLd(html, `${pathname} sitemap lastmod`, failures)
      .flatMap((item) => Array.isArray(item?.['@graph']) ? item['@graph'] : [item]);
    const pageNode = jsonLdNodes.find((node) => node?.['@type'] === 'WebPage' && pageIds.has(node['@id']));
    if (!pageNode) {
      failures.push(`/sitemap.xml: ${entry.url} is missing its canonical WebPage JSON-LD node`);
    } else if (pageNode.dateModified !== lastModifiedDate) {
      failures.push(`/sitemap.xml: ${entry.url} lastmod differs from WebPage dateModified`);
    }
  }

  const skillIndex = JSON.parse(await readFile(path.join(out, '.well-known/agent-skills/index.json'), 'utf8'));
  const catalog = JSON.parse(await readFile(path.join(out, '.well-known/api-catalog'), 'utf8'));
  for (const item of catalog.linkset[0].item) {
    const api = new URL(item.href);
    if (api.origin !== canonicalOrigin || !(await exists(path.join(out, api.pathname)))) failures.push(item.href + ': missing public data export');
  }
  for (const skill of skillIndex.skills) {
    if (!/^\/\.well-known\/agent-skills\/[a-z0-9-]+\/SKILL\.md$/.test(skill.url)) throw new Error('Invalid skill path');
    const instructions = await readFile(path.join(out, skill.url), 'utf8');
    for (const match of instructions.matchAll(/\]\((https:\/\/roboskin\.ai[^)]+)\)/g)) {
      const { pathname, hash } = new URL(match[1]);
      if (catalog.linkset[0].item.some(item => item.href === match[1])) continue;
      if (!sitemapUrls.has(canonicalFor(pathname))) {
        failures.push(match[1] + ': skill points outside the public research pages');
      } else if (hash && !(await readFile(candidatesFor(pathname)[0], 'utf8')).includes('id="' + hash.slice(1) + '"')) {
        failures.push(match[1] + ': missing evidence anchor');
      }
    }
  }

  const indexData = JSON.parse(await readFile(path.join(out, 'research-index.json'), 'utf8'));
  const csv = await readFile(path.join(out, 'research-index.csv'), 'utf8');
  const csvRows = parseCsv(csv);
  const csvIds = csvRows.map((row) => row.id);
  const jsonIds = indexData.entries?.map((entry) => entry.id) ?? [];
  verifiedResearchIndexCount = jsonIds.length;
  if (indexData.count !== jsonIds.length) failures.push('/research-index.json: count differs from entries');
  if (JSON.stringify(csvIds) !== JSON.stringify(jsonIds)) failures.push('/research-index.csv: IDs differ from JSON');
  for (const [index, entry] of (indexData.entries ?? []).entries()) {
    for (const [column, value] of Object.entries(entry)) {
      const expected = Array.isArray(value) ? value.join('; ') : String(value);
      if (csvRows[index]?.[column] !== expected) failures.push(`/research-index.csv: ${entry.id}.${column} differs from JSON`);
    }
  }

  const graph = JSON.parse(await readFile(path.join(out, 'knowledge-graph.json'), 'utf8'));
  const graphEntityIds = graph.entities?.map((entry) => entry.id) ?? [];
  verifiedGraphEntityCount = graphEntityIds.length;
  const graphSourceIds = graph.sources?.map((entry) => entry.id) ?? [];
  const graphSourceUrls = graph.sources?.map((entry) => entry.url) ?? [];
  const graphNodeIds = new Set([...graphEntityIds, ...graphSourceIds]);
  const graphEntityById = new Map((graph.entities ?? []).map((entry) => [entry.id, entry]));
  const graphEdges = graph.edges ?? [];
  const graphEdgeKeys = new Set();
  const organizationRelations = ['developedBy', 'coDevelopedBy', 'contributedBy'];
  const robotRelations = ['evaluatedOn', 'trainedAcross', 'demonstratedOn'];
  const researchProvenanceRelations = ['sourceAffiliation', 'partOf', 'manufacturedBy', 'usesSensor', 'usesRobot'];
  const researchSemanticRelations = ['introduces', 'describesDataset', 'usesDataset', 'trainedOn', 'evaluatedBy'];
  const researchRelations = [...researchProvenanceRelations, ...researchSemanticRelations];
  const evidenceBackedRelations = new Set([...organizationRelations, ...robotRelations, ...researchRelations]);
  const sourceLabelRelations = new Set([...organizationRelations, ...researchRelations]);
  const allowedGraphRelations = new Set(['supportedBy', 'benchmarkedBy', ...evidenceBackedRelations]);
  const relationVocabulary = graph.relationVocabulary ?? [];
  const relationVocabularyByName = new Map(relationVocabulary.map((entry) => [entry.relation, entry]));
  if (graph.version !== knowledgeGraphContract.version) failures.push(`/knowledge-graph.json: expected graph version ${knowledgeGraphContract.version}`);
  for (const [name, expected] of Object.entries(knowledgeGraphContract.counts)) {
    if (graph.counts?.[name] !== expected) failures.push(`/knowledge-graph.json: expected ${name}=${expected}`);
  }
  if (graph.counts?.researchIndex !== graph.counts?.papers + graph.counts?.documentation) {
    failures.push('/knowledge-graph.json: research-index count must separate papers and documentation');
  }
  if (indexData.count !== graph.counts?.researchIndex || jsonIds.length !== graph.counts?.researchIndex) {
    failures.push('/research-index.json: count differs from the knowledge graph');
  }
  if (graphEntityIds.length !== graph.counts?.knowledgeEntities || graphEntityById.size !== graphEntityIds.length) {
    failures.push('/knowledge-graph.json: entity IDs or count are inconsistent');
  }
  if (graphSourceIds.length !== graph.counts?.sourceDocuments || new Set(graphSourceIds).size !== graphSourceIds.length) {
    failures.push('/knowledge-graph.json: source IDs or count are inconsistent');
  }
  if (new Set(graphSourceUrls).size !== graphSourceUrls.length) failures.push('/knowledge-graph.json: duplicate source URL');
  if (graphNodeIds.size !== graphEntityIds.length + graphSourceIds.length) failures.push('/knowledge-graph.json: global node IDs collide');
  if (relationVocabularyByName.size !== researchRelations.length
    || researchRelations.some((relation) => !relationVocabularyByName.has(relation))) failures.push('/knowledge-graph.json: incomplete or duplicate research relation vocabulary');
  for (const definition of relationVocabulary) {
    if (!Array.isArray(definition.fromTypes) || definition.fromTypes.length === 0
      || !Array.isArray(definition.toTypes) || definition.toTypes.length === 0
      || typeof definition.definition !== 'string' || definition.definition.trim().length < 40) failures.push(`/knowledge-graph.json: invalid relation vocabulary entry ${definition.relation}`);
  }
  for (const entity of graph.entities ?? []) {
    if (!entity.id.startsWith(`${entity.type}:`)) failures.push(`/knowledge-graph.json: invalid entity prefix ${entity.id}`);
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(entity.reviewedAt)) failures.push(`/knowledge-graph.json: invalid review date for ${entity.id}`);
    if (!Array.isArray(entity.primarySourceIds) || entity.primarySourceIds.length === 0) failures.push(`/knowledge-graph.json: source-free entity ${entity.id}`);
    if (/research team listed|authors? listed|unknown|tbd|todo|lorem ipsum/i.test(entity.name)) failures.push(`/knowledge-graph.json: placeholder entity ${entity.id}`);
  }
  for (const source of graph.sources ?? []) {
    if (!source.id.startsWith('source:')) failures.push(`/knowledge-graph.json: invalid source prefix ${source.id}`);
    if (new URL(source.url).protocol !== 'https:') failures.push(`/knowledge-graph.json: non-HTTPS source ${source.id}`);
  }
  for (const edge of graphEdges) {
    const edgeKey = `${edge.from}|${edge.relation}|${edge.to}`;
    if (graphEdgeKeys.has(edgeKey)) failures.push(`/knowledge-graph.json: duplicate edge ${edgeKey}`);
    graphEdgeKeys.add(edgeKey);
    if (!allowedGraphRelations.has(edge.relation)) failures.push(`/knowledge-graph.json: unsupported relation ${edgeKey}`);
    if (!graphNodeIds.has(edge.from) || !graphNodeIds.has(edge.to)) failures.push(`/knowledge-graph.json: missing edge endpoint ${edgeKey}`);
    if (edge.relation === 'supportedBy' && !graphSourceIds.includes(edge.to)) failures.push(`/knowledge-graph.json: supportedBy must end at a source (${edgeKey})`);
    if (edge.relation === 'benchmarkedBy' && !edge.to.startsWith('benchmark:')) failures.push(`/knowledge-graph.json: benchmarkedBy must end at a benchmark (${edgeKey})`);
    const fromEntity = graphEntityById.get(edge.from);
    const toEntity = graphEntityById.get(edge.to);
    if (organizationRelations.includes(edge.relation)
      && (fromEntity?.type !== 'model' || toEntity?.type !== 'organization')) failures.push(`/knowledge-graph.json: invalid organization relation endpoints (${edgeKey})`);
    if (robotRelations.includes(edge.relation)
      && (fromEntity?.type !== 'model' || toEntity?.type !== 'robot')) failures.push(`/knowledge-graph.json: invalid robot relation endpoints (${edgeKey})`);
    if (edge.relation === 'sourceAffiliation'
      && (!['paper', 'dataset', 'benchmark', 'sensor'].includes(fromEntity?.type) || toEntity?.type !== 'organization')) failures.push(`/knowledge-graph.json: invalid sourceAffiliation endpoints (${edgeKey})`);
    if (edge.relation === 'partOf'
      && (fromEntity?.type !== 'organization' || toEntity?.type !== 'organization' || edge.from === edge.to)) failures.push(`/knowledge-graph.json: invalid partOf endpoints (${edgeKey})`);
    if (edge.relation === 'manufacturedBy'
      && (!['sensor', 'robot'].includes(fromEntity?.type) || toEntity?.type !== 'organization')) failures.push(`/knowledge-graph.json: invalid manufacturedBy endpoints (${edgeKey})`);
    if (edge.relation === 'usesSensor'
      && (!['paper', 'dataset'].includes(fromEntity?.type) || toEntity?.type !== 'sensor')) failures.push(`/knowledge-graph.json: invalid usesSensor endpoints (${edgeKey})`);
    if (edge.relation === 'usesRobot'
      && (fromEntity?.type !== 'dataset' || toEntity?.type !== 'robot')) failures.push(`/knowledge-graph.json: invalid usesRobot endpoints (${edgeKey})`);
    if (edge.relation === 'introduces'
      && (fromEntity?.type !== 'paper' || !['model', 'dataset', 'benchmark'].includes(toEntity?.type))) failures.push(`/knowledge-graph.json: invalid introduces endpoints (${edgeKey})`);
    if (edge.relation === 'describesDataset'
      && (fromEntity?.type !== 'paper' || toEntity?.type !== 'dataset')) failures.push(`/knowledge-graph.json: invalid describesDataset endpoints (${edgeKey})`);
    if (edge.relation === 'usesDataset'
      && (fromEntity?.type !== 'model' || toEntity?.type !== 'dataset')) failures.push(`/knowledge-graph.json: invalid usesDataset endpoints (${edgeKey})`);
    if (edge.relation === 'trainedOn'
      && (fromEntity?.type !== 'model' || toEntity?.type !== 'dataset')) failures.push(`/knowledge-graph.json: invalid trainedOn endpoints (${edgeKey})`);
    if (edge.relation === 'evaluatedBy'
      && (fromEntity?.type !== 'model' || toEntity?.type !== 'benchmark')) failures.push(`/knowledge-graph.json: invalid evaluatedBy endpoints (${edgeKey})`);
    if (researchRelations.includes(edge.relation)) {
      const definition = relationVocabularyByName.get(edge.relation);
      if (!definition || !definition.fromTypes.includes(fromEntity?.type) || !definition.toTypes.includes(toEntity?.type)) failures.push(`/knowledge-graph.json: relation violates declared endpoints (${edgeKey})`);
    }

    if (evidenceBackedRelations.has(edge.relation)) {
      if (!Array.isArray(edge.evidenceSourceIds) || edge.evidenceSourceIds.length === 0) failures.push(`/knowledge-graph.json: evidence-backed relation lacks evidence (${edgeKey})`);
      if (new Set(edge.evidenceSourceIds ?? []).size !== (edge.evidenceSourceIds ?? []).length) failures.push(`/knowledge-graph.json: evidence-backed relation repeats evidence (${edgeKey})`);
      if (typeof edge.evidenceBoundary !== 'string' || edge.evidenceBoundary.trim().length === 0) failures.push(`/knowledge-graph.json: evidence-backed relation lacks an evidence boundary (${edgeKey})`);
      for (const sourceId of edge.evidenceSourceIds ?? []) {
        if (!graphSourceIds.includes(sourceId)) failures.push(`/knowledge-graph.json: relation references missing evidence (${edgeKey})`);
        if (!fromEntity?.primarySourceIds?.includes(sourceId)) failures.push(`/knowledge-graph.json: relationship evidence is not attached to its source entity (${edgeKey})`);
      }
    } else if (edge.evidenceSourceIds !== undefined || edge.evidenceBoundary !== undefined) {
      failures.push(`/knowledge-graph.json: non-evidence-backed relation carries evidence qualifiers (${edgeKey})`);
    }
    if (sourceLabelRelations.has(edge.relation)) {
      if (!Array.isArray(edge.sourceLabels) || edge.sourceLabels.length === 0
        || edge.sourceLabels.some((label) => typeof label !== 'string' || label.trim().length === 0)) failures.push(`/knowledge-graph.json: relation lacks valid source labels (${edgeKey})`);
    } else if (edge.sourceLabels !== undefined) {
      failures.push(`/knowledge-graph.json: relation carries unsupported source labels (${edgeKey})`);
    }
    if (robotRelations.includes(edge.relation)) {
      if (!Array.isArray(edge.sourceEmbodimentLabels) || edge.sourceEmbodimentLabels.length === 0
        || edge.sourceEmbodimentLabels.some((label) => typeof label !== 'string' || label.trim().length === 0)) failures.push(`/knowledge-graph.json: robot relation lacks valid source embodiment labels (${edgeKey})`);
    } else if (edge.sourceEmbodimentLabels !== undefined) {
      failures.push(`/knowledge-graph.json: non-robot relation carries robot embodiment labels (${edgeKey})`);
    }
  }
  if (graphEdges.length !== graph.counts?.edges || graphEdgeKeys.size !== graphEdges.length) failures.push('/knowledge-graph.json: edge count is inconsistent');
  for (const [relation, countField] of [
    ['supportedBy', 'supportedByEdges'],
    ['benchmarkedBy', 'benchmarkedByEdges'],
    ['developedBy', 'developedByEdges'],
    ['coDevelopedBy', 'coDevelopedByEdges'],
    ['contributedBy', 'contributedByEdges'],
    ['evaluatedOn', 'evaluatedOnEdges'],
    ['trainedAcross', 'trainedAcrossEdges'],
    ['demonstratedOn', 'demonstratedOnEdges'],
    ['sourceAffiliation', 'sourceAffiliationEdges'],
    ['partOf', 'organizationHierarchyEdges'],
    ['manufacturedBy', 'manufacturedByEdges'],
    ['usesSensor', 'usesSensorEdges'],
    ['usesRobot', 'usesRobotEdges'],
    ['introduces', 'introducesEdges'],
    ['describesDataset', 'describesDatasetEdges'],
    ['usesDataset', 'usesDatasetEdges'],
    ['trainedOn', 'trainedOnEdges'],
    ['evaluatedBy', 'evaluatedByEdges'],
  ]) {
    if (graphEdges.filter((edge) => edge.relation === relation).length !== graph.counts?.[countField]) failures.push(`/knowledge-graph.json: ${countField} is inconsistent`);
  }
  if (graphEdges.filter((edge) => organizationRelations.includes(edge.relation)).length !== graph.counts?.organizationRelationEdges) failures.push('/knowledge-graph.json: organizationRelationEdges is inconsistent');
  if (graphEdges.filter((edge) => robotRelations.includes(edge.relation)).length !== graph.counts?.robotRelationEdges) failures.push('/knowledge-graph.json: robotRelationEdges is inconsistent');
  const researchRelationEdges = graphEdges.filter((edge) => researchRelations.includes(edge.relation)).length;
  const researchProvenanceEdges = graphEdges.filter((edge) => researchProvenanceRelations.includes(edge.relation)).length;
  const researchSemanticEdges = graphEdges.filter((edge) => researchSemanticRelations.includes(edge.relation)).length;
  const datasetUsageEdges = graphEdges.filter((edge) => edge.from.startsWith('dataset:') && ['usesSensor', 'usesRobot'].includes(edge.relation)).length;
  const paperSensorUsageEdges = graphEdges.filter((edge) => edge.from.startsWith('paper:') && edge.relation === 'usesSensor').length;
  if (researchRelationEdges !== graph.counts?.researchRelationEdges) failures.push('/knowledge-graph.json: researchRelationEdges is inconsistent');
  if (researchProvenanceEdges !== graph.counts?.researchProvenanceEdges) failures.push('/knowledge-graph.json: researchProvenanceEdges is inconsistent');
  if (researchSemanticEdges !== graph.counts?.researchSemanticEdges) failures.push('/knowledge-graph.json: researchSemanticEdges is inconsistent');
  if (datasetUsageEdges !== graph.counts?.datasetUsageEdges) failures.push('/knowledge-graph.json: datasetUsageEdges is inconsistent');
  if (paperSensorUsageEdges !== graph.counts?.paperSensorUsageEdges) failures.push('/knowledge-graph.json: paperSensorUsageEdges is inconsistent');
  const classifiedEdgeCount = graph.counts?.supportedByEdges
    + graph.counts?.benchmarkedByEdges
    + graph.counts?.organizationRelationEdges
    + graph.counts?.robotRelationEdges
    + graph.counts?.researchRelationEdges;
  if (classifiedEdgeCount !== graph.counts?.edges) failures.push('/knowledge-graph.json: edge class totals are inconsistent');
  for (const entity of graph.entities ?? []) {
    for (const sourceId of entity.primarySourceIds ?? []) {
      if (!graphEdgeKeys.has(`${entity.id}|supportedBy|${sourceId}`)) failures.push(`/knowledge-graph.json: missing supportedBy edge for ${entity.id}`);
    }
  }
  const organizationHtml = await readFile(path.join(out, 'organizations.html'), 'utf8');
  const organizationJsonLd = parseJsonLd(organizationHtml, '/organizations', failures);
  const organizationJsonLdNodes = organizationJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
  const organizationList = organizationJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/organizations#organization-directory'));
  const graphOrganizations = (graph.entities ?? []).filter((entity) => entity.type === 'organization');
  const expectedOrganizationIds = new Set(graphOrganizations.map((organization) => organization.canonicalUrl));
  const organizationSchemaNodes = organizationJsonLdNodes.filter((node) => {
    const types = Array.isArray(node?.['@type']) ? node['@type'] : [node?.['@type']];
    return expectedOrganizationIds.has(node?.['@id'])
      && types.some((type) => ['Organization', 'CollegeOrUniversity'].includes(type));
  });
  const listedOrganizationIds = Array.isArray(organizationList?.itemListElement)
    ? organizationList.itemListElement.map((entry) => entry.item?.['@id'])
    : [];
  if (organizationList?.['@type'] !== 'ItemList'
    || organizationList?.numberOfItems !== graph.counts?.organizations
    || listedOrganizationIds.length !== graph.counts?.organizations) {
    failures.push('/organizations: ItemList count or identity is invalid');
  }
  if (new Set(listedOrganizationIds).size !== expectedOrganizationIds.size
    || [...expectedOrganizationIds].some((id) => !listedOrganizationIds.includes(id))) {
    failures.push('/organizations: ItemList organization IDs differ from the graph');
  }
  if (organizationSchemaNodes.length !== graph.counts?.organizations
    || new Set(organizationSchemaNodes.map((node) => node['@id'])).size !== graph.counts?.organizations) {
    failures.push(`/organizations: expected ${graph.counts?.organizations} unique organization schema nodes`);
  }
  for (const organization of graphOrganizations) {
    const fragment = new URL(organization.canonicalUrl).hash.slice(1);
    if (!fragment || !organizationHtml.includes(`id="${fragment}"`)) failures.push(`/organizations: missing canonical anchor for ${organization.id}`);
    if (!organizationHtml.includes(organization.name) || !organizationHtml.includes(String(organization.attributes?.officialUrl))) failures.push(`/organizations: incomplete visible record for ${organization.id}`);
  }
  const robotHtml = await readFile(path.join(out, 'robots.html'), 'utf8');
  const robotJsonLd = parseJsonLd(robotHtml, '/robots', failures);
  const robotJsonLdNodes = robotJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
  const robotList = robotJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/robots#robot-directory'));
  const graphRobots = (graph.entities ?? []).filter((entity) => entity.type === 'robot');
  const expectedRobotIds = new Set(graphRobots.map((robot) => robot.canonicalUrl));
  const robotSchemaNodes = robotJsonLdNodes.filter((node) => (
    node?.['@type'] === 'Thing' && expectedRobotIds.has(node?.['@id'])
  ));
  const listedRobotIds = Array.isArray(robotList?.itemListElement)
    ? robotList.itemListElement.map((entry) => entry.item?.['@id'])
    : [];
  if (robotList?.['@type'] !== 'ItemList'
    || robotList?.numberOfItems !== graph.counts?.robots
    || listedRobotIds.length !== graph.counts?.robots) {
    failures.push('/robots: ItemList count or identity is invalid');
  }
  if (new Set(listedRobotIds).size !== expectedRobotIds.size
    || [...expectedRobotIds].some((id) => !listedRobotIds.includes(id))) {
    failures.push('/robots: ItemList robot IDs differ from the graph');
  }
  if (robotSchemaNodes.length !== graph.counts?.robots
    || new Set(robotSchemaNodes.map((node) => node['@id'])).size !== graph.counts?.robots) {
    failures.push(`/robots: expected ${graph.counts?.robots} unique robot schema nodes`);
  }
  for (const robot of graphRobots) {
    const fragment = new URL(robot.canonicalUrl).hash.slice(1);
    if (!fragment || !robotHtml.includes(`id="${fragment}"`)) failures.push(`/robots: missing canonical anchor for ${robot.id}`);
    if (!robotHtml.includes(robot.name) || !robotHtml.includes(String(robot.attributes?.evidenceBoundary))) failures.push(`/robots: incomplete visible record for ${robot.id}`);
  }
  const graphVlaModels = (graph.entities ?? []).filter((entity) => entity.type === 'model' && entity.attributes?.category === 'VLA');
  const vlaModelIds = graphVlaModels.map((entity) => entity.id.replace(/^model:/, ''));
  const vlaModelHtml = await readFile(path.join(out, 'robot-vla-models.html'), 'utf8');
  const vlaModelJsonLd = parseJsonLd(vlaModelHtml, '/robot-vla-models', failures);
  const vlaModelJsonLdNodes = vlaModelJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
  const vlaModelList = vlaModelJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/robot-vla-models#vla-model-index'));
  const listedVlaModelIds = Array.isArray(vlaModelList?.itemListElement)
    ? vlaModelList.itemListElement.map((entry) => entry.item?.['@id'])
    : [];
  const expectedVlaModelIds = new Set(graphVlaModels.map((entity) => entity.canonicalUrl));
  const expectedTactileVlaIds = ['vitar', 'retouch', 'tau-touch-augmented-vla', 'unitacvla', 't-rex', 'vla-touch'];
  if (vlaModelIds.length !== 11
    || expectedTactileVlaIds.some((id) => !vlaModelIds.includes(id))
    || vlaModelList?.['@type'] !== 'ItemList'
    || vlaModelList?.numberOfItems !== vlaModelIds.length
    || listedVlaModelIds.length !== vlaModelIds.length
    || new Set(listedVlaModelIds).size !== vlaModelIds.length
    || [...expectedVlaModelIds].some((id) => !listedVlaModelIds.includes(id))) {
    failures.push('/robot-vla-models: VLA ItemList count or canonical entity references are invalid');
  }
  const tactileVlaList = vlaModelJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/robot-vla-models#tactile-vla-integration-index'));
  const listedTactileVlaIds = Array.isArray(tactileVlaList?.itemListElement)
    ? tactileVlaList.itemListElement.map((entry) => entry.item?.['@id'])
    : [];
  if (tactileVlaList?.['@type'] !== 'ItemList'
    || tactileVlaList?.numberOfItems !== expectedTactileVlaIds.length
    || listedTactileVlaIds.length !== expectedTactileVlaIds.length
    || new Set(listedTactileVlaIds).size !== expectedTactileVlaIds.length
    || expectedTactileVlaIds.some((id) => !listedTactileVlaIds.includes(canonicalFor(`/robot-vla-models#model-${id}`)))) {
    failures.push('/robot-vla-models: tactile VLA mechanism ItemList is invalid');
  }
  if (vlaModelIds.some((id) => vlaModelJsonLdNodes.filter((node) => node?.['@type'] === 'CreativeWork' && node['@id'] === canonicalFor(`/robot-vla-models#model-${id}`)).length !== 1)) {
    failures.push('/robot-vla-models: must own exactly one CreativeWork definition per VLA model');
  }
  for (const id of vlaModelIds) {
    if (!vlaModelHtml.includes(`id="vla-model-${id}"`)) failures.push(`/robot-vla-models: missing visible anchor for ${id}`);
    if (!vlaModelHtml.includes(canonicalFor(`/robot-vla-models#model-${id}`))) failures.push(`/robot-vla-models: missing canonical model reference for ${id}`);
    if (!vlaModelHtml.includes(`href="/robot-vla-models#model-${id}"`)) failures.push(`/robot-vla-models: missing visible canonical-model link for ${id}`);
  }
  for (const id of expectedTactileVlaIds) {
    if (!vlaModelHtml.includes(`data-tactile-vla-record="${id}"`)) failures.push(`/robot-vla-models: missing tactile mechanism row for ${id}`);
  }
  if (!vlaModelHtml.includes('cross-paper rank scores')
    || !vlaModelHtml.includes('not a full-completion rate')
    || !vlaModelHtml.includes('does not print an aggregate mean')) {
    failures.push('/robot-vla-models: tactile metric boundaries are missing');
  }
  const trexVlaRow = vlaModelHtml.match(/data-vla-model-record="t-rex"[^>]*>[\s\S]*?<\/tr>/)?.[0] ?? '';
  if (!trexVlaRow.includes('5,464 episodes')
    || !trexVlaRow.includes('5,473,459 frames')
    || !trexVlaRow.includes('approximately 50 hours')
    || !trexVlaRow.includes('complete 100-hour')) {
    failures.push('/robot-vla-models: T-Rex public-subset evidence boundary is missing');
  }
  const worldModelIds = ['vtam', 'dream-tac', 'feelworld', 'hitac-wam', 'touchworld', 'vitacworld'];
  const worldModelHtml = await readFile(path.join(out, 'robot-world-models.html'), 'utf8');
  const worldModelJsonLd = parseJsonLd(worldModelHtml, '/robot-world-models', failures);
  const worldModelJsonLdNodes = worldModelJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
  const worldModelList = worldModelJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/robot-world-models#world-model-evidence'));
  const worldModelSchemaIds = worldModelJsonLdNodes
    .filter((node) => node?.['@type'] === 'CreativeWork' && worldModelIds.some((id) => node?.['@id'] === canonicalFor(`/robot-world-models#world-model-${id}`)))
    .map((node) => node['@id']);
  if (worldModelList?.['@type'] !== 'ItemList'
    || worldModelList?.numberOfItems !== worldModelIds.length
    || worldModelSchemaIds.length !== worldModelIds.length
    || new Set(worldModelSchemaIds).size !== worldModelIds.length) {
    failures.push('/robot-world-models: evidence ItemList count or identity is invalid');
  }
  for (const id of worldModelIds) {
    const canonicalId = canonicalFor(`/robot-world-models#world-model-${id}`);
    if (!worldModelHtml.includes(`id="world-model-${id}"`)) failures.push(`/robot-world-models: missing visible anchor for ${id}`);
    if (!worldModelSchemaIds.includes(canonicalId)) failures.push(`/robot-world-models: missing schema record for ${id}`);
  }
  const llmsCurated = await readFile(path.join(out, 'llms.txt'), 'utf8');
  if (!llmsCurated.includes(canonicalFor('/knowledge-graph.json'))) failures.push('/llms.txt: missing knowledge graph discovery URL');
  if (!llmsCurated.includes(`${graph.counts?.knowledgeEntities} source-reviewed knowledge entities`)) failures.push('/llms.txt: knowledge-entity count differs from the graph');
  if (!llmsCurated.includes(`${graph.counts?.sourceDocuments} deduplicated primary and official source records`)) failures.push('/llms.txt: source-record count differs from the graph');

  const indexHtml = await readFile(path.join(out, 'research-index.html'), 'utf8');
  for (const entry of indexData.entries ?? []) {
    const visibleValues = [entry.url, entry.title, entry.sensorPrinciple, entry.formFactor, entry.dataOutput, entry.evidence, entry.limitations, entry.reviewedAt, ...entry.modalities, ...entry.applications];
    if (visibleValues.some((value) => !indexHtml.includes(String(value)))) {
      failures.push(`/research-index: visible fields are incomplete for ${entry.id}`);
    }
  }

  const rss = await readFile(path.join(out, 'feed.xml'), 'utf8');
  const rssItems = [...rss.matchAll(/<item>/g)];
  verifiedRssItemCount = rssItems.length;
  const rssLinks = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map((match) => match[1]);
  const rssGuids = [...rss.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map((match) => match[1]);
  const invalidRssUrls = [...rssLinks, ...rssGuids].filter((url) => new URL(url).origin !== canonicalOrigin);
  if (!rss.startsWith('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0">') || !rss.endsWith('</rss>')) failures.push('/feed.xml: invalid RSS envelope');
  if (rssItems.length !== 50 || rssLinks.length !== 51 || rssGuids.length !== 50) failures.push('/feed.xml: expected 50 complete items');
  if (invalidRssUrls.length || /www\.roboskin\.ai|\.vercel\.app/.test(rss)) failures.push('/feed.xml: non-apex URL found');

  const newsSitemap = await readFile(path.join(out, 'news-sitemap.xml'), 'utf8');
  if (!newsSitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?><urlset')) failures.push('/news-sitemap.xml: invalid XML envelope');
  if (!newsSitemap.includes('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"')) failures.push('/news-sitemap.xml: missing news namespace');
  if (/www\.roboskin\.ai|\.vercel\.app/.test(newsSitemap)) failures.push('/news-sitemap.xml: non-apex URL found');
  const newsEntries = [...newsSitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  if ((newsSitemap.match(/<loc>/g) ?? []).length !== newsEntries.length) {
    failures.push('/news-sitemap.xml: expected one loc per news entry');
  }
  for (const [, entry] of newsEntries) {
    const publication = entry.match(/<news:news>([\s\S]*?)<\/news:news>/)?.[1] ?? '';
    const publisher = publication.match(/<news:publication>([\s\S]*?)<\/news:publication>/)?.[1] ?? '';
    if (!/<loc>https:\/\/roboskin\.ai\/news\/[^<]+<\/loc>/.test(entry)
        || !publisher.includes('<news:name>RoboSkin.ai</news:name>')
        || !publisher.includes('<news:language>en</news:language>')
        || !/<news:publication_date>\d{4}-\d{2}-\d{2}T00:00:00Z<\/news:publication_date>/.test(publication)
        || !/<news:title>[^<]*\S[^<]*<\/news:title>/.test(publication)) {
      failures.push('/news-sitemap.xml: incomplete Google News entry');
    }
  }

  const llmsFull = await readFile(path.join(out, 'llms-full.txt'), 'utf8');
  const requiredLlmsRoutes = ['/ai-robotics', '/physical-ai', '/robot-skin', '/tactile-ai', '/physical-ai-touch', '/humanoid-robots', '/robot-learning', '/robot-vla-models', '/robot-foundation-models', '/robots', '/organizations', '/robot-manipulation', '/robot-hands', '/robot-safety', '/robotics-datasets', '/robot-world-models', '/robot-teleoperation', '/datasets', '/benchmarks', '/sensors', '/research-index'];
  if (!llmsFull.startsWith('# RoboSkin.ai Full Knowledge')) failures.push('/llms-full.txt: invalid title');
  if (llmsFull.length < 20000) failures.push('/llms-full.txt: generated knowledge snapshot is unexpectedly small');
  if (requiredLlmsRoutes.some((route) => !llmsFull.includes(canonicalFor(route)))) failures.push('/llms-full.txt: missing canonical knowledge routes');
  const llmsCountChecks = [
    ['Dataset records', graph.counts?.datasets],
    ['Benchmark records', graph.counts?.benchmarks],
    ['Sensor records', graph.counts?.sensors],
    ['Robot AI model records', graph.counts?.models],
    ['Robot world-model evidence records', worldModelIds.length],
    ['Verified organization records', graph.counts?.organizations],
    ['Verified model-organization relations', graph.counts?.organizationRelationEdges],
    ['Source-listed research affiliations', graph.counts?.sourceAffiliationEdges],
    ['Verified organization hierarchy relations', graph.counts?.organizationHierarchyEdges],
    ['Verified hardware manufacturer or provider relations', graph.counts?.manufacturedByEdges],
    ['Verified dataset sensor or robot relations', graph.counts?.datasetUsageEdges],
    ['Verified paper-sensor relations', graph.counts?.paperSensorUsageEdges],
    ['Evidence-backed research entity relations', graph.counts?.researchRelationEdges],
    ['Research semantic relations', graph.counts?.researchSemanticEdges],
    ['introduces relations', graph.counts?.introducesEdges],
    ['describesDataset relations', graph.counts?.describesDatasetEdges],
    ['usesDataset relations', graph.counts?.usesDatasetEdges],
    ['trainedOn relations', graph.counts?.trainedOnEdges],
    ['evaluatedBy relations', graph.counts?.evaluatedByEdges],
    ['Verified robot-platform records', graph.counts?.robots],
    ['Verified model-robot relations', graph.counts?.robotRelationEdges],
    ['Structured research records', graph.counts?.researchIndex],
  ];
  if (llmsCountChecks.some(([label, count]) => !llmsFull.includes(`- ${label}: ${count}`))) {
    failures.push('/llms-full.txt: structured directory counts are incomplete');
  }
  if (!llmsFull.includes(canonicalFor('/knowledge-graph.json'))) failures.push('/llms-full.txt: missing knowledge graph discovery URL');
  if (!llmsFull.includes('## Robot World Model Evidence') || !llmsFull.includes('GitHub Coming Soon')) failures.push('/llms-full.txt: missing world-model evidence boundaries');
  if (!llmsFull.includes('## Robot VLA Evidence Index')
    || vlaModelIds.some((id) => !llmsFull.includes(canonicalFor(`/robot-vla-models#model-${id}`)))) {
    failures.push('/llms-full.txt: missing VLA evidence index or canonical model references');
  }
  if (/www\.roboskin\.ai|\.vercel\.app/.test(llmsFull)) failures.push('/llms-full.txt: non-apex URL found');
}

if (failures.length > 0) {
  throw new Error(`Export verification failed:\n${failures.join('\n')}`);
}

console.log(`Verified ${verifiedSitemapUrlCount} sitemap URLs, ${protectedUrls.length} protected URL contract entries including ${Object.keys(redirects).length} redirect sources, ${noindexUrls.length} noindex URLs, ${verifiedGraphEntityCount} graph entities, full LLM knowledge, ${verifiedResearchIndexCount} research-index records, and ${verifiedRssItemCount} RSS items`);
