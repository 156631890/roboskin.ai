import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { verifyInquiryRedirect } from '../scripts/lib/release-urls.mjs';

test('inquiry redirects resolve relative or absolute Location and enforce the exact origin and fragment', () => {
  const request = new URL('https://roboskin.ai/research-services?source=home');
  const check = (location, status = 308) => verifyInquiryRedirect(request,
    new Response(null, { status, headers: location ? { location } : {} }));
  check('/research-services#inquiry');
  check('https://roboskin.ai/research-services#inquiry');
  for (const bad of [null, '/research-services', '/research-services?source=home#inquiry',
    '//example.org/research-services#inquiry', '/contact#inquiry']) {
    assert.throws(() => check(bad), /Unexpected inquiry redirect/);
  }
  assert.throws(() => check('/research-services#inquiry', 302), /Unexpected inquiry redirect/);
});

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const { routes } = JSON.parse(read('vercel.json'));
const load = createTypeScriptLoader();
const indexed = new Set(load('src/app/sitemap.ts').default().map(({ url }) => url));

test('article key recovery is exact, single-hop and cannot capture legitimate years or future paths', () => {
  const named = new Map([
    ['/guides', '/resources'],
    ['/authors/steven-yang', '/about#steven-yang'],
    ['/reports/tactile-robotics-data-transparency-audit-2026', '/datasets#availability-analysis'],
  ]);
  const aliases = routes.filter(r => r.status === 308 && !r.has && r.src.startsWith('^/') && !r.src.includes('?'));
  const paths = new Set();
  for (const rule of aliases) {
    const path = rule.src.slice(1, -1).replaceAll('[.]', '.');
    assert.match(path, /^\/[a-z0-9./_-]+$/);
    assert.equal(rule.src, '^' + path.replaceAll('.', '[.]') + '$');
    assert.ok(!paths.has(path) && !indexed.has('https://roboskin.ai' + path), path);
    paths.add(path);
    const expected = named.get(path) ?? path.replace(/-\d+$/, '');
    assert.notEqual(expected, path);
    assert.equal(rule.headers.Location, 'https://roboskin.ai' + expected);
    const target = new URL(rule.headers.Location);
    if (!indexed.has(target.origin + target.pathname)) {
      assert.match(target.pathname, /\.(csv|pdf|zip)$/);
      assert.ok(read('public' + target.pathname).length > 0);
    }
  }
  assert.equal(paths.size, 84);
  for (const path of named.keys()) assert.ok(paths.has(path));
  for (const path of ['/guides/nonexistent-31', '/datasets-2026', '/research/ros2-kilted-tactile-pipeline-2026']) {
    assert.ok(aliases.every(rule => !new RegExp(rule.src).test(path)), path);
  }
});

test('only the eight archived font filenames resolve to the original font assets', () => {
  const fonts = routes.filter(r => r.dest?.startsWith('/fonts/legacy/'));
  assert.equal(new Set(fonts.map(r => r.src)).size, 8);
  for (const rule of fonts) {
    const name = rule.dest.split('/').at(-1);
    assert.match(name, /^[0-9a-f]{16}-s\.p\.woff2$/);
    assert.equal(rule.src, '^/_next/static/media/' + name.replaceAll('.', '[.]') + '$');
    assert.equal(read('public' + rule.dest).toString('ascii', 0, 4), 'wOF2');
    assert.equal(rule.headers['Content-Type'], 'font/woff2');
  }
});
