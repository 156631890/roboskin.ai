import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import domino from '@mixmark-io/domino';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const articleBody = load('src/components/ArticleBody.tsx').default;
const headings = load('src/lib/article-headings.ts');
const renderArticle = (content) => domino.createDocument(renderToStaticMarkup(createElement(articleBody, { content })));

test('inserting colliding subsections keeps every parent anchor and renders distinct addressable headings', () => {
  for (const title of ['État', 'Overview', '二', 'C++']) {
    for (const child of [title, title.toLowerCase(), title + '!', 'Overview']) {
      const parents = ['## ' + title, '## Overview', '## ' + title];
      const parentIds = headings.getArticleHeadings(parents.join('\n')).map(({ id }) => id);
      for (let insertAt = 0; insertAt <= parents.length; insertAt++) {
        const lines = [...parents];
        lines.splice(insertAt, 0, '### ' + child, '### ' + child);
        const article = renderArticle(lines.join('\n'));
        const ids = [...article.querySelectorAll('h2[id], h3[id]')].map((element) => element.id);
        assert.equal(ids.length, lines.length);
        assert.equal(new Set(ids).size, ids.length);
        assert.deepEqual([...article.querySelectorAll('h2[id]')].map((h) => h.id), parentIds);
        assert.deepEqual([...article.querySelectorAll('h3[id]')].map((h) => h.id), headings.getArticleSubheadings(lines.join('\n')).map(({ id }) => id));
      }
    }
  }
});

test('inline emphasis and links preserve the visible words and exact destination across editorial blocks', () => {
  for (const url of ['/research', '/news?topic=touch&limit=2', 'https://example.org/paper#method']) {
    for (const phrase of ['contact signal', 'gain & loss']) {
      for (const markup of [`[**${phrase}**](${url})`, `**[${phrase}](${url})**`]) {
        for (const [body, selector] of [
          [`Read ${markup} today.`, 'p'],
          [`- Read ${markup} today.`, 'li'],
          [`| Evidence |\n| --- |\n| Read ${markup} today. |`, 'td'],
        ]) {
          const block = renderArticle(body).querySelector(selector);
          assert.equal(block?.textContent, `Read ${phrase} today.`);
          assert.equal(block.querySelector('strong')?.textContent, phrase);
          const link = block.querySelector('a');
          assert.equal(link?.textContent, phrase);
          assert.equal(link.getAttribute('href'), url);
        }
      }
    }
  }
});

test('the Agile-WAM published summary and relative improvement reconcile with all physical trial rows', () => {
  const story = load('src/lib/news-data.ts').newsPosts.find(({ id }) => id === 'agile-wam-tactile-world-action-model-robot-control');
  const article = renderArticle(story.content);
  const table = Array.from(article.querySelectorAll('table')).find((table) => table.querySelector('th')?.textContent === 'Physical task');
  assert.ok(table);
  const counts = Array.from(table.querySelectorAll('tbody tr')).map((row) => Array.from(row.querySelectorAll('td')).slice(1).map((cell) => {
    assert.match(cell.textContent, /^\d+\/\d+$/);
    const [wins, trials] = cell.textContent.split('/').map(Number);
    assert.ok(wins <= trials && trials > 0);
    return [wins, trials];
  }));
  assert.equal(counts.length, 5);
  for (const row of counts) assert.equal(row.length, 2);
  const sum = (method, column) => counts.reduce((total, row) => total + row[method][column], 0);
  const [actual, baseline] = [0, 1].map((i) => sum(i, 0));
  const trials = sum(0, 1);
  assert.equal(sum(1, 1), trials);
  assert.ok(story.content.includes(`${actual} successful trials out of ${trials}`));
  assert.ok(story.content.includes(`${actual}/${trials} versus ${baseline}/${trials}`));
  assert.ok(story.content.includes(`${100 * (actual - baseline) / trials}-percentage-point difference`));
  assert.ok(story.content.includes(`${100 * (actual - baseline) / baseline}% relative improvement`));
});

// Inspect the links emitted by each server component, without running unrelated client widgets.
function* anchors(node) {
  if (Array.isArray(node)) {
    for (const child of node) yield* anchors(child);
  } else if (node?.props) {
    if (node.type === 'a') yield node.props;
    yield* anchors(node.props.children);
  }
}

test('each direct contact surface publishes the configured international WhatsApp destination', () => {
  const { whatsappDial, whatsapp } = load('src/content/site.ts').site.contact;
  assert.match(whatsappDial, /^[1-9]\d{1,14}$/);
  assert.ok(whatsappDial.endsWith(whatsapp.replace(/\D/g, '')));
  for (const component of ['src/app/contact/page.tsx', 'src/components/Footer.tsx']) {
    const links = [...anchors(load(component).default())].filter(({ href }) => href?.includes('wa.me'));
    assert.ok(links.length, component);
    for (const link of links) assert.equal(link.href, `https://wa.me/${whatsappDial}`);
  }
});
