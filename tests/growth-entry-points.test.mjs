import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createWindow } from '@mixmark-io/domino';
import { readFileSync } from 'node:fs';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const { NextRequest } = createRequire(import.meta.url)('next/server');
const { middleware } = load('src/middleware.ts');
const root = 'https://roboskin.ai/research-services';

test('only the five obsolete inquiry sources redirect, with no loop or loss of campaign parameters', () => {
  for (const source of ['home', 'research', 'research-index', 'datasets',
    'dataset%20selection%20and%20reproduction%20planning', 'dataset+selection+and+reproduction+planning']) {
    for (const method of ['GET', 'HEAD']) {
      const res = middleware(new NextRequest(root + '?source=' + source, { method }));
      assert.equal(res.status, 308);
      assert.equal(res.headers.get('location'), root + '#inquiry');
    }
  }
  for (const path of ['', '?source=other', '?source=home&source=research', '?source=home&utm_source=test',
    '?source=datasets&utm_source=mail', '?source=datasets&source=research-index', '?source=research-index-2',
    '?source=home&_rsc=abc', '?source=homeowner', '/other?source=research']) {
    assert.equal(middleware(new NextRequest(root + path)).headers.get('location'), null);
  }
  assert.equal(middleware(new NextRequest(root + '?source=home', { method: 'POST' })).headers.get('location'), null);
});

test('simulated tactile renderings have their own group even when named after a real sensor', () => {
  const { DatasetIndexes } = load('src/components/HubComparisonTables.tsx');
  const { tactileDatasetEntries } = load('src/lib/tactile-datasets.ts');
  const doc = createWindow(renderToStaticMarkup(createElement(DatasetIndexes, { updated: '2026-12-12' }))).document;
  const section = doc.querySelector('#datasets-by-sensor');
  const links = [...section.querySelectorAll('li a')];
  assert.equal(links.length, tactileDatasetEntries.length);
  assert.equal(new Set(links.map(link => link.getAttribute('href'))).size, links.length);
  const group = id => section.querySelector('a[href="#dataset-' + id + '"]').closest('div').querySelector('h3').textContent;
  for (const id of ['univtac-benchmark-dataset', 'softvtbench', 'objectfolder-2', 'bench2dex']) {
    assert.match(group(id), /^Simulated/);
  }
  for (const id of ['romi-2k', 'touch-and-go', 'rct']) assert.equal(group(id), 'Vision-based / optical');
  const row = doc.querySelector('#datasets-by-license a[href="#dataset-bench2dex"]').closest('tr').textContent;
  assert.match(row, /Apache-2\.0/);
  assert.match(row, /2026-12-12/);
  const licenseRows = Array.from(doc.querySelectorAll('#dataset-license-table tbody tr'));
  const { entries } = JSON.parse(readFileSync('public/releases/datasets/v2026.12.30.json', 'utf8'));
  const listed = entries.filter(({ evidence }) => evidence.access === 'public-files' && evidence.licenseStatus === 'documented');
  assert.equal(licenseRows.length, entries.length);
  assert.deepEqual(licenseRows.slice(0, listed.length).map(tr => tr.querySelector('a').getAttribute('href')).sort(),
    listed.map(entry => '#dataset-' + entry.id).sort());
  assert.ok(doc.getElementById('datasets-by-license').textContent.includes(listed.length + ' of ' + entries.length));
  assert.equal(tactileDatasetEntries.find(e => e.id === 'bench2dex').sourceReviewed, '2026-09-18');
});

test('CLAMP and PRISM explain the dated dataset changes while code and data evidence stay separate', () => {
  const { DatasetIndexes } = load('src/components/HubComparisonTables.tsx');
  const doc = createWindow(renderToStaticMarkup(createElement(DatasetIndexes, { updated: '2026-12-20' }))).document;
  const examples = doc.getElementById('dataset-file-checks');
  const snapshot = day => JSON.parse(readFileSync('public/releases/datasets/v2026.12.' + day + '.json', 'utf8')).entries;
  const ids = day => {
    const entries = snapshot(day);
    const listed = entries.filter(r => r.evidence.access === 'public-files' && r.evidence.licenseStatus === 'documented');
    assert.ok(examples.textContent.includes(listed.length + ' of ' + entries.length));
    return listed.map(r => r.id).sort();
  };
  assert.deepEqual([...ids(12), 'clamp'].sort(), ids(19));
  assert.deepEqual([...ids(19), 'prism-industrial-skill'].sort(), ids(30));
  for (const id of ['clamp', 'bench2dex', 't-rex']) {
    const entry = snapshot(19).find(r => r.id === id);
    const item = examples.querySelector('a[href="#dataset-' + id + '"]').closest('div');
    const [data, code] = item.querySelectorAll('dd a[href^="https://"]');
    assert.ok(data.href === entry.datasetUrl || entry.evidence.sources.includes(data.href), data.href);
    assert.ok(code.href.startsWith(entry.githubUrl + '/blob/'), code.href);
    assert.match(code.href, /\/[a-f0-9]{40}\/LICENSE$/);
  }
});

test('tool-use check keeps groups separate and fails on missing data or a different revision', () => {
  const { DatasetIndexes } = load('src/components/HubComparisonTables.tsx');
  const doc = createWindow(renderToStaticMarkup(createElement(DatasetIndexes, { updated: '2026-12-20' }))).document;
  const task = doc.getElementById('human-tool-use');
  const script = task.querySelector('a[download]').getAttribute('href');
  assert.equal(script, '/resources/check-tool-use-files.py');
  const { entries } = JSON.parse(readFileSync('public/releases/datasets/v2026.12.19.json', 'utf8'));
  for (const id of ['egotouch', 'freetacman']) {
    const row = entries.find(entry => entry.id === id);
    assert.ok(task.querySelector('a[href^="' + row.datasetUrl + '/tree/' + row.evidence.revision + '/"]'));
    assert.ok(readFileSync('public' + script, 'utf8').includes(row.evidence.revision));
  }
  const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-B', '-', 'public' + script], {
    encoding: 'utf8', timeout: 10000, input: `
import io, json, runpy, sys
from unittest.mock import patch
tool = runpy.run_path(sys.argv[1])
paths = ["one/left", "one/right", "two/right", "two/right", "other/folder/left"]
args = (paths, r"([^/]+)/([^/]+)", {"left", "right"})
assert tool["count_groups"](*args) == (1, 2)
for case in ("missing", "revision"):
    try:
        if case == "missing":
            tool["check"]("test", *args, 2)
        else:
            response = io.BytesIO(json.dumps({"sha": "new", "siblings": [{"rfilename": "other"}]}).encode())
            with patch.dict(tool["listing"].__globals__, urlopen=lambda *a, **kw: response):
                tool["listing"]("test/example", "pinned")
    except ValueError:
        continue
    raise AssertionError(case)
`,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});

test('initial sensor comparison renders every channel rate and the two task-specific decisions', () => {
  const { SensorComparisonTable } = load('src/components/HubComparisonTables.tsx');
  const { tactileSensorEntries } = load('src/lib/tactile-sensors.ts');
  const doc = createWindow(renderToStaticMarkup(createElement(SensorComparisonTable, { detailLinks: {} }))).document;
  const rows = [...doc.querySelectorAll('#sensor-specifications tbody tr')];
  assert.equal(rows.length, tactileSensorEntries.length);
  for (const entry of tactileSensorEntries) {
    const row = rows.find(tr => tr.querySelector('th').textContent === entry.name);
    assert.ok(row.textContent.includes(entry.reportedRate), entry.id);
    assert.ok(row.querySelector('a[href="' + entry.sourceUrl + '"]'));
  }
  const { getSeoTopicPage } = load('src/content/seo-topic-pages.ts');
  const guide = getSeoTopicPage('/applications/robot-gripper-tactile-sensor');
  const example = guide.sections.find(s => s.id === 'gripper-signal-choice');
  assert.ok(doc.querySelector('a[href="' + guide.path + '#' + example.id + '"]'));
  assert.match(example.subsections[0].body.join(' '), /37–45 ms.*inconclusive/);
  assert.ok(doc.querySelector('a[href="/sensors/digit#section-choosing-between-digit-gelsight-mini-and-reskin"]'));
});

test('the sensor decision route uses the existing free PDF prompts and an accessible destination', () => {
  const sensor = readFileSync('src/components/TactileSensorExplorer.tsx', 'utf8');
  const sample = readFileSync('src/app/reports/tactile-ai-robot-skin-landscape-2026/page.tsx', 'utf8');
  const pdf = readFileSync('scripts/generate-research-sample-report.py', 'utf8').split('# Evaluation checklist')[1].split(']')[0];
  const questions = [...pdf.matchAll(/\("([^"]+)", "([^"]+)"\)/g)];
  assert.equal(questions.length, 12);
  for (const [, topic, question] of questions) assert.ok(sample.includes("['" + topic + "', '" + question + "']"), topic);
  assert.match(sensor, /tactile-ai-robot-skin-landscape-2026#evaluation-checklist/);
  assert.match(sample, /id="evaluation-checklist"/);
  assert.match(sample, /pdfPath\}#page=7/);
  assert.match(sample, /\/research-services#inquiry/);
});
