import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { slide, gravity, slideCsv } from '../src/lib/sliding-model.mjs';
import { selectedQuestion } from '../src/lib/quote.mjs';

const read = file => JSON.parse(readFileSync('public/' + file));
const { entries } = read('model-evaluation.json');
const routes = new Set(read('../config/protected-urls.json'));
const load = createTypeScriptLoader();
const { seoTopicPages } = load('src/content/seo-topic-pages.ts');

test('model examples resolve on unique reviewed pages and the full inquiry allowlist has no collisions', () => {
  const all = [...entries, ...read('buying-checklists.json').entries];
  assert.equal(new Set(all.map(row => row.id)).size, all.length);
  assert.equal(new Set(entries.map(row => row.url)).size, 15);
  const dates = new Map(seoTopicPages.map(p => [p.path, p.updated]));
  for (const item of entries) {
    const url = new URL(item.url);
    assert.equal(url.hash, '#model-test');
    assert.ok(routes.has(url.origin + url.pathname));
    const expectedDates = { '/robot-vla-models': '2026-12-29', '/robot-manipulation': '2026-12-30', '/benchmarks': '2027-01-01' };
    if (url.pathname !== '/physical-ai') assert.equal(dates.get(url.pathname), expectedDates[url.pathname] ?? '2026-12-19', url.pathname);
    assert.ok(routes.has(item.nextUrl.split('#')[0]));
    assert.equal(new URL(item.source.url).protocol, 'https:');
    assert.ok(item.source.finding && item.measure && item.check && item.limit);
    assert.equal(selectedQuestion('#inquiry-' + item.id, all), item.researchQuestion);
    assert.equal(selectedQuestion('#inquiry-' + item.id + '?x=y', all), '');
  }
});

test('stopping time scales linearly with release speed and distance scales quadratically', () => {
  for (const v of [0.05,0.16,0.20,0.4]) for (const mu of [0.05,0.1,0.37,0.4]) {
    const a = slide(v, mu, 20);
    const b = slide(2*v, mu, 20);
    const c = slide(v, 2*mu, 20);
    assert.equal(b.stopMs, 2*a.stopMs);
    assert.equal(b.exact, 4*a.exact);
    assert.equal(c.exact, a.exact/2);
    assert.ok(Math.abs(a.exact - 1000*v*v/(2*mu*gravity)) < 1e-9);
  }
});

test('end-speed integration never reverses, overshoots or loses accuracy under grid bisection', () => {
  for (const v of [0.05,0.1,0.27,0.4,0.52,0.8]) for (const mu of [0.05,0.2,0.4,0.61,0.8]) {
    for (const dt of [2,4,10,20,40,50]) {
      const a = slide(v,mu,dt), b = slide(v,mu,dt/2);
      assert.ok(a.error >= -1e-10 && b.error <= a.error + 1e-10);
      assert.ok(a.error <= v*dt + 1e-10);
      assert.equal(a.rows[0].numerical,0);
      assert.equal(a.rows.at(-1).v,0);
      assert.ok(Math.abs(a.rows.at(-1).exact-a.exact) < 1e-9);
      for (let i=1;i<a.rows.length;i++) {
        const prev=a.rows[i-1],r=a.rows[i];
        assert.ok(r.v >= 0 && r.v <= prev.v && r.numerical >= prev.numerical && r.numerical <= r.exact + 1e-9);
      }
    }
  }
});

test('invalid and unbounded solver requests fail before allocating a trace', () => {
  for (const value of [null,undefined,'1',0,-1,Infinity,NaN,51]) {
    for (const i of [0,1,2]) {
      const args = [0.4,0.2,10];
      args[i]=value;
      assert.throws(() => slide(...args),RangeError);
    }
  }
  assert.throws(() => slide(0.4,0.2,2.5),RangeError);
  assert.equal(slide(0.05,0.8,50).numerical,0);
});

test('downloaded trace identifies assumptions and agrees with the default example', () => {
  const lines=slideCsv(0.4,0.2,40).trim().split('\r\n');
  assert.equal(lines.length,8);
  assert.equal(lines[0].split(',').length,10);
  const row=lines.at(-1).split(',');
  assert.deepEqual(row.slice(0,6),['synthetic_slide','0.4','0.2','9.81','40','240']);
  assert.equal(Number(row[7]).toFixed(2),'40.77');
  assert.equal(Number(row[8]).toFixed(2),'32.91');
  assert.equal(Number(row[9]).toFixed(2),'7.86');
});
