import assert from 'node:assert/strict';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const { knowledgeGraph, validateKnowledgeGraph } = createTypeScriptLoader()('src/lib/knowledge-graph.ts');

test('graph validation is invariant under permutations of independent records', () => {
  const rotate = (list, amount) => [...list.slice(amount % list.length), ...list.slice(0, amount % list.length)];
  for (const amount of [0, 1, 2, 17, 61, 127]) {
    assert.deepEqual(validateKnowledgeGraph({
      ...knowledgeGraph,
      entities: rotate(knowledgeGraph.entities, amount),
      sources: rotate(knowledgeGraph.sources, amount * 3),
      edges: rotate(knowledgeGraph.edges, amount * 5).reverse(),
      relationVocabulary: rotate(knowledgeGraph.relationVocabulary, amount * 7),
    }), []);
  }
});

test('every vocabulary relation is rejected when its definition is duplicated', () => {
  for (const definition of knowledgeGraph.relationVocabulary) {
    const graph = { ...knowledgeGraph, relationVocabulary: [...knowledgeGraph.relationVocabulary, definition] };
    assert.ok(validateKnowledgeGraph(graph).some((error) => error.includes('exactly once')), definition.relation);
  }
});

test('review dates are actual Gregorian days, including the leap-day boundary', () => {
  for (const year of [2000, 2001, 2024, 2025, 2096, 2099]) {
    for (const [month, day] of [[2, 29], [2, 30], [4, 31], [12, 31], [13, 1]]) {
      const reviewedAt = `${year}-${String(month).padStart(2, '0')}-${day}`;
      const [first, ...rest] = knowledgeGraph.entities;
      const expected = month === 12 || (month === 2 && day === 29 && year % 4 === 0);
      const errors = validateKnowledgeGraph({ ...knowledgeGraph, entities: [{ ...first, reviewedAt }, ...rest] });
      assert.equal(errors.some((error) => error === `${first.id} has an invalid reviewedAt date.`), !expected, reviewedAt);
    }
  }
});
