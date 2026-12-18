import assert from 'node:assert/strict';
import test from 'node:test';
import { checkInstructionContracts, isCalendarDate, loadInstructionCorpus } from '../scripts/instruction-contracts.mjs';

function fixture() {
  const article = {
    id: 'fixture-study', title: 'Fixture study', excerpt: 'Fixture summary',
    content: 'Fixture evidence and its limits.', author: 'Fixture author', category: 'Fixture research',
    sourceTitle: 'Fixture paper', sourceUrl: 'https://example.org/paper',
    date: '2024-02-29', updated: '2024-03-01',
  };
  return {
    research: [article],
    news: [{ ...article, sources: [{ title: 'Fixture paper', url: article.sourceUrl }] }],
    models: [{
      id: 'fixture-model', name: 'Fixture model', releaseDate: '2024-02-29', sourceReviewed: '2024-03-01',
      evidenceLimitations: 'Fixture evidence only.', projectUrl: 'https://example.org/project', paperUrl: article.sourceUrl,
      researchUrl: '/research/fixture-study',
      primarySources: [
        { label: 'Fixture paper', url: article.sourceUrl, type: 'paper' },
        { label: 'Fixture project', url: 'https://example.org/project', type: 'project' },
      ],
    }],
    worldModels: [{
      id: 'fixture-world', name: 'Fixture world model', releaseDate: '2024-02-29', sourceReviewed: '2024-03-01',
      primarySources: [{ label: 'Fixture paper', url: article.sourceUrl, type: 'paper' }],
      limitations: 'Fixture evidence only.', internalEvidencePath: '/news/fixture-study',
      artifacts: { paper: 'Fixture paper.', code: 'Not verified.', weights: 'Not released.', data: 'Not verified.', license: 'Not verified.' },
    }],
    tactileVla: [{
      modelId: 'fixture-model', sourceReviewed: '2024-03-01', sourceUrls: [article.sourceUrl],
      touchPath: 'Fixture inference input.', actionPath: 'Fixture action output.', evaluationBoundary: 'Fixture setting.',
      metricDefinition: 'Fixture metric.', artifactBoundary: 'Not verified.', evidenceBoundary: 'Fixture evidence only.',
    }],
  };
}

test('all loaded News, Research and model records satisfy executable editorial contracts', async () => {
  assert.deepEqual(checkInstructionContracts(await loadInstructionCorpus()), []);
});

test('valid dates include leap days and reject normalized impossible dates', () => {
  for (const date of ['2024-02-29', '2000-02-29', '2026-12-31']) assert.equal(isCalendarDate(date), true, date);
  for (const date of ['2026-02-29', '1900-02-29', '2026-04-31', '2026-13-01', '2026-00-01', '2026-1-01', '2026-01-01T00:00:00Z', null, 20260101]) {
    assert.equal(isCalendarDate(date), false, String(date));
  }
});

test('valid record sets permit cross-section slugs, unknown artifacts and old source-review dates', () => {
  const corpus = fixture();
  const before = structuredClone(corpus);
  assert.deepEqual(checkInstructionContracts(corpus), []);
  assert.deepEqual(corpus, before, 'validation must not rewrite evidence or dates');
  corpus.models[0].paperUrl = null;
  corpus.models[0].evidenceLimitations = 'No model-specific paper is verified.';
  assert.deepEqual(checkInstructionContracts(corpus), []);
});

const violations = [
  ['impossible article publication date', 'editorial.date', (c) => { c.news[0].date = '2026-02-30'; }],
  ['impossible world-model review date', 'editorial.date', (c) => { c.worldModels[0].sourceReviewed = '2024-02-31'; }],
  ['article modified before publication', 'editorial.chronology', (c) => { c.research[0].updated = '2024-02-28'; }],
  ['source published after page review', 'editorial.chronology', (c) => { c.news[0].sourceDate = '2024-03-02'; }],
  ['model reviewed before release', 'editorial.chronology', (c) => { c.models[0].sourceReviewed = '2024-02-28'; }],
  ['duplicate record identities', 'editorial.identity', (c) => { c.news.push(structuredClone(c.news[0])); }],
  ['duplicate integration records', 'editorial.identity', (c) => { c.tactileVla.push(structuredClone(c.tactileVla[0])); }],
  ['invalid public slug', 'editorial.identity', (c) => { c.research[0].id = '../not-a-slug'; }],
  ['HTTP citation', 'editorial.source-url', (c) => { c.news[0].sources[0].url = 'http://example.org/paper'; }],
  ['credential-bearing citation', 'editorial.source-url', (c) => { c.news[0].sourceUrl = 'https://name:password@example.org/paper'; }],
  ['relative source URL', 'editorial.source-url', (c) => { c.research[0].sourceUrl = '/paper'; }],
  ['empty evidence boundary', 'editorial.required', (c) => { c.models[0].evidenceLimitations = '   '; }],
  ['missing artifact licensing boundary', 'editorial.required', (c) => { delete c.worldModels[0].artifacts.license; }],
  ['omitted source collection', 'editorial.sources', (c) => { c.worldModels[0].primarySources = []; }],
  ['duplicate source references', 'editorial.sources', (c) => { c.tactileVla[0].sourceUrls.push(c.tactileVla[0].sourceUrls[0]); }],
  ['paper URL presented only as code', 'editorial.source-reference', (c) => { c.models[0].primarySources[0].type = 'code'; }],
  ['missing project source', 'editorial.source-reference', (c) => { c.models[0].primarySources.pop(); }],
  ['world model points at absent article', 'editorial.article-reference', (c) => { c.worldModels[0].internalEvidencePath = '/research/missing'; }],
  ['model points at absent article', 'editorial.article-reference', (c) => { c.models[0].researchUrl = '/news/missing'; }],
  ['integration points at absent model', 'editorial.model-reference', (c) => { c.tactileVla[0].modelId = 'missing-model'; }],
  ['integration borrows an unrelated source', 'editorial.source-reference', (c) => { c.tactileVla[0].sourceUrls = ['https://example.org/unrelated']; }],
  ['malformed collection', 'editorial.collection', (c) => { c.research = null; }],
  ['malformed record', 'editorial.record', (c) => { c.news = [null]; }],
];

for (const [label, rule, mutate] of violations) {
  test(`editorial contract rejects ${label}`, () => {
    const corpus = fixture();
    assert.deepEqual(checkInstructionContracts(corpus), [], 'control must be valid');
    mutate(corpus);
    assert.ok(checkInstructionContracts(corpus).some((diagnostic) => diagnostic.rule === rule), `expected ${rule}`);
  });
}
