import assert from 'node:assert/strict';
import test from 'node:test';
import { isLibraryCatalog, searchLibrary } from '../src/lib/library-search.mjs';

const catalog = [
  ['/', 'Robot skin and tactile AI', 'Library'],
  ['/sensors/digit', 'DIGIT sensor guide', 'Guide'],
  ['/sensors#sensor-digit', 'DIGIT', 'Sensor', 'Vision-based tactile sensing'],
  ['/datasets#dataset-egotouch', 'EgoTouch', 'Dataset', 'Tactile pressure maps'],
  ['/research/t-rex', 'T-Rex tactile manipulation', 'Research'],
  ['/zh', '机器人触觉选型与数据', 'Guide'],
];

test('the home route, records and Chinese content can share one search catalog', () => {
  assert.equal(isLibraryCatalog(catalog), true);
  assert.deepEqual(searchLibrary('digit', catalog), [catalog[2], catalog[1]]);
  assert.deepEqual(searchLibrary('t‑REX', catalog), [catalog[4]]);
  assert.deepEqual(searchLibrary('ego touch pressure', catalog), [catalog[3]]);
  assert.deepEqual(searchLibrary('触觉', catalog), [catalog[5]]);
  assert.deepEqual(searchLibrary('digit egotouch', catalog), []);
  assert.deepEqual(searchLibrary('  ', catalog), []);
});

test('reject invalid payloads, duplicate destinations and off-site search links', () => {
  for (const value of [null, [], {}, [...catalog, catalog[0]], [['/', ' ']], [['/', 42, 'Guide']], [null]]) {
    assert.equal(isLibraryCatalog(value), false);
  }
  for (const href of ['https://example.org', '//example.org', '/\\example.org', '/\n/example.org', 'javascript:void(0)', '/../page']) {
    assert.equal(isLibraryCatalog([[href, 'Example', 'Page']]), false);
  }
});
