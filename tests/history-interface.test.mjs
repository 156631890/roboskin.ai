import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createWindow } from '@mixmark-io/domino';
import postcss from 'postcss';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SearchParamsContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime.js';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';
import { submitInquiry } from '../src/lib/form-delivery.mjs';

const validContact = { fullName: 'Reader', email: 'reader@example.org', company: 'Research', consent: true };

test('contact and research submissions report acceptance only after a positive transport receipt', async () => {
  const receipts = [
    [{ ok: true, status: 'accepted', receiptId: 'r' }, true],
    [{ success: 'true' }, true], [{ success: true }, true],
    [{ ok: true, status: 'accepted', receiptId: '' }, false],
    [{ success: 'false' }, false], [{}, false], [null, false],
  ];
  for (const field of ['message', 'researchQuestion']) for (const endpoint of ['', '/api/contact', 'https://formsubmit.co/ajax/inbox']) {
    for (const status of [200, 202, 400, 502]) for (const [body, accepted] of receipts) {
      const data = { ...validContact, [field]: 'Please send the catalog' };
      let calls = 0;
      const result = await submitInquiry(endpoint, data, async () => {
        calls++;
        return Response.json(body, { status });
      });
      assert.equal(calls, endpoint ? 1 : 0);
      assert.equal(result.ok, Boolean(endpoint) && status < 300 && accepted);
      if (!result.ok) assert.match(result.error, endpoint ? /could not be confirmed/i : /not been sent/i);
      assert.equal(data[field], 'Please send the catalog');
    }
  }
});

test('offline inquiry forms normalize old route types and preserve draft content in both contact links', () => {
  const previous = process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;
  delete process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;
  try {
    const load = createTypeScriptLoader();
    const ContactForm = load('src/components/ContactForm.tsx').default;
    const { site } = load('src/content/site.ts');
    const types = [
      ['', 'research'], ['research', 'research'], ['datasheet', 'research'], ['general', 'research'],
      ['integration', 'partnership'], ['demo', 'partnership'], ['partnership', 'partnership'],
      ['correction', 'correction'], ['other', 'other'], ['domain', 'other'], ['unlisted', 'other'],
    ];
    for (const [raw, normalized] of types) for (const asset of ['Dataset', 'Force & torque + 光学', 'Record #3?']) {
      const params = new URLSearchParams({ requestType: raw, requestedAsset: asset });
      const html = renderToStaticMarkup(createElement(SearchParamsContext.Provider, { value: params }, createElement(ContactForm)));
      const { document } = createWindow(html);
      assert.ok(document.querySelector('button[type="submit"]').hasAttribute('disabled'));
      assert.match(document.querySelector('[role="note"]').textContent, /does not send/);
      const email = new URL(document.querySelector('a[href^="mailto:"]').getAttribute('href'));
      const whatsapp = new URL(document.querySelector('a[href^="https://wa.me/"]').getAttribute('href'));
      assert.equal(email.pathname, site.contact.inquiryEmail);
      assert.equal(whatsapp.pathname, '/' + site.contact.whatsappDial);
      const draft = email.searchParams.get('body');
      assert.equal(draft, whatsapp.searchParams.get('text'));
      assert.ok(draft.split('\n').includes('Request type: ' + normalized));
      assert.ok(draft.split('\n').includes('Requested asset: ' + asset));
    }
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;
    else process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT = previous;
  }
});

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const value = parseInt(pair, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('the light and dark text palettes and primary button states retain normal-text contrast', () => {
  const css = postcss.parse(readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8'));
  const declarations = selector => {
    const values = {};
    css.walkRules(selector, rule => rule.walkDecls(decl => { values[decl.prop] = decl.value; }));
    return values;
  };
  const tokens = declarations(':root');
  const resolve = color => tokens[color.match(/^var\((--[^)]+)\)$/)?.[1]] || color;
  function check(fg, bg) {
    const l1 = luminance(resolve(fg));
    const l2 = luminance(resolve(bg));
    assert.ok((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) >= 4.5, fg + ' on ' + bg);
  }
  for (const bg of ['--bg', '--bg-soft', '--panel', '--panel-strong']) {
    for (const fg of ['--text', '--text-soft', '--text-muted', '--secondary']) check(tokens[fg], tokens[bg]);
  }
  for (const bg of ['--paper', '--paper-strong']) {
    for (const fg of ['--ink', '--light-muted', '--light-accent']) check(tokens[fg], tokens[bg]);
  }
  const base = declarations('.btn-primary');
  for (const context of ['', '.hero-stage-actions ']) for (const state of ['', ':hover']) {
    const button = { ...base, ...declarations('.btn-primary' + state), ...declarations(context + '.btn-primary'), ...declarations(context + '.btn-primary' + state) };
    check(button.color, button.background);
  }
});
