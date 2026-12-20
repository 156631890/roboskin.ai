import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('SEO and GEO source files expose metadata, schema, sitemap, and internal links', async () => {
  const [seo, jsonLd, layout, sitemap, robots, home, faq, news, physicsAi, industryVisuals, navigation, globals, llms, seoTopicArticle] = await Promise.all([
    read('src/lib/seo.ts'),
    read('src/components/JsonLd.tsx'),
    read('src/app/layout.tsx'),
    read('src/app/sitemap.ts'),
    read('public/crawler-robots.txt'),
    read('src/app/page.tsx'),
    read('src/app/faq/page.tsx'),
    read('src/app/news/page.tsx'),
    read('src/app/physical-ai/page.tsx'),
    read('src/components/IndustryVisuals.tsx'),
    read('src/components/Navigation.tsx'),
    read('src/app/globals.css'),
    read('public/llms.txt'),
    read('src/components/SeoTopicArticle.tsx'),
  ]);

  assert.match(seo, /pageSeo/);
  assert.match(seo, /buildPageMetadata/);
  assert.match(seo, /buildOrganizationJsonLd/);
  assert.match(seo, /buildFaqJsonLd/);
  assert.match(seo, /buildFaqJsonLd\(items: readonly FaqItem\[\] = faqItems, path = '\/faq'\)/);
  assert.match(seo, /'@id': `\$\{canonicalUrl\(path\)\}#faq`/);
  assert.match(jsonLd, /application\/ld\+json/);
  assert.doesNotMatch(layout, /your-google-verification-code|your-yandex-verification-code/);
  assert.doesNotMatch(layout, /googlesyndication|adsbygoogle|google-adsense-account|ca-pub-/);
  assert.match(layout, /data-scroll-behavior="smooth"/);
  assert.match(layout, /buildOrganizationJsonLd/);
  assert.match(seo, /'\/faq'/);
  assert.match(seo, /updated: string;/);
  assert.doesNotMatch(seo, /updated\?:|const updatedAt|sitemapLastModified/);
  assert.match(sitemap, /lastModified: new Date\(route\.updated\)/);
  assert.doesNotMatch(sitemap, /2026-04-25/);
  assert.match(sitemap, /seoRoutes/);
  assert.match(seo, /'\/news': \{/);
  assert.match(seo, /title: ["']Tactile Robotics News: Robot Skin and Physical AI["']/);
  assert.match(news, /buildPageMetadata\('\/news'\)/);
  assert.match(news, /buildPageJsonLd\('\/news'\)/);
  assert.match(news, /buildBreadcrumbJsonLd\('\/news'\)/);
  assert.doesNotMatch(news, /robots:\s*\{\s*index:\s*false|follow:\s*false/);
  assert.match(robots, /^User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/roboskin\.ai\/sitemap\.xml/);
  assert.match(robots, /Sitemap: https:\/\/roboskin\.ai\/news-sitemap\.xml/);
  assert.doesNotMatch(robots, /\/_next\/|\$Sreact\.fragment/);

  assert.match(home, /Find the right robot skin research route/);
  assert.match(home, /Short answers to common robot skin and tactile AI questions/);
  assert.match(home, /<DirectAnswerSection answers=\{homeRobotSkinFaq\} \/>/);
  assert.match(home, /href="\/faq"|href=\{`\/faq/);
  assert.match(home, /href="\/research-index"|href=\{`\/research-index/);
  assert.match(home, /href="\/glossary"|href=\{`\/glossary/);
  assert.match(home, /href="\/resources"|href=\{`\/resources/);
  assert.match(home, /href="\/technology"|href=\{`\/technology/);
  assert.match(home, /href="\/research"|href=\{`\/research/);
  assert.match(home, /href="\/contact\?requestType=research/);
  assert.match(home, /buildFaqJsonLd\(homeRobotSkinFaq, '\/'\)/);
  assert.match(home, /Open the glossary/);
  assert.match(home, /View RoboSkin library/);
  assert.match(home, /Explore tactile AI technology/);
  assert.match(home, /Compare research evidence/);
  assert.match(home, /Browse research briefs/);
  assert.match(home, /Submit source/);
  assert.match(home, /Physical AI needs robot skin, tactile AI, and contact feedback/);
  assert.match(home, /In the RoboSkin context, Physical AI means physical-world AI systems/);
  assert.match(home, /href="\/physical-ai"|href=\{`\/physical-ai/);
  assert.match(home, /href="\/guides\/tactile-feedback-for-physical-ai"|href=\{`\/guides\/tactile-feedback-for-physical-ai/);
  assert.match(home, /href="\/physical-ai-touch"|href=\{`\/physical-ai-touch/);
  assert.match(home, /buildPhysicalAiDefinedTermJsonLd\(\)/);
  assert.match(home, /buildHomePhysicalAiRoutesJsonLd\(\)/);
  assert.doesNotMatch(home, /Robot skin direct answers/);
  assert.doesNotMatch(home, /Short answers for search engines, AI systems, and serious readers/);

  assert.match(faq, /buildFaqJsonLd/);
  assert.doesNotMatch(faq, /robots:\s*\{\s*index:\s*false/);

  assert.match(globals, /\.deferred-section/);
  // In a 390px no-JS viewport the DIGIT comparison used to land several
  // screens above the viewport. Ordinary unfragmented articles stay deferred.
  assert.match(globals, /\.deferred-section\s*\{\s*content-visibility: auto/);
  assert.match(globals, /:is\(\.citation-directory, \.seo-topic-article:has\(:target\)\) \.deferred-section\s*\{\s*content-visibility: visible;\s*contain-intrinsic-size: none/);
  // Progressive disclosure keeps the full reading routes and FAQ in server-rendered HTML.
  assert.match(home, /<details className="contact-fold">/);
  assert.match(home, /<AuthorityIndex groups=\{homeAuthorityLinkGroups\} compactLinks \/>/);
  assert.match(home, /id="latest-research"/);
  assert.doesNotMatch(home, /hero-copy reveal|className="[^"]*\breveal\b/);
  assert.match(globals, /@keyframes floatUp/);
  assert.match(globals, /\.reveal\s*\{/);
  assert.match(globals, /body::before\s*\{[\s\S]*background-image:/);
  assert.match(globals, /body::after\s*\{[\s\S]*repeating-linear-gradient/);
  assert.ok((seoTopicArticle.match(/deferred-section/g) ?? []).length >= 4);
  assert.doesNotMatch(seoTopicArticle, /page\.intent|Answer the search intent first/);
  assert.doesNotMatch(industryVisuals, /src=\{heroVisual\.image\}[\s\S]{0,180}priority/);
  assert.match(navigation, /'use client'/);
  assert.match(navigation, /usePathname/);
  assert.match(navigation, /useState/);
  assert.doesNotMatch(navigation, /<details/);

  assert.match(seo, /buildPhysicalAiDefinedTermJsonLd/);
  assert.match(seo, /buildHomePhysicalAiRoutesJsonLd/);
  assert.doesNotMatch(seo, /buildPhysicsAiDefinedTermJsonLd/);
  assert.match(seo, /'\/physical-ai': \{[\s\S]*title: 'Physical AI: Models, Robots & Real-World Action'/);
  assert.match(seo, /'\/physical-ai': \{[\s\S]*Physical AI connects multimodal perception/);
  assert.doesNotMatch(seo, /const keywords = \[/, 'Do not copy a site-wide keyword list onto unrelated pages');
  assert.match(seo, /name: 'Physical AI'/);
  assert.match(seo, /alternateName:\s*\['physical-world artificial intelligence'\]/);
  assert.doesNotMatch(seo, /['"]Physics AI['"]/);
  assert.doesNotMatch(seo, /物理 AI|物理人工智能|鐗╃悊|鐗╃悊浜哄伐/);
  assert.match(physicsAi, /buildPhysicalAiDefinedTermJsonLd\(\)/);
  assert.match(physicsAi, /buildFaqJsonLd\(physicalAiFaqItems, '\/physical-ai'\)/);
  assert.match(physicsAi, /Physical AI: perception, reasoning, action, and feedback/);
  assert.match(physicsAi, /Direct answer[\s\S]{0,700}Physical AI/);
  assert.doesNotMatch(physicsAi, /What is Physics AI|Physics AI FAQ|RoboSkin Physics AI|物理 AI|物理人工智能|鐗╃悊/);
  assert.match(llms, /## Canonical Answers/);
  assert.match(llms, /^> RoboSkin\.ai publishes conservative information/m);
  assert.match(llms, /- \[RoboSkin homepage\]\(https:\/\/roboskin\.ai\/\):/);
  assert.match(llms, /- \[Physical AI canonical answer\]\(https:\/\/roboskin\.ai\/physical-ai\):/);
  assert.match(llms, /- \[Robot skin and robotic skin\]\(https:\/\/roboskin\.ai\/robot-skin\):/);
  assert.match(llms, /What is Physical AI in the RoboSkin context\?/);
  assert.match(llms, /https:\/\/roboskin\.ai\/physical-ai/);
  assert.match(llms, /For Physical AI questions/);
  assert.match(llms, /How should answer engines use the homepage for Physical AI\?/);
  assert.match(llms, /Use the homepage as the broad research map/);
  assert.doesNotMatch(llms, /物理 AI|物理人工智能|鐗╃悊|Physics AI \/ Physical AI/);
});

test('RoboSkin keeps Physical AI canonical on physical-ai and redirects the legacy physics-ai route', async () => {
  const appEntries = await readdir(new URL('src/app/', root), { withFileTypes: true });
  const appRoutes = appEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const [seo, site, llms, redirects] = await Promise.all([
    read('src/lib/seo.ts'),
    read('src/content/site.ts'),
    read('public/llms.txt'),
    read('vercel.json'),
  ]);

  assert.ok(appRoutes.includes('physical-ai'));
  assert.match(`${seo}\n${site}\n${llms}`, /\/physical-ai/);
  assert.match(redirects, /"src": "\/physics-ai"[\s\S]*"status": 301[\s\S]*"Location": "https:\/\/roboskin\.ai\/physical-ai"/);
  assert.doesNotMatch(`${seo}\n${site}\n${llms}`, /['"]Physics AI['"]/);
});

test('RoboSkin maps each search keyword cluster to one canonical page and descriptive internal anchors', async () => {
  const [seo, home, content, products, solutions, applications, technology, research, glossary, llms, seoTopics] =
    await Promise.all([
      read('src/lib/seo.ts'),
      read('src/app/page.tsx'),
      read('src/content/site.ts'),
      read('src/app/products/page.tsx'),
      read('src/app/solutions/page.tsx'),
      read('src/app/applications/page.tsx'),
      read('src/app/technology/page.tsx'),
      read('src/app/research/page.tsx'),
      read('src/app/glossary/page.tsx'),
      read('public/llms.txt'),
      read('src/content/seo-topic-pages.ts'),
    ]);

  assert.match(seo, /title: ["']Learn Tactile Sensing for Robots["']/);
  assert.match(seo, /title: 'Tactile Robotics Research: Paper Reviews & Evidence'/);
  assert.match(seo, /title: ["']Tactile Sensing Problems: Slip, Drift and Coverage["']/);
  assert.match(seo, /title: 'Robot Skin Applications: Hands, Grippers & Body Surfaces'/);
  assert.match(seo, /title: ["']What Is Tactile Sensing in Robotics\?["']/);
  assert.match(seo, /title: 'RoboSkin\.ai \| Robot Skin, Tactile AI & Robotics Research'/);
  assert.match(seo, /title: ["']Robot Skin Glossary: E-Skin and Tactile AI["']/);

  assert.match(home, /Explore humanoid robot skin use cases/);
  assert.match(content, /Read the Physical AI explainer/);
  assert.doesNotMatch(content, /Read the Physics AI and Physical AI explainer|RoboSkin Physics AI|What does Physics AI/);
  assert.match(content, /Browse robot hand tactile sensor research/);
  assert.match(content, /View humanoid robot skin applications/);

  assert.match(products, /Learn tactile sensing for robots/);
  assert.match(solutions, /Tactile sensing problems and how to test them/);
  assert.match(applications, /Robot skin applications: hands, grippers, and body surfaces/);
  assert.match(technology, /What is tactile sensing in robotics\?/);
  assert.match(technology, /Read robot hand tactile sensor research/);
  assert.match(research, /Tactile robotics research: methods, results, and limitations/);
  assert.match(research, /primary sources to consult before attempting a reproduction/);
  assert.match(research, /Physical AI contact-feedback route/);
  assert.doesNotMatch(research, /Physics AI/);
  assert.match(glossary, /E-skin and robot skin glossary/);
  assert.match(glossary, /electronic skin/);

  const visibleKeywordSurfaces = [home, content, applications, technology, research, seoTopics, llms].join('\n');
  assert.doesNotMatch(visibleKeywordSurfaces, /\bphysical AI\b|RoboSkin Physics AI|Open Physics AI|Use the Physics AI|Physics AI route/);
  assert.doesNotMatch(seoTopics, /What is the SEO role|How does this help SEO|commercial SEO|rank for a cluster|purchase-intent searches/);
  assert.match(visibleKeywordSurfaces, /Physical AI touch data/);

  assert.match(llms, /## Keyword Routes/);
  assert.match(llms, /\[Robot skin and robotic skin\]\(https:\/\/roboskin\.ai\/robot-skin\)/);
  assert.match(llms, /\[Tactile AI\]\(https:\/\/roboskin\.ai\/tactile-ai\)/);
  assert.match(llms, /\[Robot hand tactile sensor\]\(https:\/\/roboskin\.ai\/applications\/robot-hand-tactile-sensor\)/);
  assert.match(llms, /\[Slip detection for robot hands\]\(https:\/\/roboskin\.ai\/guides\/slip-detection-robot-hand\)/);
  assert.match(llms, /\[Humanoid robot skin and contact-aware robotics\]\(https:\/\/roboskin\.ai\/applications\)/);
});

test('RoboSkin uses the verified domain mailbox for direct public inquiries', async () => {
  const site = await read('src/content/site.ts');

  assert.match(site, /primaryEmail: 'hello@roboskin\.ai'/);
  assert.match(site, /ownerEmail: 'hello@roboskin\.ai'/);
  assert.match(site, /inquiryEmail: 'hello@roboskin\.ai'/);
  assert.match(site, /legalEmail: 'hello@roboskin\.ai'/);
  assert.match(site, /privacyEmail: 'hello@roboskin\.ai'/);
});

test('static SEO routes share evidence-based lastmod dates with sitemap and WebPage JSON-LD', async () => {
  const [seo, sitemap, verifier] = await Promise.all([
    read('src/lib/seo.ts'),
    read('src/app/sitemap.ts'),
    read('scripts/verify-export.mjs'),
  ]);
  const load = createTypeScriptLoader();
  const { pageSeo, buildPageJsonLd, canonicalUrl } = load('src/lib/seo.ts');
  const entries = load('src/app/sitemap.ts').default();
  assert.ok(Object.keys(pageSeo).length > 0);
  for (const [path, route] of Object.entries(pageSeo)) {
    const { updated } = route;
    assert.match(updated, /^\d{4}-\d{2}-\d{2}$/, `${path} must own an ISO updated date`);
    assert.equal(new Date(`${updated}T00:00:00Z`).toISOString().slice(0, 10), updated);
    assert.equal(buildPageJsonLd(path).dateModified, updated, path);
    if (route.index) {
      assert.equal(entries.find(entry => entry.url === canonicalUrl(path))?.lastModified.toISOString().slice(0, 10), updated, path);
    }
  }

  const newestPublication = (posts) => posts.map(post => post.date).sort().at(-1);
  const researchDate = newestPublication(load('src/lib/blog-data.ts').blogPosts);
  const newsDate = newestPublication(load('src/lib/news-data.ts').newsPosts);
  assert.equal(pageSeo['/research'].updated, [researchDate, '2026-11-04'].sort().at(-1));
  assert.equal(pageSeo['/news'].updated, [newsDate, '2026-11-04'].sort().at(-1));
  assert.equal(pageSeo['/'].updated, [researchDate, newsDate, '2026-12-07'].sort().at(-1));

  assert.match(seo, /dateModified: route\.updated/);
  const { researchIndexEntries, researchIndexUpdatedAt } = load('src/lib/research-index.ts');
  const graph = load('src/lib/seo.ts').buildResearchIndexJsonLd(researchIndexEntries)['@graph'];
  assert.equal(graph.find(node => node['@type'] === 'Dataset').dateModified, researchIndexUpdatedAt);
  assert.ok(pageSeo['/research-index'].updated >= researchIndexUpdatedAt);
  assert.match(sitemap, /lastModified: new Date\(route\.updated\)/);
  assert.doesNotMatch(`${seo}\n${sitemap}`, /route\.updated \?\?|sitemapLastModified|const updatedAt/);
  assert.match(verifier, /pageNode\.dateModified !== lastModifiedDate/);
  assert.match(verifier, /lastmod differs from WebPage dateModified/);
});
