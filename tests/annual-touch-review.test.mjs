import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { blogPosts } from '../src/lib/blog-data.ts';
import { parseCsv } from '../scripts/lib/research-index-csv.mjs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createWindow } from '@mixmark-io/domino';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const read = path => readFile(new URL('../public/releases/' + path, import.meta.url), 'utf8');
const edition = 'v2026.12.12';
test('Bench2Dex links to the actual split experiment under its original section anchor', async () => {
  const post = blogPosts.find(p => p.id === 'bench2dex-visuo-tactile-bimanual-benchmark-2026');
  const ArticleBody = createTypeScriptLoader()('src/components/ArticleBody.tsx').default;
  const doc = createWindow(renderToStaticMarkup(createElement(ArticleBody, {
    content: post.content, openingSectionHeading: post.openingSectionHeading,
  }))).document;
  const id = 'section-how-should-i-split-the-public-episodes';
  const heading = doc.getElementById(id).textContent;
  assert.match(heading, /split.*episodes/i);
  assert.equal(doc.querySelector('nav a[href="#' + id + '"]').textContent, heading);
  const rows = parseCsv(await read('datasets/' + edition + '/splits.csv'));
  const ratios = rows.filter(r => r.method === 'path_sha256')
    .map(r => Number(r.matching_test_paths) * 100 / Number(r.test_paths)).sort((a, b) => a - b);
  const grouped = rows.filter(r => r.method === 'lfs_sha256');
  assert.equal(ratios.length, 100);
  assert.equal(grouped.length, 100);
  assert.ok(grouped.every(r => r.matching_test_paths === '0'));
  assert.ok(doc.body.textContent.includes(((ratios[49] + ratios[50]) / 2).toFixed(2) + '%'));
  assert.match(doc.body.textContent, /python audit\.py --out offline/);
  assert.match(doc.body.textContent, /python -m unittest -v test_audit/);
  assert.ok(doc.querySelector('a[href="/releases/datasets/' + edition + '/replication.zip"]'));
  assert.ok(doc.querySelector('a[href="/releases/datasets/' + edition + '/splits.csv"]'));
  assert.ok(doc.querySelector('a[href="/research/state-of-robot-touch-2026"]'));
});

test('annual evidence remains a fixed cohort, independent of live directory updates', async () => {
  const { entries } = JSON.parse(await read('datasets/' + edition + '.json'));
  const last = JSON.parse(await read('datasets/v2026.11.08.json')).entries;
  const both = rows => rows.filter(({ evidence: e }) => e.access === 'public-files' && e.licenseStatus === 'documented');
  const article = blogPosts.find(post => post.id === 'state-of-robot-touch-2026');
  const ids = rows => rows.map(x => x.id).sort();
  assert.deepEqual(ids(entries), ids(last));
  assert.equal(new Set(ids(entries)).size, 27);
  assert.equal(both(entries).length, 8);
  assert.equal(both(last).length, 7);
  assert.equal(both(entries).filter(x => x.evidence.splitStatus === 'files-listed').length, 0);
  assert.deepEqual(ids(both(entries).filter(x => x.evidence.splitStatus === 'protocol-described')), ['bench2dex']);
  assert.ok(article.content.includes(both(entries).length + '/' + entries.length));
  const rows = parseCsv(await read('robot-touch-2026/records.csv'));
  assert.equal(rows.length, entries.length);
  assert.deepEqual(rows.map(row => row.record).sort(), ids(entries));
  for (const row of rows) {
    const entry = entries.find(e => e.id === row.record);
    assert.equal(row.data_terms, entry.evidence.licenseStatus);
    assert.equal(row.access, entry.evidence.access);
    assert.equal(row.split_evidence, entry.evidence.splitStatus);
    assert.equal(row.manifest_and_terms, String(Number(both([entry]).length === 1)));
  }
});
