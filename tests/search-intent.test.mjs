import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createWindow } from '@mixmark-io/domino';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const { buildPageMetadata, buildPageJsonLd } = load('src/lib/seo.ts');
const origin = 'https://roboskin.ai';
const path = '/guides/tacex-vs-tacto';

test('home has one leading brand and retains the robot skin topic across search and social cards', () => {
  const home = buildPageMetadata('/');
  for (const title of [home.title.absolute, home.openGraph.title, home.twitter.title]) {
    assert.match(title, /^RoboSkin\.ai \| Robot Skin, Tactile AI/);
    assert.equal(title.match(/RoboSkin\.ai/g).length, 1);
  }
  assert.equal(home.alternates.canonical, origin + '/');
  assert.equal(home.alternates.languages, undefined);
});

test('each simulator guide links to the other language and uses a self canonical', () => {
  for (const [route, lang, alternate] of [[path, 'en', '/zh' + path], ['/zh' + path, 'zh-Hans', path]]) {
    const { default: Page, metadata } = load('src/app' + route + '/page.tsx');
    assert.equal(metadata.alternates.canonical, origin + route);
    assert.deepEqual(metadata.alternates.languages, {
      en: origin + path, 'zh-Hans': origin + '/zh' + path, 'x-default': origin + path,
    });
    const { document } = createWindow(renderToStaticMarkup(createElement(Page)));
    assert.equal(document.querySelector('article').getAttribute('lang'), lang);
    assert.equal(document.querySelectorAll('h1').length, 1);
    assert.equal(buildPageJsonLd(route).inLanguage, lang);
    for (const href of [alternate, '/news/tacex-tactile-curiosity-robot-exploration',
      'https://github.com/DH-Ng/TacEx', 'https://github.com/facebookresearch/tacto']) {
      assert.ok(document.querySelector('a[href="' + href + '"]'), route + ' missing ' + href);
    }
  }
});

test('the Chinese field guide is independent and distinguishes a camera example from tactile data', () => {
  const { default: Page, metadata } = load('src/app/zh/page.tsx');
  const { document } = createWindow(renderToStaticMarkup(createElement(Page)));
  assert.equal(metadata.alternates.languages, undefined);
  assert.equal(metadata.alternates.canonical, origin + '/zh');
  assert.match(document.querySelector('article').textContent, /445 行、两路相机，没有触觉通道/);
  assert.ok(document.querySelector('a[href="/zh/guides/tacex-vs-tacto"]'));
});
