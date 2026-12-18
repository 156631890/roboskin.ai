import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

test('a newly checked dataset route does not refresh its older scientific evidence', () => {
  const { buildKnowledgeGraph, validateKnowledgeGraph } = createTypeScriptLoader()('src/lib/knowledge-graph.ts');
  const graph = buildKnowledgeGraph();
  const entity = graph.entities.find((item) => item.id === 'dataset:prism-industrial-skill');
  const route = graph.sources.find((item) => item.url === 'https://modelscope.cn/datasets/Turboyuuuu/PRISM');
  const paper = graph.sources.find((item) => item.url === 'https://arxiv.org/abs/2608.17962');
  assert.equal(entity.reviewedAt, '2026-08-22');
  assert.equal(route.reviewedAt, '2026-11-04');
  const edgeTo = (source) => graph.edges.find((edge) => edge.from === entity.id && edge.to === source.id);
  assert.equal(edgeTo(route).reviewedAt, '2026-11-04');
  assert.equal(edgeTo(paper).reviewedAt, '2026-08-22');
  const roma = graph.entities.find(item => item.id === 'dataset:romi-2k');
  const romaRoute = graph.sources.find(item => item.url === 'https://huggingface.co/datasets/GeWu-Lab/ROMA');
  const romaPaper = graph.sources.find(item => item.url === 'https://arxiv.org/abs/2610.06955v2');
  assert.equal(roma.reviewedAt, '2026-10-12');
  assert.equal(romaPaper.reviewedAt, '2026-10-12');
  assert.equal(romaRoute.reviewedAt, '2026-12-12');
  const clampRoute = graph.sources.find(item => item.url === 'https://doi.org/10.7910/DVN/HNS2Z4');
  const clampPaper = graph.sources.find(item => item.url === 'https://arxiv.org/html/2505.21495v1');
  assert.equal(clampRoute.reviewedAt, '2026-12-19');
  assert.equal(clampPaper.reviewedAt, '2026-10-27');
  assert.equal(graph.updated, '2026-12-19');
  assert.deepEqual(validateKnowledgeGraph(graph), []);
});

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const relationSource = await read('src/lib/research-entity-relations.ts');
const graphSource = await read('src/lib/knowledge-graph.ts');
const llmsSource = await read('src/lib/llms-full.ts');
const contract = JSON.parse(await read('config/knowledge-graph-contract.json'));

const arrayBody = (source, exportName) => {
  const match = source.match(new RegExp(`export const ${exportName}[^=]*= \\[([\\s\\S]*?)\\n\\];`));
  assert.ok(match, `${exportName} must remain an explicit, reviewable inventory`);
  return match[1];
};

test('the reviewed semantic inventory adds bounded model-dataset training and Tac4Loco relations', () => {
  const paperSensorBody = arrayBody(relationSource, 'researchPaperSensorRelations');
  const semanticBody = arrayBody(relationSource, 'researchSemanticRelations');

  assert.equal((paperSensorBody.match(/\n\s*\{/g) ?? []).length, 5);
  assert.equal((semanticBody.match(/\n\s*\{/g) ?? []).length, 35);
  assert.equal(
    (paperSensorBody.match(/\n\s*\{/g) ?? []).length
      + (semanticBody.match(/\n\s*\{/g) ?? []).length,
    40,
  );

  assert.match(paperSensorBody, /fromId: 'genforce-transferable-force-sensing-2026'[\s\S]*?toId: 'tactip'/);
  assert.match(paperSensorBody, /fromId: 'genforce-transferable-force-sensing-2026'[\s\S]*?toId: 'uskin'/);
  assert.match(paperSensorBody, /fromId: 'missing-touch-spatial-tactile-feedback-teleoperation-2026'[\s\S]*?toId: 'gelsight-mini'/);
  assert.doesNotMatch(paperSensorBody, /digit-?360/);
  assert.match(paperSensorBody, /https:\/\/www\.nature\.com\/articles\/s41467-026-68753-1/g);

  assert.equal((semanticBody.match(/relation: 'introduces'/g) ?? []).length, 16);
  assert.equal((semanticBody.match(/relation: 'describesDataset'/g) ?? []).length, 4);
  assert.equal((semanticBody.match(/relation: 'evaluatedBy'/g) ?? []).length, 4);
  assert.equal((semanticBody.match(/relation: 'usesDataset'/g) ?? []).length, 0);
  assert.equal((semanticBody.match(/relation: 'trainedOn'/g) ?? []).length, 11);

  for (const pattern of [
    /relation: 'introduces'[\s\S]*?fromId: 'prism-contact-rich-industrial-skill-dataset-2026'[\s\S]*?toType: 'dataset'[\s\S]*?toId: 'prism-industrial-skill'/,
    /relation: 'introduces'[\s\S]*?fromId: 'softvtbench-deformation-aware-visuo-tactile-dataset-2026'[\s\S]*?toType: 'dataset'[\s\S]*?toId: 'softvtbench'/,
    /relation: 'introduces'[\s\S]*?fromId: 'softvtbench-deformation-aware-visuo-tactile-dataset-2026'[\s\S]*?toType: 'benchmark'[\s\S]*?toId: 'softvtbench'/,
    /relation: 'describesDataset'[\s\S]*?fromId: 'ht-bench-full-hand-tactile-representations-2026'[\s\S]*?toId: 'ht-bench'/,
    /relation: 'introduces'[\s\S]*?fromId: 'ht-bench-full-hand-tactile-representations-2026'[\s\S]*?toType: 'benchmark'[\s\S]*?toId: 'ht-bench'/,
    /relation: 'introduces'[\s\S]*?fromId: 'tactidex-tactile-guided-dexterous-benchmark-2026'[\s\S]*?toType: 'dataset'[\s\S]*?toId: 'tactidex'/,
    /relation: 'introduces'[\s\S]*?fromId: 'tactidex-tactile-guided-dexterous-benchmark-2026'[\s\S]*?toType: 'benchmark'[\s\S]*?toId: 'tactidex'/,
    /relation: 'introduces'[\s\S]*?fromId: 'freetacman-robot-free-visuotactile-data-collection-2025'[\s\S]*?toId: 'freetacman'[\s\S]*?https:\/\/arxiv\.org\/abs\/2506\.01941/,
    /relation: 'describesDataset'[\s\S]*?fromId: 'sparsh-x-multisensory-touch-representations-2025'[\s\S]*?toId: 'sparsh-x'/,
    /relation: 'introduces'[\s\S]*?fromId: 'humanoid-visual-tactile-action-dataset-2025'[\s\S]*?toId: 'humanoid-vta'/,
    /relation: 'introduces'[\s\S]*?fromId: 'robotacdex-humanoid-visual-tactile-action-dataset-2026'[\s\S]*?toId: 'robotacdex'[\s\S]*?does not promise current file access/,
    /relation: 'introduces'[\s\S]*?fromId: 'dream-tac-tactile-world-action-model-2026'[\s\S]*?toId: 'dream-tac'/,
    /relation: 'introduces'[\s\S]*?fromId: 't-rex-tactile-reactive-dexterous-manipulation-2026'[\s\S]*?toType: 'model'[\s\S]*?toId: 't-rex'/,
    /relation: 'introduces'[\s\S]*?fromId: 't-rex-tactile-reactive-dexterous-manipulation-2026'[\s\S]*?toType: 'dataset'[\s\S]*?toId: 't-rex'/,
    /relation: 'trainedOn'[\s\S]*?fromId: 't-rex'[\s\S]*?toId: 't-rex'[\s\S]*?approximately 50-hour subset/,
    /relation: 'introduces'[\s\S]*?fromId: 'univtac-platform-encoder-benchmark-2026'[\s\S]*?toType: 'model'[\s\S]*?toId: 'univtac-encoder'/,
    /relation: 'introduces'[\s\S]*?fromId: 'univtac-platform-encoder-benchmark-2026'[\s\S]*?toType: 'benchmark'[\s\S]*?toId: 'univtac-benchmark'/,
    /relation: 'describesDataset'[\s\S]*?fromId: 'univtac-platform-encoder-benchmark-2026'[\s\S]*?toId: 'univtac-encoder-pretraining-corpus'/,
    /relation: 'describesDataset'[\s\S]*?fromId: 'univtac-platform-encoder-benchmark-2026'[\s\S]*?toId: 'univtac-benchmark-dataset'/,
    /relation: 'trainedOn'[\s\S]*?fromId: 'univtac-encoder'[\s\S]*?toId: 'univtac-encoder-pretraining-corpus'/,
    /relation: 'evaluatedBy'[\s\S]*?fromId: 'univtac-encoder'[\s\S]*?toId: 'univtac-benchmark'/,
    /relation: 'evaluatedBy'[\s\S]*?fromId: 'vitar'[\s\S]*?toId: 'univtac-benchmark'[\s\S]*?seven-task subset/,
    /relation: 'evaluatedBy'[\s\S]*?fromId: 'sparsh'[\s\S]*?toId: 'tacbench'/,
    /relation: 'introduces'[\s\S]*?fromId: 'tac4loco-plantar-tactile-humanoid-locomotion-2026'[\s\S]*?toId: 'tac4loco'/,
    /relation: 'introduces'[\s\S]*?fromId: 'adept-visuo-tactile-dexterity-rl-2026'[\s\S]*?toId: 'adept'/,
    /relation: 'trainedOn'[\s\S]*?fromId: 'openvla-7b'[\s\S]*?toId: 'open-x-embodiment'/,
    /relation: 'trainedOn'[\s\S]*?fromId: 'openvla-7b'[\s\S]*?toId: 'droid'[\s\S]*?final third of training/,
    /relation: 'trainedOn'[\s\S]*?fromId: 'octo'[\s\S]*?toId: 'bridgedata-v2'[\s\S]*?combined Bridge bucket/,
    /relation: 'trainedOn'[\s\S]*?fromId: 'pi0'[\s\S]*?toId: 'open-x-embodiment'[\s\S]*?9\.1%/,
  ]) {
    assert.match(semanticBody, pattern);
  }

  assert.doesNotMatch(semanticBody, /relation: 'usesDataset'|toId: 'franka-emika-panda'|toId: 'gelsight-mini'/);
  assert.match(semanticBody, /original v1 stated that a large-scale dataset had not yet been released/);
});

test('relation vocabulary constrains every v2 endpoint pair', () => {
  assert.match(relationSource, /relation: 'introduces'[\s\S]*?fromTypes: \['paper'\][\s\S]*?toTypes: \['model', 'dataset', 'benchmark'\]/);
  assert.match(relationSource, /relation: 'describesDataset'[\s\S]*?fromTypes: \['paper'\][\s\S]*?toTypes: \['dataset'\]/);
  assert.match(relationSource, /relation: 'usesDataset'[\s\S]*?fromTypes: \['model'\][\s\S]*?toTypes: \['dataset'\]/);
  assert.match(relationSource, /relation: 'trainedOn'[\s\S]*?fromTypes: \['model'\][\s\S]*?toTypes: \['dataset'\]/);
  assert.match(relationSource, /relation: 'evaluatedBy'[\s\S]*?fromTypes: \['model'\][\s\S]*?toTypes: \['benchmark'\]/);
  assert.match(relationSource, /relation: 'usesSensor'[\s\S]*?fromTypes: \['paper', 'dataset'\][\s\S]*?toTypes: \['sensor'\]/);
  assert.match(relationSource, /relation: 'manufacturedBy'[\s\S]*?fromTypes: \['sensor', 'robot'\][\s\S]*?toTypes: \['organization'\]/);
  assert.match(relationSource, /type ManufacturedByRelation =[\s\S]*?fromType: 'sensor' \| 'robot'[\s\S]*?toType: 'organization'/);
  assert.match(relationSource, /type UsesDatasetRelation =[\s\S]*?fromType: 'model'[\s\S]*?toType: 'dataset'/);
  assert.match(relationSource, /Research-entity relation .* references a missing source entity/);
  assert.match(relationSource, /references a missing or unsupported target entity|references a missing model or (?:dataset|benchmark)/);
});

test('graph contract and GEO export expose relation counts and evidence boundaries', () => {
  assert.equal(contract.version, '2.1.0');
  assert.deepEqual(
    {
      knowledgeEntities: contract.counts.knowledgeEntities,
      organizations: contract.counts.organizations,
      sourceDocuments: contract.counts.sourceDocuments,
      edges: contract.counts.edges,
      supportedByEdges: contract.counts.supportedByEdges,
      researchRelationEdges: contract.counts.researchRelationEdges,
      researchProvenanceEdges: contract.counts.researchProvenanceEdges,
      researchSemanticEdges: contract.counts.researchSemanticEdges,
      sourceAffiliationEdges: contract.counts.sourceAffiliationEdges,
      manufacturedByEdges: contract.counts.manufacturedByEdges,
      paperSensorUsageEdges: contract.counts.paperSensorUsageEdges,
      introducesEdges: contract.counts.introducesEdges,
      describesDatasetEdges: contract.counts.describesDatasetEdges,
      usesDatasetEdges: contract.counts.usesDatasetEdges,
      trainedOnEdges: contract.counts.trainedOnEdges,
      evaluatedByEdges: contract.counts.evaluatedByEdges,
    },
    {
      knowledgeEntities: 203,
      organizations: 69,
      sourceDocuments: 291,
      edges: 622,
      supportedByEdges: 376,
      researchRelationEdges: 145,
      researchProvenanceEdges: 110,
      researchSemanticEdges: 35,
      sourceAffiliationEdges: 77,
      manufacturedByEdges: 13,
      paperSensorUsageEdges: 5,
      introducesEdges: 16,
      describesDatasetEdges: 4,
      usesDatasetEdges: 0,
      trainedOnEdges: 11,
      evaluatedByEdges: 4,
    },
  );

  assert.match(graphSource, /relationVocabulary: researchEntityRelationVocabulary\.map/);
  assert.match(graphSource, /evidenceSourceIds: relation\.evidenceUrls[\s\S]*?sourceId\(normalizeSourceUrl\(url\)\)/);
  assert.match(graphSource, /sourceLabels: \[\.\.\.relation\.sourceLabels\]/);
  assert.match(graphSource, /evidenceBoundary: relation\.evidenceBoundary/);
  assert.match(llmsSource, /## Knowledge Graph v2 Relationship Vocabulary/);
  assert.match(llmsSource, /## Evidence-Backed Research Entity Relations/);
  assert.match(llmsSource, /- Relationship evidence: \$\{relation\.evidenceUrls\.join/);
  assert.match(llmsSource, /- Source wording: \$\{list\(relation\.sourceLabels\)\}/);
  assert.match(llmsSource, /- Evidence boundary: \$\{compact\(relation\.evidenceBoundary\)\}/);
});
