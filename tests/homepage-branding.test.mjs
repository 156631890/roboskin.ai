import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const homePath = new URL('../src/app/page.tsx', import.meta.url);
const layoutPath = new URL('../src/app/layout.tsx', import.meta.url);
const sitePath = new URL('../src/content/site.ts', import.meta.url);
const visualsPath = new URL('../src/components/IndustryVisuals.tsx', import.meta.url);
const researchPath = new URL('../src/app/research/page.tsx', import.meta.url);
const glossaryPath = new URL('../src/app/glossary/page.tsx', import.meta.url);
const brandVisualAssets = [
  'public/generated/brand/roboskin-brand-board.webp',
  'public/generated/brand/roboskin-touch.webp',
  ...[480, 900, 1200].map((width) => `public/generated/brand/roboskin-touch-${width}.webp`),
  'public/generated/brand/roboskin-material-cyber-v3.webp',
];
const authorityVisualAssets = [
  'public/generated/authority/robot-skin-definition.webp',
  'public/generated/authority/tactile-ai-loop.webp',
  'public/generated/authority/state-of-tactile-ai-cover.webp',
  'public/generated/authority/humanoid-stack-map-cover.webp',
  'public/generated/authority/roboskin-index-cover.webp',
  'public/generated/authority/research-graphene-liquid-metal.webp',
  'public/generated/authority/research-soft-robotic-skin.webp',
  'public/generated/authority/research-ros2-tactile-pipeline.webp',
];

test('homepage copy reflects the research map positioning', async () => {
  const [home, layout, site, visuals] = await Promise.all([
    readFile(homePath, 'utf8'),
    readFile(layoutPath, 'utf8'),
    readFile(sitePath, 'utf8'),
    readFile(visualsPath, 'utf8'),
  ]);

  assert.match(home, /Robot skin and tactile AI for Physical AI and humanoid robots/);
  assert.match(home, /for Physical AI/);
  assert.match(home, /<span className="block sm:inline">and humanoid robots<\/span>/);
  assert.match(home, /source-backed robotics research across robot skin, tactile sensors, robot hands/);
  assert.doesNotMatch(home, /Physical AI \/ 物理 AI/);
  assert.doesNotMatch(home, /Read Physical AI \/ 物理 AI/);
  assert.match(home, /href="\/physical-ai"/);
  assert.match(home, /Robot skin turns contact into information/);
  assert.match(site, /What is robot skin\?/);
  assert.match(home, /Open the glossary/);
  assert.match(home, /Compare research evidence/);
  assert.match(home, /Submit source/);
  assert.match(home, /Submit research context/);
  assert.match(home, /Short answers to common robot skin and tactile AI questions/);
  assert.match(home, /From surface to intelligence/);
  assert.match(home, /AI-generated concept/);
  assert.match(home, /homeKnowledgeMap\.map/);
  assert.match(home, /Robotics research pulse/);
  assert.match(home, /Track humanoid robots, Physical AI, embodied AI, and robot manipulation/);
  assert.match(home, /homeRoboticsIntelligence\.map/);
  assert.match(home, /homeResearchWatch/);
  assert.match(home, /Newest robotics research briefs/);
  assert.match(home, /homeBrandAssets/);
  assert.match(home, /homeBrandAssets\.hero\.image/);
  assert.match(site, /authorityLinkGroups/);
  assert.match(site, /directAnswerBlocks/);
  assert.match(site, /What is Physical AI\?/);
  assert.match(site, /Read the Physical AI explainer/);
  assert.doesNotMatch(site, /What is RoboSkin Physics AI \/ 物理 AI/);
  assert.match(site, /researchResourceIndex/);
  assert.match(site, /homeBrandAssets/);
  assert.match(visuals, /AuthorityIndex/);
  assert.match(visuals, /DirectAnswerSection/);
  assert.match(visuals, /TactileStackMap/);
  assert.doesNotMatch(layout, /category:\s*['"]Tactile AI['"]/);
});

test('research and glossary pages extend the brand content system', async () => {
  const [research, glossary, visual] = await Promise.all([
    readFile(researchPath, 'utf8'),
    readFile(glossaryPath, 'utf8'),
    readFile(visualsPath, 'utf8'),
  ]);

  assert.match(research, /Read paper reviews across robot skin/);
  assert.match(research, /Browse paper reviews/);
  assert.match(research, /Research lane/);
  assert.match(research, /Submit source context/);
  assert.match(glossary, /terminology matrix/);
  assert.match(glossary, /Open term matrix/);
  assert.match(glossary, /Term route matrix/);
  assert.match(glossary, /Follow related route/);
  assert.match(visual, /signal-panel/);
});

test('homepage brand visual assets exist and are wired into the hero', async () => {
  const [home, site] = await Promise.all([
    readFile(homePath, 'utf8'),
    readFile(sitePath, 'utf8'),
  ]);

  await Promise.all(brandVisualAssets.map((assetPath) => access(new URL(assetPath, root))));

  for (const assetPath of brandVisualAssets) {
    assert.match(site + home, new RegExp(assetPath.replace('public', '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.match(site, /hero:\s*\{/);
  assert.match(site, /brandBoard:\s*\{/);
  assert.match(home, /Source-backed robotics research map/);
});

test('homepage authority visual assets are generated and wired into components', async () => {
  const [home, site, visuals] = await Promise.all([
    readFile(homePath, 'utf8'),
    readFile(sitePath, 'utf8'),
    readFile(visualsPath, 'utf8'),
  ]);

  await Promise.all(authorityVisualAssets.map((assetPath) => access(new URL(assetPath, root))));

  for (const assetPath of authorityVisualAssets) {
    assert.match(site + home + visuals, new RegExp(assetPath.replace('public', '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.match(site, /authorityHeroVisual/);
  assert.match(site, /imageAlt/);
  assert.match(visuals, /asset\.image/);
  assert.match(visuals, /entry\.image/);
  assert.match(visuals, /item\.image/);
  assert.match(visuals, /heroVisual/);
});
