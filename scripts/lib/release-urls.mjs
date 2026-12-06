export const canonicalOrigin = 'https://roboskin.ai';

export function canonicalFor(pathname) {
  return pathname === '/' ? canonicalOrigin : new URL(pathname, canonicalOrigin).href;
}

export function canonicalFromHtml(html) {
  return html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1]
    ?? html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)?.[1];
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
