import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectedQuestion, quoteCents } from '../src/lib/quote.mjs';

const guide = JSON.parse(readFileSync('public/buying-checklists.json'));
test('every buying question has a unique page and ID and all listing references resolve', () => {
  const rows = guide.entries;
  for (const field of ['id','page']) assert.equal(new Set(rows.map(row => row[field])).size, rows.length);
  for (const row of rows) {
    assert.match(row.page, /^https:\/\/roboskin\.ai\/[a-z0-9/-]+$/);
    assert.match(row.id, /^[a-z]+$/);
    assert.equal(row.checks.length, 3);
    for (const id of row.listingIds) {
      const found = guide.listings.filter(rec => rec.id === id);
      assert.equal(found.length, 1);
      assert.ok(found[0].usd > 0 && found[0].sku && found[0].source.startsWith('https://www.gelsight.com/product/'));
    }
    assert.equal(selectedQuestion('#inquiry-' + row.id, rows), row.researchQuestion);
  }
});
test('arbitrary and ambiguous URL values cannot prefill a research question', () => {
  for (const q of ['', '#inquiry-__proto__', '#inquiry-mini&brief=digit', '?question=hello', '#inquiry-mini%0A', '#inquiry-<script>', '#inquiry-constructor'])
    assert.equal(selectedQuestion(q, guide.entries), '');
});
test('one-time costs are added once and cents remain exact for both small and large orders', () => {
  for (const n of [1,2,3,17,120,99999]) {
    for (const cents of [0,1,7,29,110,35500,51000,9999999999]) {
      const unit = (cents / 100).toFixed(2);
      assert.equal(quoteCents(String(n), unit, '9.3'), n * cents + 930);
      assert.equal(quoteCents(String(n), unit, '0'), n * cents);
    }
  }
  const totals = guide.listings.map(item => quoteCents('2', String(item.usd), '0'));
  const example = guide.entries.find(row => row.id === 'optical').decision;
  for (const cents of [...totals, Math.abs(totals[0]-totals[1])]) assert.ok(example.includes('$' + (cents/100).toLocaleString('en-US')));
});
test('blank, negative, fractional-quantity or ambiguous values never produce a price', () => {
  for (const q of ['', '0', '2.5', '1e3', '100000', '-3']) assert.equal(quoteCents(q, '3', '9'), null);
  for (const p of ['', '10,00', '3.', '-1', '0.009', '100000000', 'NaN', '1e3', ' ']) {
    assert.equal(quoteCents('1', p, '0'), null);
    assert.equal(quoteCents('1', '1', p), null);
  }
});
