import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { canonicalFor, canonicalFromHtml, verifyWwwRedirect } from '../scripts/lib/release-urls.mjs';

const protectedUrls = JSON.parse(readFileSync(new URL('../config/protected-urls.json', import.meta.url)));
const paths = [...new Set(protectedUrls.map((url) => new URL(url).pathname))];
const apex = 'https://roboskin.ai';

test('export and live verifiers read the exact editorial canonical regardless of attribute order and quoting', () => {
  assert.ok(paths.includes('/'));
  for (const path of paths) {
    const expected = path === '/' ? apex : apex + path;
    assert.equal(canonicalFor(path), expected, path);
    for (const quote of ['"', "'"]) {
      const rel = 'rel=' + quote + 'canonical' + quote;
      const href = 'href=' + quote + expected + quote;
      for (const attrs of [[rel, href], [href, rel]]) {
        const html = '<link rel="alternate" href="/feed.xml"><link ' + attrs.join(' ') + '>';
        assert.equal(canonicalFromHtml(html), expected);
        assert.notEqual(canonicalFromHtml(html.replace(expected, 'https://www.roboskin.ai' + path)), expected);
      }
    }
  }
  assert.equal(canonicalFromHtml('<link rel="alternate" href="/">'), undefined);
});

test('only a unique link with a real canonical relation and href in the document head qualifies', () => {
  const canonical = '<link rel="CANONICAL" href="https://roboskin.ai">';
  const decoys = [
    '<link data-rel="canonical" href="https://wrong.invalid">',
    `<script>const sample = '<link rel="canonical" href="https://wrong.invalid">';</script>`,
    '<!-- </head><link rel="canonical" href="https://wrong.invalid"> -->',
    '<meta name="description" content="literal </head> in text">',
    '<script>const end = "</head>";</script>',
  ];
  for (const decoy of decoys) {
    const page = (head) => '<html><head>' + head + '</head><body>' + canonical + '</body></html>';
    assert.equal(canonicalFromHtml(page(decoy)), undefined);
    assert.equal(canonicalFromHtml(page(decoy + canonical)), apex);
    assert.equal(canonicalFromHtml(page(canonical + decoy + canonical)), undefined);
  }
  assert.equal(canonicalFromHtml('<link rel="canonical" data-href="https://wrong.invalid">'), undefined);
});

test('live verifier accepts permanent redirects to the same canonical destination across wire URL spellings', () => {
  for (const path of paths) {
    const request = new URL(path, 'https://www.roboskin.ai');
    const valid = [apex + path, 'https://ROBOSKIN.AI:443' + path, '//roboskin.ai' + path];
    if (path === '/') valid.push(apex);
    for (const location of valid) {
      for (const status of [301, 308]) {
        const response = new Response(null, { status, headers: { location } });
        assert.doesNotThrow(() => verifyWwwRedirect(request, response), 'Location ' + location);
      }
    }

    // A path-only reference keeps the www request host. It fails the apex redirect contract.
    for (const location of [null, '', path, 'https://www.roboskin.ai' + path, apex + path + '?other=1', 'http://[']) {
      const response = new Response(null, { status: 308, headers: location === null ? {} : { location } });
      assert.throws(() => verifyWwwRedirect(request, response), /redirects to/);
    }
    for (const status of [200, 302, 303, 307]) {
      const response = new Response(null, { status, headers: { location: apex + path } });
      assert.throws(() => verifyWwwRedirect(request, response), /instead of a permanent redirect/);
    }
  }
});
