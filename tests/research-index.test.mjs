import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('the research index edition is normalized and source-backed', async () => {
  const index = await read('src/lib/research-index.ts');
  const ids = [
    'softvtbench-deformation-aware-visuo-tactile-dataset-2026',
    'feelworld-visuo-tactile-world-model-2026',
    'ht-bench-full-hand-tactile-representations-2026',
    'dream-tac-tactile-world-action-model-2026',
    'single-material-soft-robotic-skin-2025',
    'freetacman-robot-free-visuotactile-data-collection-2025',
    'sparsh-x-multisensory-touch-representations-2025',
    'genforce-transferable-force-sensing-2026',
    'mitas-multi-resolution-tactile-imitation-learning-2026',
    'ros2-kilted-tactile-pipeline-2026',
    'humanoid-visual-tactile-action-dataset-2025',
    'wet-slippage-bionic-fingertip-eskin-2026',
    'spiking-touch-encoding-large-area-eskin-2026',
    'origami-capacitive-robotic-eskin-2026',
    'slip-actuated-etextile-tactile-sensing-2025',
    'dexskin-high-coverage-conformable-robotic-skin-2025',
    'full-hand-tactile-sensing-2025',
    'temperature-pressure-bimodal-2025',
    'event-based-opto-tactile-2025',
    'large-area-flexible-tactile-arrays-2025',
  ];

  assert.equal(ids.length, 20);

  for (const id of ids) assert.match(index, new RegExp(`'${id}'`));
  for (const field of [
    'sensorPrinciple',
    'modalities',
    'formFactor',
    'dataOutput',
    'applications',
    'evidence',
    'limitations',
    'reviewedAt',
  ]) assert.match(index, new RegExp(`${field}:`));
  assert.match(index, /getBlogPostById/);
  assert.doesNotMatch(index, /content:/);
  assert.match(index, /Digit 360 multisensory tactile representation model/);
  assert.match(index, /Framework spanning GelSight, TacTip, and uSkin sensors/);
  assert.match(index, /10M RGB frames and 7\.8M tactile frames/);
  assert.match(index, /force-related 3D tactile latent/);
  assert.match(index, /LPIPS is not a direct force, slip, safety, or transfer metric/);
  assert.match(index, /id: 'event-based-opto-tactile-2025'[\s\S]*?year: 2026/);
  assert.match(index, /id: 'single-material-soft-robotic-skin-2025'[\s\S]*?publisher: 'Science Robotics'[\s\S]*?evidence: 'peer-reviewed'/);
  assert.match(index, /863,040 electrode configurations yielding 1,726,080 amplitude-and-phase information channels/);
  assert.match(index, /33 kHz maximum applies to one electrode configuration[\s\S]*?0\.02 Hz/);
  assert.match(index, /id: 'softvtbench-deformation-aware-visuo-tactile-dataset-2026'[\s\S]*?All data and evaluation are simulated[\s\S]*?DSR is a paper-defined metric rather than an industry standard/);
  assert.doesNotMatch(index, /Cross-sensor tactile learning model|Transferable camera-based force estimation|Vision-based tactile sensor/);
});

test('the research index is indexable, filterable, and visible before interaction', async () => {
  const [page, explorer, seo, site, sitemap, llms] = await Promise.all([
    read('src/app/research-index/page.tsx'),
    read('src/components/ResearchIndexExplorer.tsx'),
    read('src/lib/seo.ts'),
    read('src/content/site.ts'),
    read('src/app/sitemap.ts'),
    read('public/llms.txt'),
  ]);

  assert.match(page, /RoboSkin Tactile Research Index/);
  assert.match(page, /Methodology/);
  assert.match(page, /Limitations/);
  assert.match(page, /researchIndexEntries/);
  assert.match(explorer, /useState/);
  assert.match(explorer, /filteredEntries\.map/);
  assert.match(explorer, /'Applications'/);
  assert.match(explorer, /entry\.applications\.join\(', '\)/);
  assert.match(explorer, /colSpan=\{8\}/);
  assert.match(seo, /buildResearchIndexJsonLd/);
  assert.ok(page.includes('href="/research/state-of-robot-touch-2026"'));
  assert.ok(page.includes('href="/releases/robot-touch-2026/records.csv"'));
  assert.match(seo, /'\/research-index':/);
  assert.match(site, /href: '\/research-index'/);
  assert.match(sitemap, /seoRoutes/);
  assert.match(llms, /https:\/\/roboskin\.ai\/research-index/);
});

test('the archived dataset DOI identifies the 30-record edition across citation formats', async () => {
  const load = createTypeScriptLoader();
  const { researchIndexRelease: edition } = load('src/lib/research-index-release.ts');
  const { researchIndexEntries, researchIndexUpdatedAt } = load('src/lib/research-index.ts');
  const { buildResearchIndexJsonLd } = load('src/lib/seo.ts');
  const dataset = buildResearchIndexJsonLd(researchIndexEntries)['@graph'].find((node) => node['@type'] === 'Dataset');
  assert.equal(edition.version, 'v2026.08.22');
  assert.equal(researchIndexUpdatedAt, '2026-08-22');
  assert.equal(edition.recordCount, 30);
  assert.equal(researchIndexEntries.length, edition.recordCount);
  assert.match(edition.doi, /^10\.\d+\//);
  assert.equal(edition.doi, '10.5281/zenodo.22841939');
  assert.equal(edition.doiUrl, 'https://doi.org/' + edition.doi);
  assert.equal(dataset.version, edition.version);
  assert.equal(dataset.dateModified, researchIndexUpdatedAt);
  assert.equal(dataset.dateModified, JSON.parse(await read('public' + edition.jsonPath)).updated);
  assert.deepEqual(dataset.identifier, { '@type': 'PropertyValue', propertyID: 'doi', value: edition.doi });
  assert.deepEqual(dataset.sameAs, [edition.repositoryUrl, edition.releaseUrl, edition.doiUrl]);
  assert.equal(dataset.citation, edition.doiUrl);
  assert.match(edition.bibtex, /doi\s*=\s*\{10\.5281\/zenodo\.22841939\}/);
  for (const citation of [edition.citation, edition.bibtex]) {
    for (const value of [edition.version, edition.releaseUrl, edition.doiUrl]) assert.ok(citation.includes(value));
  }
  assert.ok((await read('public/llms.txt')).includes(edition.doiUrl));
});
