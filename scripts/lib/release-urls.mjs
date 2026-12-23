import domino from '@mixmark-io/domino';

export const canonicalOrigin = 'https://roboskin.ai';

export function canonicalFor(pathname) {
  return pathname === '/' ? canonicalOrigin : new URL(pathname, canonicalOrigin).href;
}

export function verifyInquiryRedirect(requestUrl, response) {
  const location = response.headers.get('location');
  // Next middleware may send a relative Location for a same-origin redirect.
  const target = location && URL.parse(location, requestUrl);
  if (response.status !== 308 || target?.href !== canonicalFor('/research-services#inquiry')) {
    throw new Error(`Unexpected inquiry redirect from ${requestUrl}: ${response.status} ${location}`);
  }
}

export function canonicalFromHtml(html) {
  // Ordinary exports put the whole head before the much larger hydration/body payload.
  // A marker inside a quoted attribute, script or comment can look like a closing
  // head in raw text. The parser must actually reach the appended body in that case.
  const end = /<\/head\s*>/i.exec(html);
  let document;
  if (end) {
    const prefix = html.slice(0, end.index + end[0].length);
    document = domino.createDocument(prefix + '<body data-release-verifier="body">');
  }
  if (!document?.body?.hasAttribute('data-release-verifier')) document = domino.createDocument(html);
  const links = Array.from(document.head?.querySelectorAll('link[rel]') ?? []).filter((link) =>
    link.getAttribute('rel').toLowerCase().split(/\s+/).includes('canonical')
  );
  return links.length === 1 ? links[0].getAttribute('href') ?? undefined : undefined;
}

export function verifyWwwRedirect(requestUrl, response) {
  const { pathname } = requestUrl;
  if (![301, 308].includes(response.status)) {
    throw new Error(`www${pathname} returned ${response.status} instead of a permanent redirect`);
  }
  const location = response.headers.get('location');
  const destination = location && URL.parse(location, requestUrl);
  if (destination?.href !== new URL(pathname, canonicalOrigin).href) {
    throw new Error(`www${pathname} redirects to ${location ?? 'missing location'}`);
  }
}
