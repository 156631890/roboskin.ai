import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import domino from '@mixmark-io/domino';
import ts from 'typescript';
import * as datasetEvidence from '../src/lib/dataset-evidence.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const modules = new Map();
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const definitionPaths = ['/technology', '/tactile-foundation-models', '/e-skin', '/physical-ai-touch'];
const workflowPaths = ['/datasets', '/guides/gelsight-vs-digit', '/guides/ros2-tactile-sensing'];
const contentPaths = [...definitionPaths, '/sensors', '/guides/gelsight-vs-digit', '/guides/ros2-tactile-sensing'];
let currentPath = '/';

function TestLink({ href, children, ...props }) {
  return createElement('a', { ...props, href }, children);
}

// Exercise the actual route, content, renderer and JSON-LD builders. Only
// framework navigation/image transport and CSS are replaced for plain Node.
function load(relative) {
  const file = path.resolve(root, relative);
  if (modules.has(file)) return modules.get(file);
  const exports = {};
  modules.set(file, exports);
  const nativeRequire = createRequire(file);
  const require = (name) => {
    if (name === 'next/link') return TestLink;
    if (name === 'next/image') return () => null;
    if (name === 'next/navigation') return {
      usePathname: () => currentPath,
      notFound: () => { throw new Error(`Unexpected notFound in ${relative}`); },
    };
    if (name === '@/lib/dataset-evidence.mjs') return datasetEvidence;
    if (name.endsWith('.css')) return {};
    if (name.startsWith('@/') || name.startsWith('.')) {
      const candidate = name.startsWith('@/') ? path.join(root, 'src', name.slice(2)) : path.resolve(path.dirname(file), name);
      const resolved = ['.ts', '.tsx'].map((extension) => `${candidate}${extension}`).find(existsSync);
      if (resolved) return load(resolved);
      if (existsSync(candidate)) return nativeRequire(candidate);
    }
    return nativeRequire(name);
  };
  const { outputText, diagnostics } = ts.transpileModule(readFileSync(file, 'utf8'), {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  assert.deepEqual(diagnostics.filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')), [], relative);
  try {
    new Function('exports', 'require', outputText)(exports, require);
  } catch (error) {
    modules.delete(file);
    throw error;
  }
  return exports;
}

function renderRoute(pathname) {
  currentPath = pathname;
  const Page = load(`src/app${pathname}/page.tsx`).default;
  return domino.createDocument(renderToStaticMarkup(createElement(Page)));
}

function ancestor(node, predicate) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (predicate(parent)) return parent;
  }
  return null;
}

function graphNodes(document) {
  const flatten = (node) => Array.isArray(node) ? node.flatMap(flatten) : node?.['@graph'] ? flatten(node['@graph']) : [node];
  return Array.from(document.querySelectorAll('script[type="application/ld+json"]')).flatMap((script) => flatten(JSON.parse(script.textContent)));
}

function contextLinks(document) {
  return Array.from(document.querySelectorAll('p a[href^="/"]')).flatMap((link) => {
    if (ancestor(link, (node) => ['nav', 'header', 'footer', 'aside'].includes(node.localName))) return [];
    const paragraph = ancestor(link, (node) => node.localName === 'p');
    const section = ancestor(link, (node) => node.localName === 'section');
    if (!section || !paragraph || normalize(paragraph.textContent).length - normalize(link.textContent).length < 20) return [];
    return [{ href: link.getAttribute('href'), section }];
  });
}

test('sensor profiles and task candidates resolve to visible directory records and schema', () => {
  const { tactileSensorEntries } = load('src/lib/tactile-sensors.ts');
  const { sensorDetailPages } = load('src/content/sensor-detail-pages.ts');
  const { sensorTasks } = load('src/lib/sensor-selection.ts');
  const document = renderRoute('/sensors');
  const ids = new Set(tactileSensorEntries.map((entry) => entry.id));
  assert.equal(ids.size, tactileSensorEntries.length);
  const directory = graphNodes(document).find((node) => node?.['@type'] === 'ItemList' && node.numberOfItems === tactileSensorEntries.length);
  assert.ok(directory, 'Structured data must cover the same sensor inventory as the table');
  for (const profile of sensorDetailPages) {
    // The branded profile keeps the existing uSkin directory identity and anchor.
    const slug = profile.path.split('/').at(-1);
    const id = slug === 'xela-uskin' ? 'uskin' : slug;
    assert.ok(ids.has(id), `${profile.path} is missing from the filterable directory`);
    assert.ok(document.querySelector(`#sensor-${id} a[href="${profile.path}"]`), `${id} needs a row-to-profile link`);
  }
  for (const task of sensorTasks) {
    for (const candidate of task.candidates) {
      assert.ok(ids.has(candidate.id), `${task.id} references an unknown sensor`);
      assert.ok(document.querySelector(`#sensor-${candidate.id}`), `${candidate.id} must render before filtering`);
    }
  }
});

for (const pathname of contentPaths) {
  // October 16 additions retain every previous answer and add 3–5 focused
  // questions per requested topic. Keep the rendered/schema equality gate.
  const expandedFaqRanges = { '/technology': [9, 11], '/e-skin': [9, 11], '/sensors': [7, 9] };
  const [minFaqs, maxFaqs] = expandedFaqRanges[pathname]
    ?? (['/tactile-foundation-models', '/physical-ai-touch'].includes(pathname) ? [5, 8] : [3, 6]);
  test(`${pathname}: visible FAQ and one FAQPage contain the same ${minFaqs}–${maxFaqs} answers`, () => {
    const document = renderRoute(pathname);
    const faqNodes = graphNodes(document).filter((node) => node?.['@type'] === 'FAQPage');
    assert.equal(faqNodes.length, 1, 'Do not emit duplicate FAQPage nodes');
    const schemaAnswers = faqNodes[0].mainEntity.map((question) => ({
      question: normalize(question.name), answer: normalize(question.acceptedAnswer.text),
    }));
    assert.ok(schemaAnswers.length >= minFaqs && schemaAnswers.length <= maxFaqs, `FAQ count: ${schemaAnswers.length}`);
    assert.equal(new Set(schemaAnswers.map((item) => item.question)).size, schemaAnswers.length);
    const faqHeading = Array.from(document.querySelectorAll('h2')).find((heading) => /\bFAQ\b|common questions/i.test(heading.textContent));
    assert.ok(faqHeading, 'Visible FAQ heading is required');
    const faqSection = ancestor(faqHeading, (node) => node.localName === 'section');
    const visibleAnswers = Array.from(faqSection.querySelectorAll('h3')).map((heading) => {
      const item = ancestor(heading, (node) => ['section', 'article'].includes(node.localName) || node.classList.contains('tutorial-faq'));
      return { question: normalize(heading.textContent), answer: normalize(item.querySelector('p')?.textContent ?? '') };
    });
    assert.deepEqual(visibleAnswers, schemaAnswers, 'Rendered answers and schema must stay in sync');
  });

  test(`${pathname}: limitations retain at least three concrete, cited boundaries`, () => {
    const document = renderRoute(pathname);
    const heading = Array.from(document.querySelectorAll('h2')).find((node) => /challenges\s*&\s*limitations/i.test(node.textContent));
    assert.ok(heading, 'A visible limitations section is required');
    const section = ancestor(heading, (node) => node.localName === 'section');
    if (pathname === '/technology') {
      const items = Array.from(section.querySelectorAll('article'));
      assert.ok(items.length >= 3);
      for (const item of items) {
        assert.ok(item.querySelector('h3') && item.querySelector('p'));
        assert.ok(item.querySelector('a[href^="https://"]'), 'Each technical limitation needs a source');
      }
    } else {
      const page = load('src/content/seo-topic-pages.ts').getSeoTopicPage(pathname);
      const limitations = page.sections.find((item) => /challenges\s*&\s*limitations/i.test(item.heading));
      assert.ok(limitations.body.length >= 3);
      const paragraphs = Array.from(section.querySelectorAll('p'), (node) => normalize(node.textContent));
      for (const boundary of limitations.body) assert.ok(paragraphs.includes(normalize(boundary)), 'Declared limitations must render');
      assert.ok(section.querySelector('a[href^="https://"]'), 'Limitations must retain the cited primary evidence');
    }
  });
}

for (const pathname of [...definitionPaths, '/sensors', ...workflowPaths]) {
  test(`${pathname}: contextual internal links are distributed across at least three sections`, () => {
    const links = contextLinks(renderRoute(pathname));
    assert.ok(new Set(links.map(({ section }) => section)).size >= 3, 'Three links in one block or navigation do not satisfy contextual discovery');
    assert.ok(new Set(links.map(({ href }) => new URL(href, 'https://roboskin.ai').pathname)).size >= 3, 'Context should connect distinct useful destinations');
  });
}

test('the dataset introduction and catalog schema count the same published records as the JSON export', async () => {
  const document = renderRoute('/datasets');
  const { entries } = await load('src/app/datasets.json/route.ts').GET().json();
  const intro = document.querySelector('h1 + p').textContent;
  assert.equal(Number(intro.match(/\b(\d+) records\b/)?.[1]), entries.length);
  const datasets = graphNodes(document).filter((node) => node?.['@type'] === 'Dataset');
  assert.equal(datasets.length, entries.length);
});

test('dataset selection, sensor comparison and ROS 2 practice form a contextual reading loop', () => {
  for (const pathname of workflowPaths) {
    const targets = new Set(contextLinks(renderRoute(pathname)).map(({ href }) => new URL(href, 'https://roboskin.ai').pathname));
    for (const other of workflowPaths.filter((target) => target !== pathname)) {
      assert.ok(targets.has(other), `${pathname} needs a contextual route to ${other}`);
    }
  }
});

test('ROS tutorial schema mentions preserve the visible external starter-kit destination', () => {
  const document = renderRoute('/guides/ros2-tactile-sensing');
  const destination = 'https://github.com/roboskin-ai/ros2-tactile-starter-kit';
  assert.ok(document.querySelector(`a[href="${destination}"]`));
  for (const type of ['WebPage', 'TechArticle']) {
    const node = graphNodes(document).find((item) => item?.['@type'] === type);
    assert.ok(node?.mentions.some((mention) => mention.url === destination), type);
    assert.ok(node.mentions.every((mention) => !mention.url.includes('roboskin.aihttps://')), type);
  }
});

test('topic graph mentions resolve internal paths and preserve external URLs without changing canonicals', () => {
  const { seoTopicPages } = load('src/content/seo-topic-pages.ts');
  const { buildSeoTopicGraph } = load('src/lib/seo-topic.ts');
  const external = 'https://example.org/reference?version=2#method';
  const relatedLinks = [
    { label: 'External reference', href: external, description: 'Absolute URL' },
    { label: 'Internal reference', href: '/datasets?view=table#dataset-egotouch', description: 'Local path' },
  ];
  const sample = { ...seoTopicPages.find((page) => page.schemaType === 'TechArticle'), relatedLinks };
  for (const page of [...seoTopicPages, sample]) {
    const graph = buildSeoTopicGraph(page)['@graph'];
    const nodes = graph.filter((node) => ['WebPage', 'TechArticle'].includes(node?.['@type']));
    for (const node of nodes) {
      assert.equal(node.url, `https://roboskin.ai${page.path}`, `${page.path}: canonical unchanged`);
      assert.equal(node.mentions.length, page.relatedLinks.length);
      node.mentions.forEach((mention, index) => {
        const target = page.relatedLinks[index].href;
        assert.equal(mention.url, target.startsWith('/') ? `https://roboskin.ai${target}` : target, `${page.path}: ${target}`);
        assert.ok(['https:', 'http:'].includes(new URL(mention.url).protocol));
      });
    }
  }
});

test('ROMA Bench evaluation files do not imply public ROMI-2K training data or a data license', async () => {
  const { tactileDatasetEntries } = load('src/lib/tactile-datasets.ts');
  const entry = tactileDatasetEntries.find((item) => item.id === 'romi-2k');
  assert.ok(entry, 'ROMI-2K must retain a distinct dataset record');
  const evidence = datasetEvidence.getDatasetEvidence(entry);
  assert.equal(evidence.access, 'announced');
  assert.equal(evidence.licenseStatus, 'unknown');
  assert.equal(evidence.dataLicenseUrl, undefined, 'ROMA-7B terms must not become a dataset license');
  const summary = datasetEvidence.summarizeDatasetEvidence([entry]);
  assert.equal(summary.access['public-files'] ?? 0, 0);
  assert.equal(summary.licenseDocumented, 0);
  const schema = load('src/lib/seo.ts').buildTactileDatasetsJsonLd([entry]);
  const dataset = schema['@graph'].find((node) => node['@type'] === 'Dataset');
  assert.ok(dataset);
  assert.equal(dataset.license, undefined);
  assert.equal(dataset.distribution, undefined, 'Evaluation questions do not constitute a training dataset download');
  const response = await load('src/app/datasets.json/route.ts').GET().json();
  const exported = response.entries.find((item) => item.id === entry.id);
  assert.deepEqual(exported.evidence, evidence, 'Public JSON must preserve the same access and license boundary');
});

test('ROMI-2K links the checked ROMA Bench revision and explains how to identify its tasks', () => {
  const revision = 'b738c7c2ca20c5e1f9b975c92749da0e51ac4e22';
  const base = 'https://huggingface.co/datasets/GeWu-Lab/ROMA';
  const evidence = datasetEvidence.getDatasetEvidence({ id: 'romi-2k' });
  assert.equal(evidence.revision, revision);
  const document = renderRoute('/datasets');
  const row = document.querySelector('#dataset-romi-2k');
  const section = document.querySelector('#romi-2k-active-perception');
  for (const path of [`tree/${revision}`, `blob/${revision}/README.md`, `blob/${revision}/roma_bench_tasks.json`]) {
    const url = `${base}/${path}`;
    assert.ok(evidence.sources.includes(url), url);
    for (const target of [row, section]) assert.ok(target.querySelector(`a[href="${url}"]`), url);
  }
  for (const target of [row, section]) {
    const text = normalize(target.textContent);
    assert.match(text, /Handheld and Tabletop-train.{0,45}coming soon/i);
    assert.match(text, /2,100/);
    assert.doesNotMatch(text, /ROMI-2K and ROMA Bench as coming soon|README conflicts/i);
    assert.equal(target.querySelectorAll('a[href*="3069e802f83de142ad034964c3cd48779cd1e387"]').length, 0);
  }
  assert.match(section.textContent, /1,587/);
  assert.match(section.textContent, /\(level, id\)/);
  assert.match(evidence.publicFileScale, /100,000.{0,60}omit/i);
});

test('CLAMP separates the release license and checked archives from the paper and full device count', async () => {
  const doc = renderRoute('/datasets');
  const check = doc.querySelector('#clamp-file-check');
  const row = doc.querySelector('#dataset-clamp');
  const manifest = 'https://dataverse.harvard.edu/api/datasets/13302005/versions/1.0';
  for (const element of [row, check]) {
    assert.ok(element.querySelector(`a[href="${manifest}"]`));
    assert.match(element.textContent, /CC BY 4\.0/);
    assert.match(element.textContent, /10, 13, 16, 18 and 19/);
    assert.match(element.textContent, /\(126, 9, 491\)/);
  }
  const script = check.querySelector('a[download]').getAttribute('href');
  assert.ok(existsSync('public' + script));
  const data = await load('src/app/datasets.json/route.ts').GET().json();
  const entry = data.entries.find(record => record.id === 'clamp');
  assert.equal(entry.evidence.access, 'public-files');
  assert.equal(entry.evidence.listedFileCount, 30);
  assert.equal(entry.evidence.splitStatus, 'unknown');
  assert.equal(entry.evidence.dataLicenseUrl, 'https://creativecommons.org/licenses/by/4.0/');
  assert.equal(entry.datasetUrlReviewed, entry.evidence.accessCheckedAt);
  assert.equal(entry.sourceReviewed, '2026-10-27');
});

test('the file-check study links to reproducible results and keeps simulated splits separate', () => {
  const document = renderRoute('/datasets');
  const id = 'dataset-audit-20261212';
  const section = document.querySelector('#' + id);
  assert.ok(section && document.querySelector('a[href="#' + id + '"]'));
  assert.match(section.textContent, /hypothetical splits only/);
  assert.match(section.textContent, /cannot establish whether contact occurred/);
  const dir = '/releases/datasets/v2026.12.12/';
  const assets = ['file-checks.pdf', 'replication.zip', 'splits.csv', 'trex-episodes.csv'];
  for (const asset of assets) {
    assert.ok(section.querySelector('a[href="' + dir + asset + '"]'));
    assert.ok(existsSync('public' + dir + asset));
  }
  const data = name => readFileSync('public' + dir + name, 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split(','));
  const splits = data('splits.csv');
  const pathRuns = splits.filter(row => row[0] === 'path_sha256');
  const grouped = splits.filter(row => row[0] === 'lfs_sha256');
  assert.equal(pathRuns.length, 100);
  assert.equal(grouped.length, 100);
  assert.ok(grouped.every(row => Number(row[4]) === 0 && Number(row[5]) === 0));
  const percentages = pathRuns.map(row => 100 * Number(row[5]) / Number(row[3])).sort((a,b) => a - b);
  const median = ((percentages[49] + percentages[50]) / 2).toFixed(2);
  assert.equal(median, '39.70');
  assert.ok(section.textContent.includes(median + '%'));
  const episodes = data('trex-episodes.csv');
  assert.equal(episodes.length, 63);
  let stop = 0;
  for (const row of episodes) {
    const [, start, end, frames, zero, nonzero, pairs] = row.map(Number);
    assert.equal(start, stop);
    assert.equal(end - start, frames);
    assert.equal(zero + nonzero, frames);
    assert.equal(pairs, frames - 1);
    stop = end;
  }
  assert.equal(stop, 78958);
  assert.ok(section.textContent.includes('78,958'));
});

test('PRISM counts file paths separately from episodes and verifies its camera exceptions', async () => {
  const doc = renderRoute('/datasets');
  const panel = doc.getElementById('prism-file-check');
  const data = await load('src/app/datasets.json/route.ts').GET().json();
  const entry = data.entries.find(record => record.id === 'prism-industrial-skill');
  const { evidence } = entry;
  assert.equal(entry.sourceReviewed, '2026-08-22');
  assert.equal(entry.datasetUrlReviewed, evidence.accessCheckedAt);
  assert.equal(evidence.access, 'public-files');
  assert.equal(evidence.licenseStatus, 'documented');
  assert.equal(evidence.dataLicenseUrl, entry.datasetUrl);
  assert.equal(evidence.splitStatus, 'unknown');
  assert.match(evidence.verificationScope, /No payload download/);
  assert.match(panel.textContent, /Filenames alone cannot establish data loss/);
  const dir = '/releases/datasets/v2026.12.30/';
  for (const name of ['prism-manifest.csv', 'prism-reproduction.zip', 'results.json']) {
    assert.ok(panel.querySelector('a[href="' + dir + name + '"]'));
    assert.ok(existsSync('public' + dir + name));
  }
  const summary = JSON.parse(readFileSync('public' + dir + 'results.json', 'utf8'));
  const files = readFileSync('public' + dir + 'prism-manifest.csv', 'utf8')
    .trim().split(/\r?\n/).slice(1).map(r => r.split(','));
  assert.equal(new Set(files.map(([name]) => name)).size, files.length);
  assert.equal(files.length, evidence.listedFileCount);
  assert.equal(summary.revision, evidence.revision);
  assert.equal(summary.listed_bytes, files.reduce((total, row) => total + Number(row[1]), 0));
  const records = files.filter(([name]) => /\.(avi|pkl)$/.test(name));
  assert.equal(records.length, 1680);
  const counts = new Map();
  for (const [name, , digest] of records) {
    assert.match(digest, /^[0-9a-f]{64}$/);
    if (!counts.has(digest)) counts.set(digest, new Set());
    counts.get(digest).add(name.split('/')[0]);
  }
  assert.equal(counts.size, 1586);
  assert.equal([...counts.values()].filter(folders => folders.size > 1).length, 89);
  assert.equal(summary.distinct_media_and_record_hashes, counts.size);
  const sort = records.filter(([name]) => name.startsWith('sorting/'));
  const stamps = location => new Set(sort.filter(([name]) => name.includes('/' + location + '/'))
    .map(([name]) => name.match(/\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d/)[0]));
  const robot = stamps('robot_dataset');
  const views = ['left', 'mid', 'right', 'top'].map(stamps);
  for (const view of views) assert.deepEqual(view, views[0]);
  assert.equal(robot.size, 154);
  assert.equal(views[0].size, 154);
  assert.equal([...robot].filter(t => views[0].has(t)).length, 153);
  assert.match(panel.textContent, /153 timestamps match/);
  const exceptions = [...new Set([...robot, ...views[0]])].filter(t => !robot.has(t) || !views[0].has(t));
  assert.deepEqual(exceptions.sort(), Object.keys(summary.sorting_unpaired_filenames).sort());
  for (const time of exceptions) assert.ok(panel.textContent.includes(time));
});
