import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import domino from '@mixmark-io/domino';

const port = 3194;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { stdio: 'pipe', env: { ...process.env, ROBOSKIN_RUNTIME: 'server' } });
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk; });
server.stderr.on('data', chunk => { serverOutput += chunk; });
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); ready = true; break; } catch { await delay(500); }
  }
  assert.ok(ready, `Next server did not start: ${serverOutput}`);
  const sitemapPath = '/news-sitemap.xml';
  const manifest = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
  assert.ok(!Object.hasOwn(manifest.routes, sitemapPath), 'Server news sitemap must be evaluated on request');
  const before = Date.now();
  const sitemap = await fetch(`http://127.0.0.1:${port}${sitemapPath}`);
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get('cache-control') || '', /\bno-store\b/);
  const xml = await sitemap.text();
  assert.ok(xml.includes('<urlset') && xml.includes('</urlset>'));
  const after = Date.now();
  for (const [, date] of xml.matchAll(/<news:publication_date>([^<]+)<\/news:publication_date>/g)) {
    const published = Date.parse(date);
    assert.ok(published >= before - 48 * 3600000 && published <= after, `Out-of-window article: ${date}`);
  }
  for (const path of ['/__missing_structure_route__', '/research/__missing_article__', '/news/__missing_article__']) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, { redirect: 'manual' });
    const doc = domino.createDocument(await response.text());
    const robots = [...doc.querySelectorAll('meta[name="robots"]')].map(meta => meta.getAttribute('content'));
    console.log(JSON.stringify({ path, status: response.status, robots, googlebot: doc.querySelectorAll('meta[name="googlebot"]').length, canonical: doc.querySelectorAll('link[rel="canonical"]').length }));
    assert.equal(response.status, 404);
    assert.deepEqual(robots, ['noindex, follow']);
    assert.equal(doc.querySelectorAll('meta[name="googlebot"], link[rel="canonical"]').length, 0);
    assert.ok(doc.body.textContent.includes('Agent recovery'));
  }
} finally { server.kill(); }
