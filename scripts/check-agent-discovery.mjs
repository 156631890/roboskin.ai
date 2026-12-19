// Run before and after deployment: node scripts/check-agent-discovery.mjs [origin] [--baseline]
// Anonymous GETs only. This measures responses, not crawler visits, citations or traffic.
import { pathToFileURL } from 'node:url';
import domino from '@mixmark-io/domino';
import { canonicalOrigin, canonicalFromHtml } from './lib/release-urls.mjs';

const pages = ['/', '/tactile-ai', '/guides/ros2-tactile-sensing', '/datasets',
  '/guides/gelsight-vs-digit', '/guides/lerobot-dataset-format', '/guides/visuo-tactile-world-models-robot-manipulation'];
const catalog = '/.well-known/api-catalog';
const skills = '/.well-known/agent-skills/index.json';
const missing = '/__agent_discovery_missing__';
const html = 'text/html', md = 'text/markdown';
const endpoints = {
  '/robots.txt': ['text/plain', s => /^User-agent:\s*\*/im.test(s) && s.includes(canonicalOrigin + '/sitemap.xml')],
  '/llms.txt': ['text/plain', s => /^# RoboSkin\.ai/.test(s) && s.includes('/knowledge-graph.json')],
  '/llms-full.txt': ['text/plain', s => /^# RoboSkin\.ai/.test(s) && s.includes('/datasets')],
  [catalog]: ['application/linkset+json', s => JSON.parse(s).linkset?.some(entry => entry.item?.length)],
  [skills]: ['application/json', s => JSON.parse(s).skills?.length > 0],
  '/knowledge-graph.json': ['application/json', s => JSON.parse(s).entities?.length > 0],
  '/research-index.json': ['application/json', s => JSON.parse(s).entries?.length > 0],
  '/buying-checklists.json': ['application/json', s => JSON.parse(s).entries?.length > 0],
  '/robotics-procurement.json': ['application/json', s => JSON.parse(s).entries?.length > 0],
  '/model-evaluation.json': ['application/json', s => JSON.parse(s).entries?.length > 0],
  '/datasets.json': ['application/json', s => JSON.parse(s).entries?.length > 0],
};

function inspectPage(row, body, headers) {
  const { path, accept, issues } = row;
  const check = (ok, field) => { if (!ok) issues.push(field); };
  const excluded = path === '/comparison';
  const absent = path === missing;
  if (!excluded && !absent)
    check(headers.get('vary')?.split(',').some(value => value.trim().toLowerCase() === 'accept'), 'vary');
  if (accept === md && !excluded) {
    const prefix = absent ? 'Status: 404 Not Found' : 'Canonical URL: ' + canonicalOrigin + path;
    check(body.split(/\r?\n/, 1)[0] === prefix, 'source');
    check(/^# .+/m.test(body) && (absent || body.length > 300), 'body');
    return;
  }
  const doc = domino.createDocument(body);
  const directives = [...doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].map(el => el.getAttribute('content'));
  const noindex = /\b(?:noindex|none)\b/i.test([...directives, headers.get('x-robots-tag')].join(' '));
  check(noindex === (excluded || absent), 'indexability');
  check(absent ? !doc.querySelector('link[rel="canonical"]') :
    canonicalFromHtml(body) === canonicalOrigin + (path === '/' ? '' : path), 'canonical');
  if (absent || excluded) return;
  check(doc.querySelector('main h1')?.textContent.trim() && doc.querySelector('main').textContent.length > 300, 'body');
  const links = [...doc.head.querySelectorAll('link[href]')].map(el =>
    [el.getAttribute('rel'), el.getAttribute('href'), el.getAttribute('type')]);
  for (const [, href, params] of (headers.get('link') || '').matchAll(/<([^>]+)>([^,]*)/g)) {
    const param = key => params.match(new RegExp(';\\s*' + key + '="?([^";\\s]+)', 'i'))?.[1];
    links.push([param('rel'), href, param('type')]);
  }
  const has = (rel, target) => links.some(([key, href]) => key === rel &&
    URL.parse(href, canonicalOrigin + path)?.href === canonicalOrigin + target);
  check(has('describedby', '/llms.txt'), 'llms-link');
  check(has('api-catalog', catalog), 'catalog-link');
  check(links.some(([rel, href, type]) => rel === 'alternate' && type === md &&
    URL.parse(href, canonicalOrigin + path)?.origin === canonicalOrigin), 'markdown-link');
}

export async function probe(origin = canonicalOrigin, { baseline = false, request = fetch } = {}) {
  const url = new URL(origin);
  if (url.href !== url.origin + '/' || (url.origin !== canonicalOrigin &&
      !(url.protocol === 'http:' && ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname))))
    throw new Error('Use the production origin or a loopback HTTP origin.');
  const source = request !== fetch ? 'mock' : url.origin === canonicalOrigin ? 'production-http' : 'local-http';
  const rows = [];
  async function read(path, accept) {
    const row = { path, accept, issues: [] };
    rows.push(row);
    try {
      const response = await request(new URL(path, url), { redirect: 'manual', signal: AbortSignal.timeout(15000),
        headers: { accept, 'user-agent': 'RoboSkin discovery verifier/1.0' } });
      row.status = response.status;
      row.type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() || '';
      const body = await response.text();
      row.decodedBytes = Buffer.byteLength(body);
      if (row.status !== (path === missing ? 404 : 200)) row.issues.push('status');
      if (row.type !== (path === '/comparison' ? html : accept)) row.issues.push('content-type');
      if (response.headers.get('cf-mitigated') === 'challenge' || /<title>\s*(?:Just a moment|Vercel Security Checkpoint)/i.test(body))
        row.issues.push('challenge');
      if (endpoints[path]) {
        if (!endpoints[path][1](body)) row.issues.push('payload');
      } else inspectPage(row, body, response.headers);
    } catch (error) {
      row.issues.push(error instanceof SyntaxError ? 'invalid-json' : error.cause?.code || error.name);
    }
  }
  for (const path of pages) {
    await read(path, html);
    if (!rows.at(-1).status) break;
    await read(path, md);
    await read(path, html);
  }
  if (rows.at(-1).status) {
    for (const [path, [type]] of Object.entries(endpoints)) await read(path, type);
    await read('/comparison', md);
    await read(missing, html);
    await read(missing, md);
  }
  const expected = pages.length * 3 + Object.keys(endpoints).length + 3;
  const complete = rows.length === expected && rows.every(row => row.status && row.decodedBytes !== undefined);
  return { at: new Date().toISOString(), origin: url.origin, source, baseline, complete, expected,
    failed: rows.filter(row => row.issues.length).length, rows };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const report = await probe(args.find(arg => arg !== '--baseline'), { baseline: args.includes('--baseline') });
  console.log(JSON.stringify(report, null, 2));
  if (!report.complete || (!report.baseline && report.failed)) process.exitCode = 1;
}
