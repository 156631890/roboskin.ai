import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const routeSource = await readFile(new URL('../src/app/llms-full.txt/route.ts', import.meta.url), 'utf8');
const generatorSource = await readFile(new URL('../src/lib/llms-full.ts', import.meta.url), 'utf8');
const llmsSource = await readFile(new URL('../public/llms.txt', import.meta.url), 'utf8');
const layoutSource = await readFile(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');

test('the aggregate uses page-local evidence anchors and omits editorial search fields', () => {
  const load = createTypeScriptLoader();
  const text = load('src/lib/llms-full.ts').buildLlmsFullText();
  assert.equal(text.match(/^- (?:Search intent|Keywords): .*$/m)?.[0], undefined);
  for (const target of [
    '/robot-vla-models#fr-vla-force-admission',
    '/robot-learning#dexoak-object-aware-retargeting',
    '/robot-world-models#world-model-touchworld',
    '/robot-teleoperation#section-umi-and-gello-collect-different-kinds-of-demonstrations',
    '/releases/robot-touch-2026/records.csv',
  ]) {
    assert.ok(text.includes(`](https://roboskin.ai${target})`), target);
  }
  const { tactileDatasetEntries } = load('src/lib/tactile-datasets.ts');
  const { getDatasetEvidence } = load('src/lib/dataset-evidence.mjs');
  const dataset = tactileDatasetEntries.find((entry) => entry.id === 'bench2dex');
  const evidence = getDatasetEvidence(dataset);
  const record = text.split('- Record ID: bench2dex\n')[1].split('\n### ')[0];
  for (const snippet of [
    'https://roboskin.ai/datasets#dataset-bench2dex',
    `Source reviewed: ${dataset.sourceReviewed}`, `Access checked: ${evidence.accessCheckedAt}`,
    evidence.publicFileScale, `License evidence: ${dataset.license}`, `Code license: ${dataset.codeLicense}`,
  ]) assert.ok(record.includes(snippet), snippet);
  assert.ok(text.includes('https://roboskin.ai/releases/datasets/v2026.11.08.json'));
});

test('article links resolve from their original URL and preserve source, image and code syntax', () => {
  // The loader keeps this fixture out of the actual editorial data.
  const load = createTypeScriptLoader();
  const { newsPosts } = load('src/lib/news-data.ts');
  const primary = 'https://example.org/paper';
  const table = { title: 'Study results', url: 'https://example.org/paper#table' };
  const example = '```md\n## Example\n[Example](/literal)\n```';
  newsPosts.splice(0, newsPosts.length, {
    ...newsPosts[0], id: 'link-fixture', sourceUrl: primary,
    sources: [table, { title: 'Paper', url: primary }, table],
    content: [
      '# Fixture', '## Results', '[Results](#results)', '[Sibling](./other)',
      '![Image](/photo.png "Photo")', '[Offsite](https://example.org/p%2Fa?x=1&y=2#chart)',
      '`[Literal](#example)`', example,
    ].join('\n\n'),
  });
  const section = load('src/lib/llms-full.ts').buildLlmsFullText().split('## Research News Briefs')[1];
  assert.equal(section.split(`](${primary})`).length - 1, 1);
  assert.equal(section.split(`](${table.url})`).length - 1, 1);
  for (const snippet of [
    '#### Results', '[Results](https://roboskin.ai/news/link-fixture#results)',
    '[Sibling](https://roboskin.ai/news/other)', '![Image](https://roboskin.ai/photo.png "Photo")',
    '[Offsite](https://example.org/p%2Fa?x=1&y=2#chart)', '`[Literal](#example)`', example,
  ]) assert.ok(section.includes(snippet), snippet);
});

test('llms-full route is statically generated as UTF-8 plain text', () => {
  assert.match(routeSource, /dynamic\s*=\s*['"]force-static['"]/);
  assert.match(routeSource, /buildLlmsFullText\(\)/);
  assert.match(routeSource, /text\/plain; charset=utf-8/);
});

test('llms-full generator uses the shared knowledge sources', () => {
  for (const source of [
    'seoTopicPages',
    'glossaryTerms',
    'roboticsDatasetEntries',
    'tactileDatasetEntries',
    'tactileBenchmarkEntries',
    'tactileSensorEntries',
    'robotAiModelEntries',
    'researchOrganizationEntries',
    'robotAiOrganizationRelations',
    'researchEntityRelations',
    'researchEntityRelationVocabulary',
    'researchProvenanceRelations',
    'researchSemanticRelations',
    'researchPaperSensorRelations',
    'researchSourceAffiliationRelations',
    'researchOrganizationPartOfRelations',
    'researchManufacturingRelations',
    'researchDatasetUsageRelations',
    'researchRobotEntries',
    'robotAiRobotRelations',
    'researchIndexEntries',
    'blogPosts',
    'newsPosts',
  ]) {
    assert.match(generatorSource, new RegExp(`\\b${source}\\b`));
  }
  assert.match(generatorSource, /Interpretation and Citation Rules/);
  assert.match(generatorSource, /Evidence boundary/);
  assert.match(generatorSource, /Primary source/);
  assert.match(generatorSource, /Robot AI model records/);
  assert.match(generatorSource, /## Robot AI Models/);
  assert.match(generatorSource, /## Verified Robot AI Research Organizations/);
  assert.match(generatorSource, /Verified model-organization relations/);
  assert.match(generatorSource, /Verified robot-platform records/);
  assert.match(generatorSource, /Verified model-robot relations/);
  assert.match(generatorSource, /## Verified Robot Platforms and Embodiments/);
  assert.match(generatorSource, /## Knowledge Graph v2 Relationship Vocabulary/);
  assert.match(generatorSource, /## Evidence-Backed Research Entity Relations/);
  assert.match(generatorSource, /Source-listed research affiliations/);
  assert.match(generatorSource, /Verified organization hierarchy relations/);
  assert.match(generatorSource, /Verified hardware manufacturer or provider relations/);
  assert.match(generatorSource, /Verified dataset sensor or robot relations/);
  assert.match(generatorSource, /Verified paper-sensor relations/);
  assert.match(generatorSource, /Research semantic relations/);
  assert.match(generatorSource, /introduces relations/);
  assert.match(generatorSource, /describesDataset relations/);
  assert.match(generatorSource, /usesDataset relations/);
  assert.match(generatorSource, /trainedOn relations/);
  assert.match(generatorSource, /evaluatedBy relations/);
  assert.match(generatorSource, /evaluatedOn requires explicit experiments/);
  assert.match(generatorSource, /trainedAcross requires explicit training-mixture evidence/);
  assert.match(generatorSource, /demonstratedOn records a source-backed demonstration/);
  assert.match(generatorSource, /relation\.evidenceUrls/);
  assert.match(generatorSource, /canonicalUrl\(`\/robots#robot-\$\{robot\.id\}`\)/);
  assert.match(generatorSource, /knowledge-graph\.json/);
});

test('curated llms file and homepage head expose machine-readable discovery', () => {
  assert.match(llmsSource, /https:\/\/roboskin\.ai\/llms-full\.txt/);
  assert.match(llmsSource, /https:\/\/roboskin\.ai\/research-index\.json/);
  assert.match(llmsSource, /https:\/\/roboskin\.ai\/knowledge-graph\.json/);
  assert.match(llmsSource, /203 source-reviewed knowledge entities/);
  assert.match(llmsSource, /29 papers, 1 documentation record, 30 datasets, 13 benchmarks, 17 sensors, 20 robot AI models, 69 verified organizations, and 24 normalized robot-platform records/);
  assert.match(llmsSource, /291 deduplicated primary and official source records/);
  assert.match(llmsSource, /50 model-organization relations/);
  assert.match(llmsSource, /44 model-robot relations/);
  assert.match(llmsSource, /110 research-provenance relations, and 35 semantic entity relations/);
  assert.match(llmsSource, /13 official-source-bounded sensor-or-robot manufacturer\/provider relations/);
  assert.match(llmsSource, /11 narrowly bounded model-to-dataset training relations/);
  assert.match(llmsSource, /datasets#dataset-egotouch/);
  assert.match(llmsSource, /benchmarks#benchmark-touchworld-real-robot/);
  assert.match(llmsSource, /research\/adept-visuo-tactile-dexterity-rl-2026/);
  assert.match(llmsSource, /research\/prism-contact-rich-industrial-skill-dataset-2026/);
  assert.match(llmsSource, /research\/missing-touch-spatial-tactile-feedback-teleoperation-2026/);
  assert.match(llmsSource, /research\/vision-based-tactile-intelligence-robotics-survey-2026/);
  assert.match(llmsSource, /research\/univtac-platform-encoder-benchmark-2026/);
  assert.match(llmsSource, /https:\/\/roboskin\.ai\/organizations/);
  assert.match(llmsSource, /https:\/\/roboskin\.ai\/robots/);
  assert.match(llmsSource, /863,040 EIT electrode configurations from 1,726,080 amplitude-and-phase channels/);
  assert.doesNotMatch(
    llmsSource,
    /single-material-soft-robotic-skin-2025\):[^\n]*\bpressure\b/i,
  );
  assert.match(layoutSource, /rel="describedby" type="text\/markdown" href="\/llms\.txt"/);
});
