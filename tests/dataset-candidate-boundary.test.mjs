import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import * as evidence from '../src/lib/dataset-evidence.mjs';
import * as selection from '../src/lib/dataset-selection.mjs';
import * as freshness from '../src/lib/collection-freshness.mjs';
import { validateDatasetDistributions } from '../scripts/lib/dataset-structured-data.mjs';

function load(file, dependencies = {}) {
  const exports = {};
  const require = name => {
    assert.ok(name in dependencies, `Unexpected runtime import: ${name}`);
    return dependencies[name];
  };
  new Function('exports', 'require', ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText)(exports, require);
  return exports;
}

const records = load('src/lib/tactile-datasets.ts');
const site = load('src/content/site.ts');
const release = load('src/lib/research-index-release.ts', {
  '../../public/releases/research-index/v2026.08.22/research-index.json': {
    default: JSON.parse(fs.readFileSync('public/releases/research-index/v2026.08.22/research-index.json', 'utf8')),
  },
});
const seo = load('src/lib/seo.ts', {
  '@/lib/blog-data': load('src/lib/blog-data.ts'),
  '@/lib/news-data': load('src/lib/news-data.ts'),
  '@/lib/collection-freshness.mjs': freshness,
  '@/lib/schema-evidence': load('src/lib/schema-evidence.ts'),
  '@/lib/dataset-evidence.mjs': evidence,
  '@/content/site': site,
  '@/lib/research-index-release': release,
});

test('paper-associated candidates stay outside catalog counts and Dataset structured data', async () => {
  const route = load('src/app/datasets.json/route.ts', {
    '@/lib/dataset-selection.mjs': selection,
    '@/lib/tactile-datasets': records,
    '@/lib/dataset-evidence.mjs': evidence,
  });
  const data = await route.GET().json();
  assert.equal(data.count, data.entries.length);
  assert.equal(data.statistics.total, data.entries.length);
  for (const entry of data.entries) {
    assert.ok(entry.selectionGuidance.intendedUse.includes(entry.tasks[0]));
    assert.ok(entry.selectionGuidance.useLimitations.length > 0);
    assert.match(entry.selectionGuidance.basis, /not an independent reproduction/);
  }
  const graph = seo.buildTactileDatasetsJsonLd(records.tactileDatasetEntries)['@graph'];
  const datasets = graph.filter(node => node['@type'] === 'Dataset');
  assert.equal(datasets.length, data.count);
  for (const candidate of data.candidates) {
    assert.ok(!data.entries.some(entry => entry.id === candidate.id));
    assert.ok(!datasets.some(node => node.name === candidate.name));
    assert.equal(candidate.datasetUrl, undefined);
    assert.ok(candidate.directoryRecordUrl.endsWith(`#candidate-${candidate.id}`));
  }
  const snapshot = JSON.parse(fs.readFileSync(`public${data.snapshot}`, 'utf8'));
  assert.deepEqual(data, snapshot);
});

test('public manifest access does not grant the code license to dataset files', () => {
  const bench = records.tactileDatasetEntries.find(entry => entry.id === 'bench2dex');
  const graph = seo.buildTactileDatasetsJsonLd([bench]);
  const node = graph['@graph'].find(item => item['@type'] === 'Dataset');
  const benchEvidence = evidence.getDatasetEvidence(bench);
  assert.equal(benchEvidence.access, 'public-files');
  assert.equal(benchEvidence.licenseStatus, 'documented');
  assert.match(benchEvidence.dataLicense, /Apache-2.0 in the pinned Hugging Face dataset card metadata/);
  assert.match(benchEvidence.dataLicense, /File-level rights, simulation assets and checkpoints require separate verification/);
  assert.match(bench.codeLicense, /^MIT at repository revision/);
  assert.equal(node.license, undefined);
  assert.deepEqual(node.creator.map(person => person.name), bench.authors);
  assert.ok(node.creator.every(person => person['@type'] === 'Person' && !person.name.includes('RoboSkin')));
  assert.equal(node.citation, bench.paperUrl);
  assert.equal(node.url, bench.datasetUrl);
  assert.equal(node.distribution, undefined, 'A directory listing must not create an incomplete DataDownload');
});

test('catalogs preserve third-party dataset identities and provider links without claiming file downloads', () => {
  const robotics = load('src/lib/robotics-datasets.ts').roboticsDatasetEntries;
  for (const [entries, graph] of [
    [records.tactileDatasetEntries, seo.buildTactileDatasetsJsonLd(records.tactileDatasetEntries)],
    [robotics, seo.buildRoboticsDatasetsJsonLd(robotics)],
  ]) {
    const datasets = graph['@graph'].filter(node => node['@type'] === 'Dataset');
    assert.equal(datasets.length, entries.length);
    for (const [index, node] of datasets.entries()) {
      const entry = entries[index];
      assert.equal(node.url, entry.datasetUrl ?? entry.projectUrl ?? entry.paperUrl);
      assert.equal(node.citation, entry.paperUrl);
      assert.equal(node.distribution, undefined);
    }
    assert.deepEqual(validateDatasetDistributions(graph), []);
  }
});

test('the original research index keeps two complete downloadable distributions', () => {
  const graph = seo.buildResearchIndexJsonLd([]);
  const dataset = graph['@graph'].find(node => node['@type'] === 'Dataset');
  assert.deepEqual(dataset.distribution, [
    { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: 'https://roboskin.ai/research-index.csv' },
    { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: 'https://roboskin.ai/research-index.json' },
  ]);
  assert.deepEqual(validateDatasetDistributions(graph), []);
});

test('the export guard catches the reported nested distribution warnings', () => {
  const reported = { '@graph': [{ '@type': 'Dataset', distribution: {
    '@type': 'DataDownload', url: 'https://huggingface.co/datasets/example/collection',
  } }] };
  const errors = validateDatasetDistributions(reported);
  assert.equal(errors.length, 2);
  assert.ok(errors.some(error => error.includes('contentUrl')));
  assert.ok(errors.some(error => error.includes('encodingFormat')));
  assert.deepEqual(validateDatasetDistributions({ '@type': 'Dataset', url: 'https://example.org/catalog' }), []);
  assert.equal(validateDatasetDistributions({ '@type': ['Dataset'], distribution: [{
    '@type': 'DataDownload', contentUrl: '/relative.csv', encodingFormat: ' ',
  }] }).length, 2);
  assert.deepEqual(validateDatasetDistributions({ '@type': 'Dataset', distribution: [{
    '@type': 'DataDownload', contentUrl: 'https://example.org/data.csv', encodingFormat: 'text/csv',
  }] }), []);
});
