import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import * as growthBatches from '../src/lib/growth-batches.mjs';
import * as referralAttribution from '../src/lib/referral-attribution.mjs';
import * as analytics from '../src/lib/google-analytics.mjs';
import * as geoinflow from '../src/lib/geoinflow.mjs';

const source = readFileSync('src/components/AnalyticsTracker.tsx', 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function mountTracker(referrer) {
  const events = [];
  const refs = [];
  let refIndex = 0;
  let effects = [];
  let pathname = '/datasets';
  const exports = {};
  const listeners = { addEventListener() {}, removeEventListener() {} };
  const documentListeners = new Map();
  const window = { ...listeners, location: { href: 'https://roboskin.ai/datasets', origin: 'https://roboskin.ai' } };
  runInNewContext(compiled, {
    exports,
    document: { referrer, addEventListener: (name, handler) => documentListeners.set(name, handler), removeEventListener: name => documentListeners.delete(name) },
    window,
    URL,
    require(name) {
      if (name === '@vercel/analytics') return { track: (event, properties) => events.push({ event, ...properties }) };
      if (name === 'next/navigation') return { usePathname: () => pathname };
      if (name === '@/lib/growth-batches.mjs') return growthBatches;
      if (name === '@/lib/referral-attribution.mjs') return referralAttribution;
      if (name === '@/lib/google-analytics.mjs') return analytics;
      if (name === '@/lib/geoinflow.mjs') return geoinflow;
      if (name === 'react') return {
        useRef(value) { return refs[refIndex++] ??= { current: value }; },
        useEffect(effect) { effects.push(effect); },
      };
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return {
    events,
    clickLink(href, textContent = 'Download resource', resourceEntry) {
      documentListeners.get('click')?.({ target: { closest: () => ({ href, textContent, dataset: { resourceEntry }, hasAttribute: () => false }) } });
    },
    render(path) {
      window.location.href = new URL(path, 'https://roboskin.ai').href;
      pathname = new URL(window.location.href).pathname;
      refIndex = 0;
      effects = [];
      exports.default();
      // Replaying effects also exercises React Strict Mode's development replay.
      for (const effect of effects) {
        effect()?.();
        effect();
      }
    },
  };
}

test('a search referral is attributed only to the initial document landing', () => {
  const tracker = mountTracker('https://www.google.com/');
  tracker.render('/datasets');
  tracker.render('/research-index');
  tracker.render('/contact');
  assert.deepEqual(tracker.events, [{ event: 'Referral Landing', source: 'Google', path: '/datasets', batch: 'existing-site' }]);
});

test('direct visits remain unattributed through internal navigation', () => {
  const tracker = mountTracker('');
  tracker.render('/datasets');
  tracker.render('/research-index');
  assert.deepEqual(tracker.events, []);
});

test('Gemini is distinct from Google search and is recorded only on the document landing', () => {
  const tracker = mountTracker('https://gemini.google.com/app/private-conversation?token=secret');
  tracker.render('/datasets');
  tracker.render('/sensors');
  assert.deepEqual(tracker.events, [{ event: 'Referral Landing', source: 'Gemini', path: '/datasets', batch: 'existing-site' }]);
  for (const referrer of ['https://www.google.com/search?q=tactile', 'https://www.google.co.uk/', 'https://google.de/']) {
    assert.equal(referralAttribution.referralLandingSource('https://roboskin.ai/datasets', referrer), 'Google');
  }
  for (const referrer of ['https://gemini.google.com.attacker.example/', 'https://evilgemini.google.com/', 'https://gemini.google.com@attacker.example/', 'https://attacker.example/gemini.google.com', 'javascript:gemini.google.com']) {
    assert.notEqual(referralAttribution.referralLandingSource('https://roboskin.ai/datasets', referrer), 'Gemini', referrer);
  }
});

test('current and legacy ChatGPT referrers each produce one landing event', () => {
  for (const referrer of ['https://chatgpt.com/c/private', 'https://chat.openai.com/c/private']) {
    const tracker = mountTracker(referrer);
    tracker.render('/tactile-ai');
    tracker.render('/datasets');
    assert.deepEqual(tracker.events, [{ event: 'Referral Landing', source: 'ChatGPT', path: '/tactile-ai', batch: growthBatches.growthBatchForPath('/tactile-ai') }]);
  }
});

test('a single ChatGPT source tag recovers an empty referrer without leaking query values', () => {
  const tracker = mountTracker('');
  tracker.render('/tactile-ai?utm_source=chatgpt.com&utm_medium=private@example.com&utm_campaign=private&q=secret#private');
  tracker.render('/datasets');
  tracker.render('/tactile-ai?utm_source=chatgpt.com');
  assert.deepEqual(tracker.events, [{ event: 'Referral Landing', source: 'ChatGPT', path: '/tactile-ai', batch: growthBatches.growthBatchForPath('/tactile-ai') }]);
});

test('unknown and duplicate source tags stay unattributed', () => {
  for (const query of ['utm_source=chatgpt', 'utm_source=openai.com', 'utm_source=chatgpt.com.evil.example', 'utm_source=chatgpt.com&utm_source=chatgpt.com', 'utm_source=chatgpt.com&utm_source=private']) {
    const tracker = mountTracker('');
    tracker.render(`/datasets?${query}`);
    assert.deepEqual(tracker.events, []);
  }
});

test('hostname boundaries reject lookalikes, embedded paths and unrelated OpenAI visits', () => {
  for (const referrer of ['https://chatgpt.com.evil.example/', 'https://evilchatgpt.com/', 'https://unrelated.example/chatgpt.com', 'https://unrelated.example/?next=https://chatgpt.com', 'https://chatgpt.com@unrelated.example/', 'https://openai.com/', 'https://google.com.evil.example/', 'javascript:chatgpt.com', 'not a URL']) {
    const tracker = mountTracker(referrer);
    tracker.render('/datasets');
    assert.deepEqual(tracker.events, [], referrer);
  }
});

test('source tags do not override a document referrer or create referrals during internal navigation', () => {
  const google = mountTracker('https://www.google.com/');
  google.render('/datasets?utm_source=chatgpt.com');
  assert.equal(google.events[0].source, 'Google');
  for (const referrer of ['https://roboskin.ai/tactile-ai', 'https://unrelated.example/']) {
    const tracker = mountTracker(referrer);
    tracker.render('/datasets?utm_source=chatgpt.com');
    assert.deepEqual(tracker.events, []);
  }
  const direct = mountTracker('');
  direct.render('/datasets');
  direct.render('/tactile-ai?utm_source=chatgpt.com');
  assert.deepEqual(direct.events, []);
});

test('tutorial visits survive repeated effects and count a return navigation', () => {
  const tracker = mountTracker('');
  tracker.render('/guides/python-tactile-data-processing');
  tracker.render('/guides/python-tactile-data-processing');
  tracker.render('/datasets');
  tracker.render('/guides/python-tactile-data-processing');
  assert.equal(tracker.events.length, 2);
  assert.ok(tracker.events.every(event => event.event === 'Tutorial Visit' && event.batch === 'programming-2026-09-16'));
});

test('resource downloads retain tutorial tracking and add the same-origin sensor template', () => {
  const tracker = mountTracker('');
  tracker.render('/datasets');
  const paths = [
    '/tutorials/lerobot-validation/lerobot-numeric-validation.zip',
    '/tutorials/lerobot-loader/lerobot-official-loader.zip',
    '/resources/tactile-sensor-evaluation-template.csv',
  ];
  for (const path of paths) tracker.clickLink(`${path}?email=private@example.com#private`);
  assert.deepEqual(tracker.events.map(event => event.event), ['Tutorial Example Download', 'Tutorial Example Download', 'Sensor Evaluation Template Download']);
  assert.deepEqual(tracker.events.map(event => event.target), paths);
  assert.ok(tracker.events.every(event => event.from === '/datasets'));
  assert.ok(!JSON.stringify(tracker.events).includes('private'));
  tracker.clickLink('https://other.example/resources/tactile-sensor-evaluation-template.csv');
  assert.equal(tracker.events.filter(event => event.event === 'Sensor Evaluation Template Download').length, 1);
  assert.equal(tracker.events.at(-1).event, 'Source Open');
});

test('tutorial packages, report views and guide entries match GA4 resource identities without URL or label data', () => {
  const tracker = mountTracker('');
  const cases = [
    ['/guides/lerobot-dataset-format', 'lerobot-start', [
      ['#run', 'lerobot-run', 'Guide Entry Open'],
      ['#local-check', 'lerobot-local-check', 'Guide Entry Open'],
      ['#public-episode', 'lerobot-public-episode', 'Guide Entry Open'],
      ['#download', 'lerobot-download-section', 'Guide Entry Open'],
      ['/tutorials/lerobot-public-sample/lerobot-public-sample.zip', 'lerobot-public-sample', 'Tutorial Example Download'],
      ['/tutorials/lerobot-validation/lerobot-numeric-validation.zip', 'lerobot-numeric-validation', 'Tutorial Example Download'],
      ['/tutorials/lerobot-loader/lerobot-official-loader.zip', 'lerobot-official-loader', 'Tutorial Example Download'],
      ['/tutorials/lerobot-validation/outputs/valid-report.json', 'lerobot-valid-report', 'Tutorial Resource Open'],
      ['/tutorials/lerobot-validation/outputs/invalid-report.json', 'lerobot-invalid-report', 'Tutorial Resource Open'],
      ['/tutorials/lerobot-public-sample/reference-verification.json', 'lerobot-public-verification', 'Tutorial Resource Open'],
      ['/tutorials/lerobot-validation/README.md', 'lerobot-validation-readme', 'Tutorial Resource Open'],
      ['/tutorials/lerobot-validation/check_dataset.py', 'lerobot-validator-code', 'Tutorial File Download'],
    ]],
    ['/robot-vla-models', 'vla-start', [['#first-vla-project', 'first-vla-project', 'Guide Entry Open']]],
    ['/sensors', 'sensor-checklist', [
      ['/reports/tactile-ai-robot-skin-landscape-2026#evaluation-checklist', 'research-sample', 'Sample Report Open'],
      ['/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf#page=7', 'evaluation-checklist-pdf', 'Sample Report Open'],
      ['/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf', 'research-sample-pdf', 'Sample Report Download'],
    ]],
  ];
  for (const [from, entry, links] of cases) {
    const location = 'https://roboskin.ai' + from + '?private=discard';
    tracker.render(from + '?private=discard');
    for (const [href, id, name] of links) {
      const url = new URL(href, location);
      url.search = '?q=discard';
      if (url.pathname.startsWith('/tutorials/')) assert.ok(existsSync('public' + url.pathname), url.pathname);
      const before = tracker.events.length;
      tracker.clickLink(url.href, 'discard', entry);
      assert.equal(tracker.events.length, before + 1, href);
      const event = tracker.events.at(-1);
      assert.equal(event.event, name);
      assert.equal(event.resource_id, id);
      assert.equal(event.resource_entry, entry);
      const ga = analytics.analyticsResourceEvent(location, url.href, entry);
      assert.equal(ga.name, name.endsWith('Download') ? 'resource_download' : 'resource_open');
      assert.deepEqual(ga.parameters, { from_path: from, target_path: url.pathname, resource_id: id, resource_entry: entry });
    }
  }
  assert.ok(!JSON.stringify(tracker.events).includes('discard'));
});

test('unlisted files, offsite paths and repeated fragments do not count as resource clicks', () => {
  const tracker = mountTracker('');
  tracker.render('/robot-vla-models#first-vla-project');
  for (const path of ['#first-vla-project', '#ordinary', '/tutorials/lerobot-public-sample/unlisted.zip', '/reports/unlisted.pdf']) {
    tracker.clickLink(path);
  }
  assert.deepEqual(tracker.events, []);
  tracker.clickLink('https://other.example/tutorials/lerobot-public-sample/lerobot-public-sample.zip');
  tracker.clickLink('https://other.example/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf');
  assert.deepEqual(tracker.events.map(e => e.event), ['Source Open', 'Source Open']);
  const href = '/tutorials/python-tactile/python-tactile-project.zip';
  tracker.clickLink(href, 'discard', 'discard');
  assert.equal(tracker.events.at(-1).resource_id, 'python-tactile-project');
  assert.ok(!JSON.stringify(tracker.events).includes('discard'));
  assert.equal(analytics.analyticsResourceEvent('https://roboskin.ai/sensors', href, 'discard').parameters.resource_entry, undefined);
});

test('reproducible checks and guide jumps keep stable IDs and discard query values', () => {
  const tracker = mountTracker('');
  tracker.render('/datasets');
  const links = [
    ['#clamp-file-check', 'clamp-file-check', 'Guide Entry Open'],
    ['/robot-vla-models#openvla-action-decoder', 'openvla-action-decoder', 'Guide Entry Open'],
    ['/resources/check-tool-use-files.py', 'tool-use-file-check', 'Robot Data Resource Download'],
    ['/resources/check-clamp-release.py', 'clamp-release-check', 'Robot Data Resource Download'],
    ['/tutorials/openvla/decode_spatial.py', 'openvla-decoder', 'Robot Data Resource Download'],
    ['/tutorials/openvla/trace.json', 'openvla-trace', 'Robot Data Resource Open'],
  ];
  for (const [href, id, event] of links) {
    const url = new URL(href, 'https://roboskin.ai/datasets');
    url.search = '?token=discard';
    tracker.clickLink(url.href, 'discard');
    assert.equal(tracker.events.at(-1).event, event);
    assert.equal(tracker.events.at(-1).resource_id, id);
    const ga = analytics.analyticsResourceEvent('https://roboskin.ai/datasets', url.href);
    assert.equal(ga.parameters.resource_id, id);
    assert.equal(ga.name, event.endsWith('Download') ? 'resource_download' : 'resource_open');
  }
  assert.equal(tracker.events.length, links.length);
  assert.ok(!JSON.stringify(tracker.events).includes('discard'));
});

test('sensor comparison resource events contain only fixed IDs and public paths', () => {
  const tracker = mountTracker('');
  const from = '/guides/gelsight-vs-digit';
  tracker.render(`${from}?participant=private@example.com`);
  const resources = [
    ['/resources/gelsight-digit-comparison-protocol.csv', 'gelsight-digit-protocol', 'download'],
    ['/resources/gelsight-digit-comparison-trials.csv', 'gelsight-digit-trials', 'download'],
    ['/resources/gelsight-digit-comparison-slip-events.csv', 'gelsight-digit-slip-events', 'download'],
    ['/resources/gelsight-digit-comparison-instructions.txt', 'gelsight-digit-instructions', 'open'],
  ];
  for (const [path, id, interaction] of resources) {
    tracker.clickLink(`${path}?trial=private&resource_id=private#private`, 'private filled-in trial data');
    assert.deepEqual(tracker.events.at(-1), {
      event: 'Sensor Evaluation Template Download', from, target: path,
      batch: growthBatches.growthBatchForPath(from), resource_id: id, interaction,
    });
  }
  assert.equal(tracker.events.length, resources.length);
  assert.ok(!JSON.stringify(tracker.events).includes('private'));
  tracker.clickLink('/resources/gelsight-digit-comparison-unlisted.csv');
  assert.equal(tracker.events.length, resources.length);
  for (const [path] of resources) tracker.clickLink(`https://other.example${path}`);
  assert.equal(tracker.events.filter(event => event.event === 'Sensor Evaluation Template Download').length, resources.length);
});

test('navigation sequences preserve exactly the initial document referral under effect replay', () => {
  const paths = ['/datasets', '/sensors', '/research-index'];
  const referrers = [
    ['', null], ['https://gemini.google.com/app', 'Gemini'],
    ['https://www.google.com/search', 'Google'], ['https://chatgpt.com/c/thread', 'ChatGPT'],
  ];
  for (const [referrer, source] of referrers) {
    for (const first of paths) for (const second of paths) for (const last of paths) {
      const tracker = mountTracker(referrer);
      tracker.render(first);
      tracker.render(second + '?utm_source=chatgpt.com');
      tracker.render(last + '#reading');
      const landings = tracker.events.filter(entry => entry.event === 'Referral Landing');
      assert.deepEqual(landings, source ? [{
        event: 'Referral Landing', source, path: first, batch: growthBatches.growthBatchForPath(first),
      }] : []);
    }
  }
});
