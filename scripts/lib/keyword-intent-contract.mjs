import { readFileSync } from 'node:fs';
import { createTypeScriptLoader } from './load-typescript.mjs';

export function loadKeywordIntentContract() {
  return JSON.parse(readFileSync(new URL('../../config/keyword-intent-contract.json', import.meta.url), 'utf8'));
}

export function normalizeKeywordQuery(query) {
  return typeof query === 'string' ? query.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() : '';
}

export function keywordAssignment(contract, query) {
  const normalized = normalizeKeywordQuery(query);
  return contract.assignments.find((entry) => normalizeKeywordQuery(entry.query) === normalized);
}

export function loadKeywordRouteIndex() {
  const load = createTypeScriptLoader();
  const { site } = load('src/content/site.ts');
  const { canonicalUrl, seoRoutes } = load('src/lib/seo.ts');
  const { seoTopicPages } = load('src/content/seo-topic-pages.ts');
  const { blogPosts } = load('src/lib/blog-data.ts');
  const { newsPosts } = load('src/lib/news-data.ts');
  const routes = new Map();
  const add = (path, index, kind) => {
    if (routes.has(path)) throw new Error(`Conflicting route definitions for ${path}`);
    routes.set(path, { url: canonicalUrl(path), index, kind });
  };
  for (const route of seoRoutes) add(route.path, route.index, 'static');
  for (const page of seoTopicPages) add(page.path, true, 'topic');
  for (const post of blogPosts) add(`/research/${post.id}`, true, 'research');
  for (const post of newsPosts) add(`/news/${post.id}`, true, 'news');
  return {
    origin: site.url,
    routes,
    sitemap: new Set(load('src/app/sitemap.ts').default().map((entry) => entry.url)),
  };
}

export function checkKeywordIntentContract(contract, routeIndex) {
  const errors = [];
  const add = (rule, path, message) => errors.push({ rule, path, message });
  if (contract?.version !== 1) add('keyword.version', 'version', 'Unsupported registry version.');
  if (contract?.origin !== 'https://roboskin.ai' || contract.origin !== routeIndex.origin) {
    add('keyword.origin', 'origin', 'Registry and site must use the canonical HTTPS apex origin.');
  }
  if (!Array.isArray(contract?.assignments) || contract.assignments.length === 0) {
    add('keyword.assignments', 'assignments', 'Expected a non-empty assignment list.');
    return errors;
  }
  const checkUrl = (value, path, allowFragment) => {
    let url;
    try { url = new URL(value); } catch {
      add('keyword.url', path, 'Expected an absolute canonical URL.');
      return;
    }
    if (typeof value !== 'string' || value !== url.href || url.origin !== routeIndex.origin
      || url.protocol !== 'https:' || url.username || url.password || url.search || (!allowFragment && url.hash)) {
      add('keyword.url', path, 'Expected an exact HTTPS apex URL without credentials, query parameters or a canonical fragment.');
      return;
    }
    const route = routeIndex.routes.get(url.pathname);
    if (!route) {
      add('keyword.missing-route', path, 'Route is absent from the loaded page, topic, research and news records.');
      return;
    }
    if (route.url !== `${url.origin}${url.pathname}`) add('keyword.canonical', path, 'URL differs from the generated canonical.');
    if (!route.index) add('keyword.noindex', path, 'Keyword routes must be indexable.');
    if (!routeIndex.sitemap.has(route.url)) add('keyword.sitemap', path, 'Route is absent from the generated sitemap.');
  };
  const owners = new Map();
  for (const [index, entry] of contract.assignments.entries()) {
    const path = `assignments[${index}]`;
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
      add('keyword.record', path, 'Expected an assignment object.');
      continue;
    }
    const query = normalizeKeywordQuery(entry.query);
    if (!query || entry.query !== query) add('keyword.query', `${path}.query`, 'Store a non-empty normalized query.');
    if (owners.has(query)) {
      add(owners.get(query) === entry.ownerUrl ? 'keyword.duplicate-query' : 'keyword.conflicting-owner', `${path}.query`, 'Each normalized query must appear once with one owner.');
    }
    owners.set(query, entry.ownerUrl);
    checkUrl(entry.ownerUrl, `${path}.ownerUrl`, false);
    if (Object.hasOwn(entry, 'ownerSection') && (typeof entry.ownerSection !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.ownerSection))) {
      add('keyword.section', `${path}.ownerSection`, 'Store a section ID separately from the indexable owner URL.');
    }
    if (!Array.isArray(entry.supportingUrls) || entry.supportingUrls.length === 0) {
      add('keyword.support', `${path}.supportingUrls`, 'Expected supporting route URLs.');
    } else {
      if (new Set(entry.supportingUrls).size !== entry.supportingUrls.length) add('keyword.duplicate-support', `${path}.supportingUrls`, 'Supporting routes must be unique.');
      entry.supportingUrls.forEach((url, supportIndex) => checkUrl(url, `${path}.supportingUrls[${supportIndex}]`, true));
    }
    if (!Array.isArray(entry.groups) || entry.groups.length === 0 || !entry.groups.every((group) => ['strategic', 'parent', 'priority', 'long-tail-20261012'].includes(group))) {
      add('keyword.group', `${path}.groups`, 'Expected known ownership groups.');
    }
    if (Array.isArray(entry.groups) && entry.groups.includes('strategic') && ![1, 2, 3].includes(entry.tier)) add('keyword.tier', `${path}.tier`, 'Strategic assignments require tier 1, 2 or 3.');
  }
  return errors;
}
