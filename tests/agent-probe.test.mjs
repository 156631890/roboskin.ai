import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { probe } from '../scripts/check-agent-discovery.mjs';

const markdown = 'text/markdown';
function fixture(url, { headers: { accept }, redirect }) {
  assert.equal(redirect, 'manual');
  const excluded = url.pathname === '/comparison', absent = url.pathname.includes('__agent_discovery_missing__');
  const type = excluded ? 'text/html' : accept;
  const sample = 'Contact evidence. '.repeat(20);
  const html = '<head><meta name="robots" content="' + (excluded || absent ? 'noindex' : 'index') + '">' +
    (absent ? '' : '<link rel="canonical" href="' + url.href.replace(/\/$/, '') + '">') +
    '<link rel="describedby" href="/llms.txt">' +
    '<link rel="api-catalog" href="/.well-known/api-catalog"></head><main><h1>Title</h1>' + sample + '</main>';
  const data = {
    'text/html': html,
    'text/markdown': (absent ? 'Status: 404 Not Found' : 'Canonical URL: ' + url.href) + '\n# Title\n' + sample,
    'text/plain': url.pathname === '/robots.txt' ? 'User-agent: *\nSitemap: https://roboskin.ai/sitemap.xml' :
      '# RoboSkin.ai\n/knowledge-graph.json\n/datasets',
    'application/linkset+json': '{"linkset":[{"item":[{}]}]}',
    'application/json': '{"skills":[{}],"entries":[{}],"entities":[{}]}',
  };
  return new Response(data[type], { status: absent ? 404 : 200, headers: { 'content-type': type, vary: 'Accept-Encoding, Accept',
    link: '<' + url.href + '>; rel="alternate"; type="text/markdown"' } });
}

test('probes alternate representations, data endpoints and negative controls using anonymous requests', async () => {
  const report = await probe(undefined, { request: fixture });
  assert.equal(report.source, 'mock');
  assert.equal(report.complete, true);
  assert.equal(report.failed, 0);
  assert.deepEqual(report.rows.slice(0, 3).map(row => row.accept), ['text/html', markdown, 'text/html']);
});

test('baseline records a challenge, wrong representation and soft 404 without storing bodies', async () => {
  const report = await probe(undefined, { baseline: true, request(url, options) {
    if (url.pathname === '/' || url.pathname.includes('__agent_discovery_missing__'))
      return new Response('<title>Just a moment...</title>hidden content', { headers: { 'content-type': 'text/html' } });
    return fixture(url, options);
  } });
  assert.ok(report.rows[1].issues.includes('challenge'));
  assert.ok(report.rows[1].issues.includes('content-type'));
  assert.ok(report.rows.at(-1).issues.includes('status'));
  assert.ok(!JSON.stringify(report).includes('hidden content'));
});

test('DNS failure is inconclusive and a foreign origin is refused', async () => {
  await assert.rejects(probe('https://remote.example'), /loopback/);
  const report = await probe(undefined, { request() { throw new Error('network', { cause: { code: 'ENOTFOUND' } }); } });
  assert.equal(report.complete, false);
  assert.equal(report.rows.length, 1);
  assert.deepEqual(report.rows[0].issues, ['ENOTFOUND']);
});

const read = f => readFile(new URL('../' + f, import.meta.url), 'utf8');

test('the discovery catalog lists only public data and returns the same links for HEAD', async () => {
  const config = JSON.parse(await read('vercel.json'));
  const path = '/.well-known/api-catalog';
  const { linkset } = JSON.parse(await read('public' + path));
  assert.equal(linkset[0].anchor, 'https://roboskin.ai' + path);
  const routes = config.routes.filter(r => r.src && !r.has?.some(c => c.type === 'host') && new RegExp(r.src).test(path));
  assert.equal(routes.length, 1, 'Markdown negotiation must leave the well-known path alone');
  assert.match(routes[0].headers['Content-Type'], /^application\/linkset\+json/);
  assert.deepEqual(linkset[0].item.map(i => i.href), ['datasets', 'research-index', 'knowledge-graph', 'buying-checklists', 'model-evaluation', 'robotics-procurement'].map(k => 'https://roboskin.ai/' + k + '.json'));
  for (const { href, type } of linkset[0].item) {
    assert.equal(type, 'application/json');
    assert.ok(routes[0].headers.Link.includes('<' + href + '>; rel="item"'));
  }
});

test('public skill metadata and digest match the served file, and the shared policy preserves path limits', async () => {
  const index = JSON.parse(await read('public/.well-known/agent-skills/index.json'));
  assert.equal(index.skills.length, 1);
  const skill = index.skills[0];
  assert.equal(skill.url, '/.well-known/agent-skills/review-tactile-evidence/SKILL.md');
  assert.equal(skill.type, 'skill-md');
  const body = await read('public' + skill.url);
  assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(body).digest('hex'));
  assert.ok(body.startsWith('---\nname: ' + skill.name + '\ndescription: ' + skill.description + '\n---\n'));
  const policy = (await read('public/crawler-robots.txt')).replaceAll('\r\n', '\n').split('\n\n')[0];
  assert.match(policy, /^Content-Signal: search=yes, ai-input=yes$/m);
  assert.doesNotMatch(policy, /ai-train=/);
  for (const crawler of ['*', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) assert.ok(policy.includes('User-agent: ' + crawler));
  for (const path of ['/api/', '/private/', '/domain-sale.html']) assert.ok(policy.includes('Disallow: ' + path));
});
