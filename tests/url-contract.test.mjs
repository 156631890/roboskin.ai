import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const newsRecord = (source, id) => {
  const marker = `    id: '${id}',`;
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, `Missing news record ${id}`);

  const remainder = source.slice(start + marker.length);
  const nextRecord = /\r?\n  \{\r?\n    id: '/.exec(remainder);
  const end = nextRecord ? start + marker.length + nextRecord.index : source.length;
  return source.slice(start, end);
};

const sourceSection = (source, startMarker, endMarker) => {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(start, -1, `Missing source marker ${startMarker}`);
  assert.notEqual(end, -1, `Missing source marker ${endMarker}`);
  return source.slice(start, end);
};

test('the audited production URL inventory is protected', async () => {
  const protectedUrls = JSON.parse(await read('config/protected-urls.json'));
  const redirects = JSON.parse(await read('config/protected-redirects.json'));

  assert.equal(protectedUrls.length, 249);
  for (const id of ["gpt-ada-robotics-demos", "gpt-ada-robotics-benchmarks", "gpt-ada-vs-vla-models"]) {
    assert.ok(protectedUrls.includes("https://roboskin.ai/news/" + id));
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/gpt-ada-physical-ai-robotics'));
  for (const path of ['/guides/humanoid-robot-price','/physical-ai-companies','/guides/world-model-vs-llm']) {
    assert.ok(protectedUrls.includes('https://roboskin.ai' + path));
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/robot-physics-models'));
  for (const path of ['/guides/tacex-vs-tacto', '/zh', '/zh/guides/tacex-vs-tacto']) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai${path}`));
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/impedancemimic-humanoid-force-vs-motion'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/tact-robot-hand-adaptive-grip-force'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/state-of-robot-touch-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/black-forest-labs-mimic-robotics-factory-evidence'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/niantic-spatial-vega-robot-localization'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/anthropic-robotics-security-physical-ai'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/when-touch-is-worth-adding-to-vision'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/about/name'));
  for (const slug of ['teleoperation-recording', 'dataset-acceptance', 'tactile-sensor-validation', 'manipulation-evaluation', 'tactile-model-validation']) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai/faq/${slug}`));
  }
  for (const slug of ['non-imaging-optical-tactile-sensor-selection', 'luxtac-robot-tactile-sensor-shear-calibration', 'tacinf-tactile-vla-grip-force-sim-to-real', 'tactilelab-shear-sensitive-simulation', 'vtam-visuo-tactile-world-action-model', 'touchscale-dataset-release-and-robot-learning']) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai/news/${slug}`));
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/noitom-itw-ego-plus-optional-touch-data-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/reflexarc-tactile-reflex-latency-humanoid-control-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/panotac-spatial-pressure-shear-feedback-limits-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/tactus-tactile-glove-data-collection'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/dexsuite-tactile-simulation-lerobot-data'));
  for (const path of ['/robot-grippers', '/electronic-skin', '/robot-tactile-sensors', '/humanoid-robot-companies', '/embodied-ai']) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai${path}`), `Missing protected directory ${path}`);
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/opentac-custom-tactile-skins-readout-limits-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/softmimicgen-synthetic-data-sim-to-real-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/tactile-in-context-learning-tactile-eta-vs-gpt-6-astra'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/sensors/loomia-smart-skin'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/optical-tactile-sensor-maintenance'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/optical-vs-capacitive-tactile-sensors'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/sensors/melexis-tactaxis'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/aspire-libero-pro-setup'));
  for (const path of ['/vla/models', '/vla/timeline', '/vla/concepts']) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai${path}`));
  }
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/how-to-choose-a-tactile-sensor'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/methodology'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/guides/gelsight-vs-digit'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/sensors/robotiq-tsf-85'));
  assert.equal(new Set(protectedUrls).size, protectedUrls.length);
  assert.ok(protectedUrls.every((url) => url.startsWith('https://roboskin.ai/')));
  assert.ok(protectedUrls.every((url) => !url.startsWith('https://www.roboskin.ai/')));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/service-robots-200000-units-logistics-tactile-ai'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/electronic-skin-research-robot-skin-systems-problem'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/eit-pneumatic-hybrid-robot-skin-force-map-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/twisted-yarn-textile-capacitive-robot-skin-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/reactive-humanoid-multi-contact-hand-bracing'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/continual-6dof-grasp-synthesis-memory'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/jfm-rigid-soft-finger-jacobian-flow'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/skelewam-sparse-skeleton-world-action-model'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/activewam-active-vision-world-action-model'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/radmcs-underwater-haptic-diver-guidance'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/humanoidtoolbench-tool-selection-mobile-execution'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/interevolve-reward-program-humanoid-manipulation'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/news/neura-neuron-ai-touch-memory-pla'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/eu-roboskin-project'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/softvtbench-deformation-aware-visuo-tactile-dataset-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/prism-contact-rich-industrial-skill-dataset-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/missing-touch-spatial-tactile-feedback-teleoperation-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/adept-visuo-tactile-dexterity-rl-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/research/vision-based-tactile-intelligence-robotics-survey-2026'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/robot-learning'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/ai-robotics'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/physical-ai'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/organizations'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/robots'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/papers'));
  assert.ok(protectedUrls.includes('https://roboskin.ai/papers/interaction-as-the-interface'));
  for (const path of [
    '/news/agile-wam-tactile-world-action-model-robot-control',
    '/news/touchsight-twintouch-bare-hand-tactile-prediction',
    '/news/zerotouch-tactile-supervision-visual-grasp-control',
    '/news/crisp-contact-simulation-geometry-solvers-release',
    '/news/spectrobot-high-bandwidth-single-point-tactile-sensing',
    '/news/tactile-jepa-topology-aware-electronic-skin-pretraining',
    '/news/touch2robot-tactile-feedback-human-demonstrations',
    '/news/when-touch-matters-cluttered-dexterous-grasping',
    '/news/glotouch-global-local-haptic-search',
    '/news/copre-proprioceptive-contact-detection',
    '/news/internw0-contact-aware-world-model-pipetting',
    '/news/berkeley-quad-hand-asymmetric-qdd-design',
    '/news/lima-asynchronous-diffusion-dexterous-manipulation',
    '/news/tactilestep-sole-pressure-humanoid-locomotion',
    '/news/anthropomimetic-forearm-carpal-stiffness',
    '/news/camp-cooperative-arm-hand-motion-planning',
    '/news/support-enhanced-granular-jamming-gripper',
    '/news/polyumi-visual-tactile-audio-demonstration-interface',
    '/news/propra-fingertip-sensor-pretraining',
    '/news/whole-hand-force-regulation-without-tactile-sensors',
    '/news/res-hil-human-guided-residual-rl-manipulation',
    '/news/da-grd-tactile-grasp-recovery',
    '/news/torque-observation-alignment-direct-drive-grasping',
    '/news/univlat-whole-body-tactile-vla-humanoid',
    '/news/uvta-human-tactile-demonstrations-dexterous-manipulation',
    '/news/tacgoosebumps-shear-encoding-tactile-sensor',
    '/news/dextag-tactile-guided-dexterous-retargeting',
    '/news/tarl-tactile-reward-learning-demonstrations',
    '/news/haco-haptic-active-compliance-dexterous-manipulation',
    '/news/single-element-tackiness-tactile-sensor',
    '/news/wrench-act-direct-wrench-control-manipulation',
    '/news/tacex-tactile-curiosity-robot-exploration',
    '/news/occludex-visuo-tactile-self-occlusion-dexterity',
    '/news/membrane-coupled-delta-array-micro-object-manipulation',
    '/news/funco-grasp-cross-embodiment-dexterous-grasping',
    '/news/tacdyn-wam-implicit-tactile-dynamics',
    '/news/touchtherm-tactile-thermal-digital-twins',
    '/news/ditto-x-reverse-dexterous-teleoperation',
    '/news/flashdexretarget-multi-motion-dexterous-data',
    '/news/outcome-sensitive-impact-aware-dexterous-catching',
    '/news/body-grounded-replanning-physical-manipulation',
    '/news/blind-grasp-reflex-proprioceptive-dexterous-hand',
    '/news/tactic-tactile-encoder-fusion-benchmark',
    '/news/vistacalign-human-robot-tactile-demonstrations',
    '/news/phase-tactile-retrieval-few-shot-insertion',
    '/robotics-programming',
    '/guides/python-tactile-data-processing',
    '/guides/lerobot-dataset-format',
    '/guides/tactile-sensor-calibration',
    '/sensors/digit',
    '/sensors/gelsight-mini',
    '/sensors/reskin',
    '/guides/tactile-sensor-benchmark-robot-manipulation',
    '/guides/tactile-datasets-robot-learning',
    '/guides/tactile-foundation-models',
    '/guides/visuo-tactile-world-models-robot-manipulation',
    '/datasets',
    '/benchmarks',
    '/sensors',
    '/tactile-manipulation',
    '/visuo-tactile',
    '/humanoid-robot-skin',
    '/humanoid-robots',
    '/robot-vla-models',
    '/robot-manipulation',
    '/robot-hands',
    '/robot-safety',
    '/robotics-datasets',
    '/robot-world-models',
    '/robot-teleoperation',
    '/physical-ai-touch',
    '/tactile-foundation-models',
    '/research-services',
    '/reports/tactile-ai-robot-skin-landscape-2026',
    '/research/feelworld-visuo-tactile-world-model-2026',
    '/research/tac4loco-plantar-tactile-humanoid-locomotion-2026',
    '/news/underwater-self-healing-electronic-skin-nus-2026',
    '/news/self-powered-textile-artificial-skin-three-channel-robot-control-2026',
    '/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026',
    '/news/color-changing-mechanochromic-tactile-sensor-2026',
    '/news/single-pixel-tactile-skin-compressive-sampling-2026',
    '/news/gemini-robotics-2-whole-body-vla-dexterity-2026',
    '/news/lerobot-v060-world-models-vla-evaluation-2026',
    '/news/nist-humanoid-baseline-performance-benchmark-2026',
    '/news/iso-10218-2025-industrial-robot-safety-scope',
    '/research/hitac-wam-hierarchical-tactile-world-action-model-2026',
    '/research/t-rex-tactile-reactive-dexterous-manipulation-2026',
    '/research/robotacdex-humanoid-visual-tactile-action-dataset-2026',
    '/research/tactidex-tactile-guided-dexterous-benchmark-2026',
  ]) {
    assert.ok(protectedUrls.includes(`https://roboskin.ai${path}`));
  }
  assert.deepEqual(redirects, {
    '/tactile-sensors': '/sensors',
    '/physics-ai': '/physical-ai',
    '/applications/humanoid-robot-skin': '/humanoid-robot-skin',
    '/guides/tactile-datasets-robot-learning': '/datasets',
    '/guides/tactile-foundation-models': '/tactile-foundation-models',
    '/guides/physical-ai-touch-data': '/physical-ai-touch',
  });
});

test('utility and excluded legacy pages stay out of the index contract', async () => {
  const [seo, protectedUrls, noindexUrls] = await Promise.all([
    read('src/lib/seo.ts'),
    read('config/protected-urls.json').then(JSON.parse),
    read('config/noindex-urls.json').then(JSON.parse),
  ]);

  for (const pathname of ['/case-studies', '/comparison', '/downloads', '/implementation', '/rss', '/world-models/tracker']) {
    assert.match(seo, new RegExp(`'${pathname}': \\{[\\s\\S]*?index: false`));
    assert.ok(!protectedUrls.includes(`https://roboskin.ai${pathname}`));
    assert.ok(noindexUrls.includes(`https://roboskin.ai${pathname}`));
  }
  assert.equal(noindexUrls.length, 6);
});

test('the two production-only news routes remain in local content and sitemap generation', async () => {
  const [newsData, sitemap] = await Promise.all([
    read('src/lib/news-data.ts'),
    read('src/app/sitemap.ts'),
  ]);

  for (const id of [
    'service-robots-200000-units-logistics-tactile-ai',
    'electronic-skin-research-robot-skin-systems-problem',
  ]) {
    assert.match(newsData, new RegExp(`id: '${id}'`));
  }

  assert.match(sitemap, /newsPosts\.map/);
  assert.match(sitemap, /`\/news\/\$\{post\.id\}`/);
});

test('the service-robot brief matches the audited IFR count and sample boundary', async () => {
  const newsData = await read('src/lib/news-data.ts');
  const serviceNews = newsRecord(newsData, 'service-robots-200000-units-logistics-tactile-ai');

  assert.match(
    serviceNews,
    /title: 'Service robot sales reached almost 200,000 units: logistics makes tactile AI practical'/,
  );
  assert.match(serviceNews, /excerpt:\s+'[^']*reached almost 200,000 units[^']*'/);
  assert.match(
    serviceNews,
    /content: `# Service robot sales reached almost 200,000 units: logistics makes tactile AI practical/,
  );
  assert.match(serviceNews, /professional service robot sales reached almost 200,000 units in 2024/);
  assert.doesNotMatch(serviceNews, /(?:passed|exceeded|more than) 200,000 units/);
  assert.match(serviceNews, /sample data from 294 suppliers/);
  assert.match(serviceNews, /not projected to the whole industry/);
  assert.match(serviceNews, /should not be compared directly across annual reports/);
});

test('the electronic-skin brief separates the joint study from its contextual source', async () => {
  const newsData = await read('src/lib/news-data.ts');
  const electronicSkinNews = newsRecord(
    newsData,
    'electronic-skin-research-robot-skin-systems-problem',
  );

  assert.match(electronicSkinNews, /joint Cambridge-UCL study/);
  assert.doesNotMatch(electronicSkinNews, /separately reported/);
  assert.doesNotMatch(electronicSkinNews, /These studies do not establish/);
  assert.match(
    electronicSkinNews,
    /separate 2026 Cambridge-only graphene\/liquid-metal 3D-force study included as contextual reading/,
  );
  assert.match(
    electronicSkinNews,
    /not evidence for the 2025 joint Cambridge-UCL hydrogel study/,
  );
  assert.match(
    electronicSkinNews,
    /\[Cambridge Engineering: 2026 graphene\/liquid-metal 3D-force study \(contextual reading\)\]\(https:\/\/elec\.eng\.cam\.ac\.uk\/news\/cambridge-research-breakthrough-gives-robots-a-human-like-sense-of-touch\/\)/,
  );
  assert.match(
    electronicSkinNews,
    /title: 'Cambridge Engineering: 2026 graphene\/liquid-metal 3D-force study \(contextual reading\)'/,
  );
});

test('NewsArticle JSON-LD uses the visible byline and a separate site publisher', async () => {
  const seo = await read('src/lib/seo.ts');
  const newsArticle = sourceSection(
    seo,
    'export function buildNewsArticleJsonLd',
    'export function buildGraphJsonLd',
  );

  assert.match(newsArticle, /author: buildEditorialTeamJsonLd\(post\.author\)/);
  assert.doesNotMatch(newsArticle, /author:\s*\{[^}]*name: site\.name/);
  assert.match(
    newsArticle,
    /publisher:\s*\{\s*'@id': `\$\{site\.url\}\/#organization`,\s*\}/,
  );
});

test('the production snapshot rejects non-apex loc entries instead of filtering them out', async () => {
  const urls = Array.from({ length: 103 }, (_, index) => `https://roboskin.ai/test-${index}`);
  urls.push('https://www.roboskin.ai/unexpected');
  const xml = `<urlset>${urls.map((url) => `<url><loc>${url}</loc></url>`).join('')}</urlset>`;
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    text: async () => xml,
  });

  try {
    await assert.rejects(
      import(new URL('../scripts/snapshot-production-urls.mjs?origin-contract-test', import.meta.url)),
      /Unexpected sitemap URL origin: https:\/\/www\.roboskin\.ai\/unexpected/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('the production snapshot preserves redirect sources instead of shrinking the URL contract', async () => {
  const snapshot = await read('scripts/snapshot-production-urls.mjs');

  assert.match(snapshot, /protected-redirects\.json/);
  assert.match(snapshot, /existingProtectedUrls/);
  assert.match(snapshot, /Object\.keys\(protectedRedirects\)/);
  assert.match(snapshot, /pathname !== '\/research-index'/);
  assert.match(snapshot, /missingContractUrls/);
  assert.match(snapshot, /Production snapshot would remove protected URLs/);
  assert.doesNotMatch(snapshot, /Expected (?:the audited )?\d+ (?:production sitemap|protected) URLs/);
  assert.doesNotMatch(snapshot, /protected-redirects\.json'[\s\S]*?flag: 'wx'/);
});

test('www root and deep paths have explicit permanent redirects', async () => {
  const vercel = JSON.parse(await read('vercel.json'));
  const redirects = vercel.routes;

  assert.ok(redirects.some((rule) =>
    rule.src === '^/$' &&
    rule.headers?.Location === 'https://roboskin.ai' &&
    rule.status === 308 &&
    rule.has?.some((condition) => condition.type === 'host' && condition.value === 'www.roboskin.ai')
  ));
  assert.ok(redirects.some((rule) =>
    rule.src === '^/(.*)$' &&
    rule.headers?.Location === 'https://roboskin.ai/$1' &&
    rule.status === 308
  ));
});

test('the export verifier checks protected URLs, canonicals, and generated outputs', async () => {
  const verifier = await read('scripts/verify-export.mjs');
  assert.match(verifier, /protected-urls\.json/);
  assert.match(verifier, /protected-redirects\.json/);
  assert.match(verifier, /canonicalFromHtml/);
  assert.match(verifier, /expectedCanonical/);
  assert.match(verifier, /research-index\.csv/);
  assert.match(verifier, /research-index\.json/);
  assert.match(verifier, /knowledge-graph\.json/);
  assert.match(verifier, /feed\.xml/);
  assert.match(verifier, /deployment\.json/);
  assert.match(verifier, /expectedSitemapUrls/);
  assert.match(verifier, /csvIds/);
  assert.match(verifier, /rssLinks/);
  assert.match(verifier, /JSON\.parse/);
});

test('production verification accepts an honest updated-only editorial date', async () => {
  const verifier = await read('scripts/verify-production.mjs');

  assert.match(verifier, /!html\.includes\('Published '\) && !html\.includes\('Updated '\)/);
  assert.doesNotMatch(verifier, /!html\.includes\('Published '\) \|\| !html\.includes\('Updated '\)/);
});

test('the publication identifies its own profile and describes other uses of RoboSkin', () => {
  const { buildOrganizationJsonLd, buildBreadcrumbJsonLd, pageSeo } = createTypeScriptLoader()('src/lib/seo.ts');
  const org = buildOrganizationJsonLd();
  assert.deepEqual(org.sameAs, ['https://github.com/roboskin-ai']);
  assert.equal(org.subjectOf, 'https://roboskin.ai/about/name');
  for (const term of ['QiTeng', 'BeBop RoboSkin', 'EU FP7 ROBOSKIN', '231500', '10.1007/s00502-026-01455-0']) {
    assert.ok(org.disambiguatingDescription.includes(term));
  }
  assert.equal(pageSeo['/about/name'].index, true);
  const crumbs = buildBreadcrumbJsonLd('/about/name').itemListElement;
  assert.deepEqual(crumbs.map(({ name, item }) => [name, item]), [
    ['Home', 'https://roboskin.ai/'], ['About', 'https://roboskin.ai/about'], ['Name', org.subjectOf],
  ]);
});
