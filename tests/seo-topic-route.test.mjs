import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const { createSeoTopicRoute } = load('src/lib/seo-topic-route.tsx');
const { getSeoTopicPage } = load('src/content/seo-topic-pages.ts');
const { buildSeoTopicMetadata } = load('src/lib/seo-topic.ts');
const article = load('src/components/SeoTopicArticle.tsx').default;

test('each shared topic route renders its own complete record and metadata', () => {
  const root = path.join(import.meta.dirname, '../src/app');
  const files = readdirSync(root, { recursive: true }).filter((name) => path.basename(name) === 'page.tsx');
  let checked = 0;
  for (const name of files) {
    if (!readFileSync(path.join(root, name), 'utf8').includes("from '@/lib/seo-topic-route'")) continue;
    const pathname = '/' + path.dirname(name).split(path.sep).join('/');
    const page = getSeoTopicPage(pathname);
    assert.ok(page, pathname);
    const route = load(path.join(root, name));
    assert.deepEqual(route.generateMetadata(), buildSeoTopicMetadata(page), pathname);
    const element = route.default();
    assert.equal(element.type, article, pathname);
    assert.deepEqual(element.props, { page }, pathname);
    checked++;
  }
  assert.ok(checked > 0);
});

test('unknown topics retain their metadata fallback and Next.js 404', () => {
  for (const title of [undefined, 'Tactile AI topic not found']) {
    const route = createSeoTopicRoute(undefined, title);
    assert.deepEqual(route.generateMetadata(), title ? { title } : {});
    assert.throws(route.Page, (error) => error.digest === 'NEXT_HTTP_ERROR_FALLBACK;404');
  }
});
