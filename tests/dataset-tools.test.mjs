import assert from 'node:assert/strict';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { parseCsv } from '../scripts/lib/research-index-csv.mjs';
import { getDatasetEvidence } from '../src/lib/dataset-evidence.mjs';
import { buildDatasetCitation, buildDatasetCsv, matchesDatasetQuery, datasetSensorLabel } from '../src/lib/dataset-tools.mjs';

test('physical DIGIT labels share a filter without conflating simulated or newer hardware', () => {
  const labels = ['DIGIT', 'DIGIT vision-based tactile sensor', 'Digit 360', 'DIGIT Pinki', 'Simulated DIGIT'];
  assert.deepEqual(labels.filter(label => datasetSensorLabel(label) === 'DIGIT'), labels.slice(0, 2));
  assert.equal(new Set(labels.map(datasetSensorLabel)).size, 4);
  assert.equal(datasetSensorLabel('DIGIT vision-based tactile sensor'), 'DIGIT');
});

const entry = {
  id: 'example', name: 'Touch, "Vision"\nExample', institution: ['Research lab'], year: 2026,
  robot: ['Human collection'], sensor: ['DIGIT'], tasks: ['Material recognition'],
  modalities: ['RGB', 'Touch'], sampleCount: 'Not stated', objectCategories: 'Not stated',
  dataFormat: 'Not stated', license: 'Dataset terms not verified', availability: 'Announced',
  sourceReviewed: '2026-08-22', paperUrl: 'https://example.org/paper',
};

test('dataset search combines terms across fields and preserves an empty-query result', () => {
  assert.equal(matchesDatasetQuery(entry, '  digit MATERIAL 2026 '), true);
  assert.equal(matchesDatasetQuery(entry, 'digit robot-arm'), false);
  assert.equal(matchesDatasetQuery(entry, '  '), true);
});

test('dataset names accept omitted and alternate dashes alongside literal filters', () => {
  for (const [name, query] of [
    ['T-Rex Tactile-Reactive Dexterous Manipulation Dataset', 'T‑Rex'],
    ['T-Rex', 'trex'],
    ['HT-Bench', 'HTBench'],
    ['ROMI-2K', 'ROMI2K'],
    ['ROMI-2K', 'ROMI–2K'],
    ['Sparsh-X', '  sparshX  DIGIT 2026 '],
    ['Open X-Embodiment Dataset', 'XEmbodiment'],
  ]) {
    assert.equal(matchesDatasetQuery({ ...entry, name }, query), true, query);
  }
});

test('dash matching keeps all terms required and preserves non-name fields and versions', () => {
  const record = { ...entry, name: 'Sparsh-X', sensor: ['Sensor-2'] };
  assert.equal(matchesDatasetQuery(record, 'sparshX Sensor-2'), true);
  assert.equal(matchesDatasetQuery(record, 'sparshX sensor2'), false);
  assert.equal(matchesDatasetQuery(record, 'sparshX unknown'), false);
  assert.equal(matchesDatasetQuery(record, '——'), false);
  assert.equal(matchesDatasetQuery(record, '!!!'), false);
  const versioned = { ...entry, name: 'ObjectFolder 2.0', year: 2019 };
  assert.equal(matchesDatasetQuery(versioned, 'ObjectFolder 2.0'), true);
  assert.equal(matchesDatasetQuery(versioned, 'ObjectFolder 2.1'), false);
  assert.equal(matchesDatasetQuery(versioned, 'ObjectFolder20'), false);
});

test('CSV preserves quoted and multiline evidence while neutralizing spreadsheet formulas', () => {
  const csv = buildDatasetCsv([{ ...entry, institution: ['  =HYPERLINK("x")'] }], '/datasets');
  assert.ok(csv.startsWith('\uFEFF"id","name"'));
  assert.ok(csv.includes('"Touch, ""Vision""\nExample"'));
  assert.ok(csv.includes('"\'  =HYPERLINK(""x"")"'));
  assert.ok(csv.includes('"Dataset terms not verified","","Announced"'));
  assert.ok(csv.endsWith('"https://roboskin.ai/datasets#dataset-example"\r\n'));
});

test('export is limited to the provided selection and does not invent download URLs', () => {
  assert.ok(!buildDatasetCsv([], '/datasets').includes(entry.paperUrl));
  const csv = buildDatasetCsv([entry], '/robotics-datasets');
  assert.ok(csv.includes('https://roboskin.ai/robotics-datasets#dataset-example'));
  assert.ok(csv.includes('"https://example.org/paper","","","",'));
  assert.ok(csv.includes('"auditedFormat","intendedUse","useLimitations","selectionBasis"'));
  assert.ok(csv.includes('Material recognition. Collection: Human collection.'));
  assert.ok(csv.includes('Applicability outside the recorded tasks'));
  assert.ok(csv.includes('not an independent reproduction'));
});

test('comparison CSV keeps dataset-file terms separate from source links', () => {
  const { tactileDatasetEntries } = createTypeScriptLoader()('src/lib/tactile-datasets.ts');
  const selected = ['clamp', 'tacverse', 'vtdexmanip'].map(id => tactileDatasetEntries.find(row => row.id === id));
  const rows = parseCsv(buildDatasetCsv(selected, '/datasets').slice(1));
  const ccBy = 'https://creativecommons.org/licenses/by/4.0/';
  assert.deepEqual(rows.map(row => [row.id, row.licenseUrl, row.dataLicenseUrl]), [
    ['clamp', 'https://doi.org/10.7910/DVN/HNS2Z4', ccBy],
    ['tacverse', '', ccBy],
    ['vtdexmanip', 'https://opensource.org/license/mit', ''],
  ]);
});

test('both result exports retain the directory URL last and leave unverified file links blank', () => {
  const load = createTypeScriptLoader();
  for (const [path, entries] of [
    ['/datasets', load('src/lib/tactile-datasets.ts').tactileDatasetEntries],
    ['/robotics-datasets', load('src/lib/robotics-datasets.ts').roboticsDatasetEntries],
  ]) {
    const rows = parseCsv(buildDatasetCsv(entries, path).slice(1));
    assert.equal(rows.length, entries.length);
    assert.deepEqual(Object.keys(rows[0]).slice(-3), ['selectionBasis', 'dataLicenseUrl', 'directoryRecordUrl']);
    for (const [index, row] of rows.entries()) {
      const record = entries[index];
      const evidence = getDatasetEvidence(record);
      assert.equal(row.directoryRecordUrl, `https://roboskin.ai${path}#dataset-${record.id}`);
      assert.equal(row.licenseUrl, record.licenseUrl ?? '');
      assert.equal(row.dataLicenseUrl, evidence.licenseStatus === 'documented' ? evidence.dataLicenseUrl ?? '' : '');
    }
  }
});

test('citation separates the directory editor from the original research', () => {
  const citation = buildDatasetCitation(entry, '/datasets');
  assert.ok(citation.includes('Source reviewed 2026-08-22'));
  assert.ok(citation.includes('#dataset-example'));
  assert.ok(citation.includes('Original research: https://example.org/paper'));
  assert.ok(citation.includes("dataset's own reuse terms"));
});
