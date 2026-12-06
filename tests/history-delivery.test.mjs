import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { collectionUpdated } from '../src/lib/collection-freshness.mjs';
import { validateResearchSchema } from '../scripts/lib/research-schema-policy.mjs';

const origin = 'https://roboskin.ai';
const readJson = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
const routes = readJson('vercel.json').routes;
const load = createTypeScriptLoader();

test('discovery surfaces agree on every registered canonical, index policy and article identity', () => {
  const seo = load('src/lib/seo.ts');
  const urls = load('src/app/sitemap.ts').default().map((entry) => entry.url);
  const indexed = new Set(urls);
  assert.equal(indexed.size, urls.length);
  for (const url of urls) assert.equal(new URL(url).origin, origin, url);
  for (const route of seo.seoRoutes) {
    const url = new URL(route.path, origin).href;
    const metadata = seo.buildPageMetadata(route.path);
    assert.equal(metadata.alternates.canonical, url, route.path);
    assert.equal(metadata.openGraph.url, url, route.path);
    assert.equal(metadata.robots.index, indexed.has(url), route.path);
  }
  for (const [section, posts, article, page, breadcrumb] of [
    ['news', load('src/lib/news-data.ts').newsPosts, seo.buildNewsArticleJsonLd, seo.buildNewsArticlePageJsonLd, seo.buildNewsArticleBreadcrumbJsonLd],
    ['research', load('src/lib/blog-data.ts').blogPosts, seo.buildArticleJsonLd, seo.buildResearchArticlePageJsonLd, seo.buildResearchArticleBreadcrumbJsonLd],
  ]) {
    for (const post of posts) {
      const url = new URL('/' + section + '/' + post.id, origin).href;
      const articleNode = article(post);
      const pageNode = page(post);
      const crumbs = breadcrumb(post);
      assert.ok(indexed.has(url), url);
      assert.equal(pageNode.url, url);
      assert.equal(articleNode.url, url);
      assert.equal(pageNode.mainEntity['@id'], articleNode['@id']);
      assert.equal(pageNode.breadcrumb['@id'], crumbs['@id']);
      assert.equal(crumbs.itemListElement.at(-1).item, url);
      assert.equal(articleNode.datePublished, post.date);
      assert.equal(articleNode.dateModified, post.updated);
    }
  }
});

test('configured permanent redirects preserve each published destination across apex and www', () => {
  const aliases = readJson('config/protected-redirects.json');
  const indexed = new Set(load('src/app/sitemap.ts').default().map((entry) => entry.url));
  const paths = new Set([...Object.keys(aliases), ...[...indexed].map((url) => new URL(url).pathname)]);
  const redirects = routes.filter((r) => [301, 308].includes(r.status) && r.headers?.Location);
  for (const path of paths) {
    for (const host of ['www.roboskin.ai', 'roboskin.ai']) {
      const rule = redirects.find((route) =>
        (route.has ?? []).every((condition) => condition.type === 'host' && condition.value === host) &&
        new RegExp('^(?:' + route.src + ')$').test(path)
      );
      const expected = aliases[path] ?? path;
      if (host === 'roboskin.ai' && expected === path) {
        assert.equal(rule, undefined, path);
      } else {
        assert.ok(rule, host + path);
        const target = path.replace(new RegExp('^(?:' + rule.src + ')$'), rule.headers.Location);
        assert.equal(new URL(target).href, new URL(expected, origin).href, host + path);
      }
    }
  }
});

test('an RSS response preserves original dates, XML text and newest-first updates at the 50-item boundary', async () => {
  const isolated = createTypeScriptLoader();
  const { GET } = isolated('src/app/feed.xml/route.ts');
  const { newsPosts } = isolated('src/lib/news-data.ts');
  const { blogPosts } = isolated('src/lib/blog-data.ts');
  const { tactileIclComparisonPage: guide } = isolated('src/content/tactile-icl-comparison.ts');
  const literal = 'A &amp; B <scope> "frame" and \'signal\'';
  const xmlEntities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const content = (element, tag) => {
    const value = element.match(new RegExp('<' + tag + '(?: [^>]*)?>([^<]*)</' + tag + '>'))?.[1];
    assert.equal(typeof value, 'string', tag);
    assert.doesNotMatch(value, /&(?!amp;|lt;|gt;|quot;|apos;)/);
    return value.replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => xmlEntities[entity]);
  };
  for (const count of [0, 1, 48, 49, 50, 51, 67]) {
    const expected = [];
    newsPosts.length = 0;
    blogPosts.length = 0;
    for (let i = 0; i < count; i++) {
      const section = i % 2 ? 'research' : 'news';
      const post = {
        id: 'record-' + i, title: literal + i, excerpt: literal + ' ' + i,
        date: '2026-01-01', updated: new Date(Date.UTC(2090, 0, i + 1)).toISOString().slice(0, 10),
      };
      (i % 2 ? blogPosts : newsPosts).push(post);
      expected.unshift({ ...post, path: '/' + section + '/' + post.id });
    }
    expected.push({ path: guide.path, title: guide.title, excerpt: guide.description, date: guide.published });
    const response = GET();
    assert.equal(response.headers.get('content-type'), 'application/rss+xml; charset=utf-8');
    const edgeHeader = routes.find((route) => route.src === '/feed\\.xml');
    assert.equal(edgeHeader.headers['Content-Type'], response.headers.get('content-type'));
    const xml = await response.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([_, item]) => item);
    assert.equal(items.length, Math.min(expected.length, 50));
    for (const [i, item] of items.entries()) {
      const row = expected[i];
      assert.equal(content(item, 'link'), new URL(row.path, origin).href);
      assert.equal(content(item, 'guid'), content(item, 'link'));
      assert.equal(content(item, 'pubDate'), new Date(row.date).toUTCString());
      assert.equal(content(item, 'title'), row.title);
      assert.equal(content(item, 'description'), row.excerpt);
    }
  }
});

test('deployment identity always selects the first nonblank value in provider precedence order', async (t) => {
  const { GET } = load('src/app/deployment.json/route.ts');
  const names = ['VERCEL_GIT_COMMIT_SHA', 'GITHUB_SHA', 'COMMIT_SHA'];
  const prior = names.map((name) => process.env[name]);
  t.after(() => names.forEach((name, i) => {
    if (prior[i] === undefined) delete process.env[name];
    else process.env[name] = prior[i];
  }));
  const choices = [undefined, '', ' \t', 'revision'];
  for (const vercel of choices) for (const github of choices) for (const fallback of choices) {
    const values = [vercel, github, fallback];
    for (const [i, value] of values.entries()) {
      if (value === undefined) delete process.env[names[i]];
      else process.env[names[i]] = value === 'revision' ? '  revision-' + i + '  ' : value;
    }
    const active = values.indexOf('revision');
    assert.deepEqual(await GET().json(), { commitSha: active === -1 ? 'local' : 'revision-' + active });
  }
});

test('reordering cards, changing review dates or duplicating a card preserves the collection publication maximum', () => {
  const published = ['2024-02-29', '2025-12-31', '2026-01-01'];
  for (const editorialDate of published) {
    for (const a of published) for (const b of published) {
      const expected = [a, b, editorialDate].sort().at(-1);
      for (const order of [[a, b], [b, a, b]]) {
        const entries = order.map((date) => ({ date, updated: '2099-12-31' }));
        assert.equal(collectionUpdated(editorialDate, entries), expected);
      }
    }
  }
});

test('research hardware policy rejects fabricated commercial claims irrespective of JSON-LD nesting', () => {
  for (const pathname of ['/robots', '/sensors/', '/sensors/gelsight-mini', '/organizations']) {
    for (const bad of [
      ...['Product', 'Offer', 'AggregateOffer', 'Review', 'AggregateRating'].map((type) => ({ '@type': ['Thing', type] })),
      ...['offers', 'review', 'aggregateRating', 'price', 'priceCurrency', 'ratingValue', 'reviewRating', 'manufacturer', 'category'].map((key) => ({ [key]: 'fixture' })),
    ]) {
      for (const graph of [bad, { '@graph': [bad] }, { '@graph': [{ subjectOf: [bad] }] }]) {
        assert.ok(validateResearchSchema([graph], pathname).length > 0, pathname + ' ' + JSON.stringify(graph));
      }
    }
    assert.deepEqual(validateResearchSchema([{ '@graph': [{ '@type': 'Thing', name: 'Fingertip test fixture' }] }], pathname), []);
  }
});
