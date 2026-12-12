import { NextResponse, type NextRequest } from 'next/server';

// Old internal inquiry links were indexed as separate pages. Leave campaign
// URLs, multiple source values and application requests alone.
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const source = searchParams.get('source');
  if (pathname !== '/research-services' || !['GET', 'HEAD'].includes(request.method)
    || searchParams.size !== 1 || (source !== 'home' && source !== 'research')) {
    return NextResponse.next();
  }
  const destination = request.nextUrl.clone();
  destination.search = '';
  destination.hash = '#inquiry';
  return NextResponse.redirect(destination, 308);
}

export const config = {
  matcher: [{ source: '/research-services', has: [{ type: 'query', key: 'source', value: '(home|research)' }] }],
};
