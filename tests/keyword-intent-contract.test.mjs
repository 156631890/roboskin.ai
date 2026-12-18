import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkKeywordIntentContract, keywordAssignment, loadKeywordIntentContract, loadKeywordRouteIndex, normalizeKeywordQuery,
} from '../scripts/lib/keyword-intent-contract.mjs';

test('every registered query owns an existing indexable canonical with valid supporting routes', () => {
  assert.deepEqual(checkKeywordIntentContract(loadKeywordIntentContract(), loadKeywordRouteIndex()), []);
});

test('same-owner overlaps from the original tables remain explicit in migration provenance', () => {
  const registry = loadKeywordIntentContract();
  assert.equal(registry.migration.sourceRows, 55);
  assert.equal(registry.migration.queryOccurrences, 74);
  assert.equal(registry.migration.uniqueQueries, 66);
  assert.equal(registry.migration.mergedSameOwnerDuplicates.length, 8);
  for (const duplicate of registry.migration.mergedSameOwnerDuplicates) {
    const assignment = keywordAssignment(registry, duplicate.query);
    assert.ok(assignment);
    assert.ok(duplicate.sourceLines.every((line) => assignment.sourceLines.includes(line)));
  }
});

test('section-level intents retain one indexable parent owner', () => {
  const registry = loadKeywordIntentContract();
  const assignment = keywordAssignment(registry, 'tactile sensing minimally invasive surgery');
  assert.equal(assignment.ownerUrl, 'https://roboskin.ai/applications');
  assert.equal(assignment.ownerSection, 'surgical-robotics');
  assert.ok(assignment.supportingUrls.includes('https://roboskin.ai/guides/how-to-choose-a-tactile-sensor#special-cases'));
});

function fixture() {
  const origin = 'https://roboskin.ai';
  return {
    contract: { version: 1, origin, assignments: [
      { query: 'robot skin', ownerUrl: `${origin}/robot-skin`, supportingUrls: [`${origin}/tactile-ai`], groups: ['strategic'], tier: 1 },
    ] },
    routeIndex: {
      origin,
      routes: new Map([
        ['/robot-skin', { url: `${origin}/robot-skin`, index: true }],
        ['/tactile-ai', { url: `${origin}/tactile-ai`, index: true }],
        ['/private', { url: `${origin}/private`, index: false }],
      ]),
      sitemap: new Set([`${origin}/robot-skin`, `${origin}/tactile-ai`]),
    },
  };
}

test('query lookup normalizes case, Unicode width and whitespace', () => {
  const { contract } = fixture();
  assert.equal(normalizeKeywordQuery('  ＲＯＢＯＴ\t skin  '), 'robot skin');
  assert.equal(keywordAssignment(contract, ' ROBOT   skin ').ownerUrl, 'https://roboskin.ai/robot-skin');
});

const mutations = [
  ['missing owner route', 'keyword.missing-route', ({ contract }) => { contract.assignments[0].ownerUrl = 'https://roboskin.ai/absent'; }],
  ['noindex owner', 'keyword.noindex', ({ contract }) => { contract.assignments[0].ownerUrl = 'https://roboskin.ai/private'; }],
  ['cross-domain owner', 'keyword.url', ({ contract }) => { contract.assignments[0].ownerUrl = 'https://example.org/robot-skin'; }],
  ['www owner', 'keyword.url', ({ contract }) => { contract.assignments[0].ownerUrl = 'https://www.roboskin.ai/robot-skin'; }],
  ['HTTP owner', 'keyword.url', ({ contract }) => { contract.assignments[0].ownerUrl = 'http://roboskin.ai/robot-skin'; }],
  ['fragment masquerading as canonical owner', 'keyword.url', ({ contract }) => { contract.assignments[0].ownerUrl += '#section'; }],
  ['tracking parameters in canonical owner', 'keyword.url', ({ contract }) => { contract.assignments[0].ownerUrl += '?utm_source=fixture'; }],
  ['cross-domain supporting route', 'keyword.url', ({ contract }) => { contract.assignments[0].supportingUrls[0] = 'https://example.org/tactile-ai'; }],
  ['absent supporting route', 'keyword.missing-route', ({ contract }) => { contract.assignments[0].supportingUrls[0] = 'https://roboskin.ai/missing'; }],
  ['duplicated query', 'keyword.duplicate-query', ({ contract }) => { contract.assignments.push(structuredClone(contract.assignments[0])); }],
  ['contradictory owner for normalized query', 'keyword.conflicting-owner', ({ contract }) => {
    contract.assignments.push({ ...structuredClone(contract.assignments[0]), query: 'ROBOT   SKIN', ownerUrl: 'https://roboskin.ai/tactile-ai' });
  }],
  ['duplicate support', 'keyword.duplicate-support', ({ contract }) => { contract.assignments[0].supportingUrls.push(contract.assignments[0].supportingUrls[0]); }],
  ['route missing from actual sitemap', 'keyword.sitemap', ({ routeIndex }) => { routeIndex.sitemap.delete('https://roboskin.ai/robot-skin'); }],
  ['different generated canonical', 'keyword.canonical', ({ routeIndex }) => { routeIndex.routes.get('/robot-skin').url = 'https://roboskin.ai/renamed'; }],
];
for (const [name, rule, mutate] of mutations) {
  test(`keyword contract rejects ${name}`, () => {
    const sample = fixture();
    assert.deepEqual(checkKeywordIntentContract(sample.contract, sample.routeIndex), []);
    mutate(sample);
    assert.ok(checkKeywordIntentContract(sample.contract, sample.routeIndex).some((error) => error.rule === rule), rule);
  });
}
