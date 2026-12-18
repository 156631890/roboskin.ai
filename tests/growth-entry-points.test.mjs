import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createWindow } from '@mixmark-io/domino';
import { readFileSync } from 'node:fs';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const { NextRequest } = createRequire(import.meta.url)('next/server');
const { middleware } = load('src/middleware.ts');
const root = 'https://roboskin.ai/research-services';

test('only the two old inquiry routes redirect, with no loop or loss of campaign parameters', () => {
  for (const source of ['home', 'research']) {
    for (const method of ['GET', 'HEAD']) {
      const res = middleware(new NextRequest(root + '?source=' + source, { method }));
      assert.equal(res.status, 308);
      assert.equal(res.headers.get('location'), root + '#inquiry');
    }
  }
  for (const path of ['', '?source=other', '?source=home&source=research', '?source=home&utm_source=test',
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
  const { entries } = JSON.parse(readFileSync('public/releases/datasets/v2026.12.19.json', 'utf8'));
  const listed = entries.filter(({ evidence }) => evidence.access === 'public-files' && evidence.licenseStatus === 'documented');
  assert.equal(licenseRows.length, entries.length);
  assert.deepEqual(licenseRows.slice(0, listed.length).map(tr => tr.querySelector('a').getAttribute('href')).sort(),
    listed.map(entry => '#dataset-' + entry.id).sort());
  assert.ok(doc.getElementById('datasets-by-license').textContent.includes(listed.length + ' of ' + entries.length));
  assert.equal(tactileDatasetEntries.find(e => e.id === 'bench2dex').sourceReviewed, '2026-09-18');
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
