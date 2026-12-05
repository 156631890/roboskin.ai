import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { keywordAssignment, loadKeywordIntentContract } from '../scripts/lib/keyword-intent-contract.mjs';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('RoboSkin expands authority, topic graph, keyword coverage, image discovery, and webmaster operations', async () => {
  const [
    seo,
    seoTopic,
    seoTopics,
    site,
    sitemap,
    footer,
    editorialPolicy,
    llms,
    indexingSubmissionLog,
    keywordQueryMatrix,
    searchConsoleMonitoring,
    vercelConfig,
    research,
    glossary,
    robotSkinVsTactileSensorRoute,
    tactileFeedbackPhysicalAiRoute,
  ] = await Promise.all([
    read('src/lib/seo.ts'),
    read('src/lib/seo-topic.ts'),
    read('src/content/seo-topic-pages.ts'),
    read('src/content/site.ts'),
    read('src/app/sitemap.ts'),
    read('src/components/Footer.tsx'),
    read('src/app/editorial-policy/page.tsx'),
    read('public/llms.txt'),
    read('docs/seo/indexing-submission-log.md'),
    loadKeywordIntentContract(),
    read('docs/seo/search-console-monitoring.md'),
    read('vercel.json'),
    read('src/app/research/page.tsx'),
    read('src/app/glossary/page.tsx'),
    read('src/app/guides/robot-skin-vs-tactile-sensor/page.tsx'),
    read('src/app/guides/tactile-feedback-for-physical-ai/page.tsx'),
  ]);

  const appEntries = await readdir(new URL('src/app/', root), { withFileTypes: true });
  const appRoutes = appEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);

  assert.ok(appRoutes.includes('editorial-policy'));
  assert.match(seo, /'\/editorial-policy': \{/);
  assert.match(seo, /title: 'RoboSkin Editorial Policy and Source Standards'/);
  assert.match(editorialPolicy, /buildPageMetadata\('\/editorial-policy'\)/);
  assert.match(editorialPolicy, /buildPageJsonLd\('\/editorial-policy'\)/);
  assert.match(editorialPolicy, /source boundaries/i);
  assert.match(editorialPolicy, /does not infer product availability/i);
  assert.match(site, /href: '\/editorial-policy', label: 'Editorial policy'/);
  assert.match(footer, /footerNavigation/);
  assert.match(llms, /\[Editorial policy and source standards\]\(https:\/\/roboskin\.ai\/editorial-policy\)/);

  assert.match(seoTopic, /const webPageNode = \{/);
  assert.match(seoTopic, /'@type': 'WebPage'/);
  assert.match(seoTopic, /const articleNode = page\.schemaType === 'TechArticle'/);
  assert.match(seoTopic, /mainEntityOfPage:\s*\{\s*'@id': `\$\{url\}#webpage`/);
  assert.match(seoTopic, /const editorialTeamId = `\$\{canonicalUrl\(site\.editorial\.path\)\}#editorial-team`/);
  assert.match(seoTopic, /author:\s*\{\s*'@id': editorialTeamId/);
  assert.match(seoTopic, /reviewedBy:\s*\{\s*'@id': editorialTeamId/);
  assert.match(seoTopic, /publisher:\s*\{\s*'@id': `\$\{site\.url\}\/#organization`/);
  assert.match(seoTopic, /mentions: page\.relatedLinks\.map/);
  assert.match(seoTopic, /const visual = pageVisuals\[page\.visualKey\]/);
  assert.match(seoTopic, /'@type': 'ImageObject'/);
  assert.match(seoTopic, /contentUrl: canonicalUrl\(visual\.image\)/);
  assert.match(seoTopic, /caption: visual\.caption/);
  assert.match(seoTopic, /const definedTermNode = page\.schemaType === 'DefinedTerm'/);
  assert.match(seoTopic, /mainEntity:\s*\{\s*'@id': `\$\{url\}#defined-term`/);
  assert.match(seoTopic, /'@id': `\$\{url\}#breadcrumb`/);
  assert.match(seoTopic, /'@graph': \[webPageNode, breadcrumbNode, faqNode, \.\.\.entityNodes, buildEditorialTeamJsonLd\(\)\]/);

  assert.match(seoTopics, /path: '\/guides\/robot-skin-vs-tactile-sensor'/);
  assert.match(seoTopics, /robot skin vs tactile sensor/);
  assert.match(seoTopics, /path: '\/guides\/tactile-feedback-for-physical-ai'/);
  assert.match(seoTopics, /tactile feedback for Physical AI/);
  assert.match(seoTopics, /path: '\/guides\/tactile-feedback-for-physical-ai'[\s\S]*Physical AI tactile feedback evaluation metrics/);
  assert.match(seoTopics, /path: '\/robot-skin'[\s\S]*Robot skin sensor taxonomy/);
  assert.match(seoTopics, /path: '\/robot-skin'[\s\S]*href: '\/physical-ai'/);
  assert.match(seoTopics, /path: '\/robot-skin'[\s\S]*href: '\/guides\/robot-skin-vs-tactile-sensor'/);
  assert.match(seoTopics, /path: '\/tactile-ai'[\s\S]*href: '\/guides\/tactile-feedback-for-physical-ai'/);
  assert.match(seoTopics, /path: '\/physical-ai-touch'[\s\S]*Touch data pipeline for embodied AI/);
  assert.match(seoTopics, /path: '\/physical-ai-touch'[\s\S]*href: '\/guides\/tactile-feedback-for-physical-ai'/);
  assert.match(seoTopics, /latency, synchronization, drift, repeatability, and task outcome/);
  assert.match(seoTopics, /modality, coverage, geometry, durability, and data interface/);
  assert.match(seoTopics, /contact event, timestamp, body frame, calibrated value, and robot action/);
  assert.match(robotSkinVsTactileSensorRoute, /getSeoTopicPage\('\/guides\/robot-skin-vs-tactile-sensor'\)/);
  assert.match(tactileFeedbackPhysicalAiRoute, /getSeoTopicPage\('\/guides\/tactile-feedback-for-physical-ai'\)/);
  assert.match(research, /href: '\/physical-ai-touch'|href="\/physical-ai-touch"/);
  assert.match(glossary, /href: '\/physical-ai'|href="\/physical-ai"/);

  assert.match(sitemap, /pageVisuals/);
  assert.match(sitemap, /images:\s*\[canonicalUrl\(pageVisuals\[page\.visualKey\]\.image\)\]/);

  assert.match(indexingSubmissionLog, /Production deployment verification/);
  assert.match(indexingSubmissionLog, /Search Console property boundary/);
  assert.match(indexingSubmissionLog, /Google URL Inspection queue/);
  assert.match(indexingSubmissionLog, /Bing Webmaster Tools queue/);
  assert.match(indexingSubmissionLog, /IndexNow readiness/);
  assert.match(indexingSubmissionLog, /https:\/\/roboskin\.ai\/physical-ai/);
  assert.match(indexingSubmissionLog, /https:\/\/roboskin\.ai\/guides\/tactile-feedback-for-physical-ai/);
  assert.match(indexingSubmissionLog, /https:\/\/roboskin\.ai\/physical-ai-touch/);

  const expectedQueryOwners = {
    'physical ai robot skin': '/physical-ai',
    'physical ai tactile feedback': '/guides/tactile-feedback-for-physical-ai',
    'robot skin for physical ai': '/robot-skin',
    'tactile ai robot skin': '/tactile-ai',
    'robot touch data': '/physical-ai-touch',
    'humanoid robot skin tactile sensor': '/humanoid-robot-skin',
  };
  for (const [query, path] of Object.entries(expectedQueryOwners)) {
    assert.equal(keywordAssignment(keywordQueryMatrix, query)?.ownerUrl, `https://roboskin.ai${path}`, query);
  }

  assert.match(seo, /return `\$\{site\.url\}\$\{path === '\/' \? '\/' : path\}`/);
  const parsedVercelConfig = JSON.parse(vercelConfig);
  assert.ok(parsedVercelConfig.routes?.some((rule) =>
    rule.src === '^/(.*)$' &&
    rule.has?.some((condition) =>
      condition.type === 'host' && condition.value === 'www.roboskin.ai'
    ) &&
    rule.status === 308 &&
    rule.headers?.Location === 'https://roboskin.ai/$1'
  ));

  assert.match(searchConsoleMonitoring, /physical ai robot skin/i);
  assert.match(searchConsoleMonitoring, /physical ai tactile feedback/i);
  assert.match(searchConsoleMonitoring, /robot skin for physical ai/i);
  assert.match(searchConsoleMonitoring, /tactile ai robot skin/i);
  assert.match(searchConsoleMonitoring, /robot touch data/i);
  assert.match(searchConsoleMonitoring, /humanoid robot skin tactile sensor/i);
});

test('crawler artifacts, generated metadata and homepage JSON-LD expose canonical discovery routes', async () => {
  const load = createTypeScriptLoader();
  const seo = load('src/lib/seo.ts');
  const { seoTopicPages } = load('src/content/seo-topic-pages.ts');
  const { buildSeoTopicMetadata } = load('src/lib/seo-topic.ts');
  const sitemap = new Set(load('src/app/sitemap.ts').default().map((entry) => entry.url));
  const [crawlerRobots, vercel, llms] = await Promise.all([
    read('public/crawler-robots.txt'), read('vercel.json'), read('public/llms.txt'),
  ]);
  const sitemapDeclarations = crawlerRobots.split(/\r?\n/)
    .filter((line) => line.toLowerCase().startsWith('sitemap:'))
    .map((line) => line.slice(line.indexOf(':') + 1).trim());
  assert.deepEqual(new Set(sitemapDeclarations), new Set([
    'https://roboskin.ai/sitemap.xml', 'https://roboskin.ai/news-sitemap.xml',
  ]));
  const crawlerRoute = JSON.parse(vercel).routes.find((route) => route.src === '/robots\\.txt');
  assert.equal(crawlerRoute?.dest, '/crawler-robots.txt');
  assert.equal(crawlerRoute?.headers?.['Content-Type'], 'text/plain; charset=utf-8');

  const routeMap = seo.buildHomePhysicalAiRoutesJsonLd();
  assert.equal(routeMap['@type'], 'ItemList');
  assert.equal(routeMap['@id'], 'https://roboskin.ai/#physical-ai-route-map');
  const routeMapUrls = new Set(routeMap.itemListElement.map((entry) => entry.item.url));
  const llmsUrls = new Set([...llms.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)].map((match) => match[1]));
  for (const path of ['/physical-ai', '/robot-skin', '/tactile-ai', '/physical-ai-touch', '/guides/tactile-feedback-for-physical-ai']) {
    const url = seo.canonicalUrl(path);
    const topic = seoTopicPages.find((page) => page.path === path);
    const metadata = topic ? buildSeoTopicMetadata(topic) : seo.buildPageMetadata(path);
    assert.equal(url, `https://roboskin.ai${path}`);
    assert.equal(metadata.alternates.canonical, url);
    assert.equal(metadata.robots.index, true);
    assert.ok(sitemap.has(url), `${path} must be in the generated sitemap`);
    assert.ok(routeMapUrls.has(url), `${path} must be in homepage structured navigation`);
    assert.ok(llmsUrls.has(url), `${path} must have a link in the public discovery file`);
  }
  const definition = seo.buildPhysicalAiDefinedTermJsonLd();
  assert.equal(definition['@type'], 'DefinedTerm');
  assert.equal(definition['@id'], 'https://roboskin.ai/physical-ai#defined-term');
  assert.equal(definition.mainEntityOfPage['@id'], 'https://roboskin.ai/physical-ai#webpage');
});
