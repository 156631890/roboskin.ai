import assert from 'node:assert/strict';
import test from 'node:test';
import { analyticsResourceEvent, analyticsCampaign } from '../src/lib/google-analytics.mjs';
import { referralLandingSource } from '../src/lib/referral-attribution.mjs';
import { geoBeforeSend, geoEvent } from '../src/lib/geoinflow.mjs';
import { reportMembershipFailure } from '../src/lib/membership/diagnostics.mjs';

const origin = 'https://roboskin.ai';
const decorations = ['', '?sort=date', '#section-2', '?q=reading%20notes#section-2'];

// Cross the independently specified public link contract with navigation variants.
const resources = [
  ['/robot-vla-models', 'vla-models', 'open'],
  ['/robot-world-models', 'robot-world-models', 'open'],
  ['/robot-foundation-models', 'robot-foundation-models', 'open'],
  ['/robot-skin', 'robot-skin-guide', 'open'],
  ['/tactile-ai', 'tactile-ai-guide', 'open'],
  ['/benchmarks', 'benchmark-directory', 'open'],
  ['/resources/tactile-sensor-evaluation-template.csv', 'sensor-evaluation-template', 'download'],
  ['/tutorials/lerobot-validation/lerobot-numeric-validation.zip', 'lerobot-numeric-validation', 'download'],
  ['/guides/lerobot-dataset-format', 'lerobot-guide', 'open'],
  ['/tutorials/lerobot-loader/lerobot-official-loader.zip', 'lerobot-official-loader', 'download'],
  ['/tutorials/lerobot-public-sample/lerobot-public-sample.zip', 'lerobot-public-sample', 'download'],
];
const robotData = [
  ['robot-data-decision-kit.zip', 'robot-data-decision-kit', 'download'],
  ['selection-matrix.csv', 'robot-data-matrix', 'download'],
  ['selection-matrix.json', 'robot-data-matrix', 'open'],
  ['action-contract.csv', 'robot-action-contract', 'download'],
  ['decision-record.csv', 'robot-data-decision-record', 'download'],
  ['README.txt', 'robot-data-instructions', 'open'],
].map(([file, id, kind]) => ['/resources/robot-data/v2026.10.28/' + file, id, kind]);

test('recognized resources keep their identity across query and ordinary fragment changes', () => {
  for (const [path, id, kind] of [...resources, ...robotData]) {
    for (const fromSuffix of decorations) for (const toSuffix of decorations) {
      const target = path + toSuffix;
      const from = '/research-index';
      assert.deepEqual(analyticsResourceEvent(origin + from + fromSuffix, target), {
        name: 'resource_' + kind, parameters: { resource_id: id, from_path: from, target_path: path },
      });
      assert.equal(analyticsResourceEvent(origin + path + fromSuffix, target), null);
      assert.equal(analyticsResourceEvent(origin + from + fromSuffix, 'https://example.org' + target), null);
    }
  }
});

test('both providers agree on public robot-data identity and interaction type', () => {
  for (const [path, id, kind] of robotData) for (const suffix of decorations) {
    for (const candidate of ['open', 'download']) {
      const name = candidate === 'open' ? 'Robot Data Resource Open' : 'Robot Data Resource Download';
      const event = geoEvent(name, { target: path + suffix, resource_id: 'overridden', notes: 'unpublished' });
      const ga = analyticsResourceEvent(origin + '/datasets', path + suffix);
      assert.equal(ga.parameters.resource_id, id);
      assert.equal(ga.name, 'resource_' + kind);
      assert.deepEqual(event, candidate === kind ? { name, data: { target: path, resource_id: id } } : null);
    }
  }
});

test('the GEO transport keeps public paths and referrer origins across input variants', () => {
  for (const hostname of ['roboskin.ai', 'www.roboskin.ai', 'localhost']) {
    for (const path of ['/contact', '/datasets', '/api/send', '/membership/reports']) {
      for (const suffix of decorations) for (const host of ['google.com', 'chatgpt.com']) {
        const referrer = 'https://' + host;
        const payload = { hostname, url: path + suffix, referrer: referrer + '/reading' + suffix };
        const allowed = hostname !== 'localhost' && (path === '/contact' || path === '/datasets');
        const expected = allowed ? { hostname, url: path, referrer } : null;
        assert.deepEqual(geoBeforeSend('event', payload), expected);
      }
    }
  }
});

test('only a single ChatGPT tag can recover missing referral information on a public landing', () => {
  for (const referrer of ['', 'https://gemini.google.com/app', 'https://www.google.co.uk/search', 'https://example.org/']) {
    for (const sourceCount of [0, 1, 2, 3]) for (const landing of [origin, 'https://example.org']) {
      for (const noise of ['', '&utm_campaign=unknown&utm_medium=unknown', '&q=example%20text']) {
        const tags = Array(sourceCount).fill('utm_source=chatgpt.com').join('&');
        const url = landing + '/datasets?' + tags + noise;
        const recover = referrer === '' && sourceCount === 1 && landing === origin;
        const expected = referrer.includes('gemini') ? 'Gemini' : referrer.includes('google') ? 'Google' : recover ? 'ChatGPT' : null;
        assert.equal(referralLandingSource(url, referrer), expected);
        assert.deepEqual(analyticsCampaign(url, referrer), recover ? { campaign_source: 'chatgpt.com', campaign_medium: 'referral' } : {});
      }
    }
  }
});

test('nested provider failures report only bounded diagnostic fields', t => {
  const log = t.mock.method(console, 'error', () => {});
  for (const [code, category] of [['23505', 'database'], ['ECONNRESET', 'network']]) {
    for (const operation of ['webhook', 'preview', 'other']) for (let depth = 0; depth <= 6; depth++) {
      const leaf = { code, name: 'DatabaseError', message: 'provider detail' };
      let error = leaf;
      for (let index = 0; index < depth; index++) error = { cause: error, name: 'ProviderError', stack: 'private stack' };
      leaf.cause = error;
      reportMembershipFailure(operation, error);
      const safe = { operation: operation === 'other' ? 'unknown' : operation, category: 'unknown', errorType: 'Error' };
      if (depth < 4) Object.assign(safe, { category, code, errorType: 'DatabaseError' });
      assert.deepEqual(log.mock.calls.at(-1).arguments, ['Paid reports operation failed.', safe]);
    }
  }
});
