import { NextResponse, type NextRequest } from 'next/server';
import { generateTransmission } from './lib/transmission-engine';

const VALID_PATHS = new Set(['/', '/schedule', '/weather', '/archive', '/about']);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (!VALID_PATHS.has(pathname)) {
    const transmission = generateTransmission(pathname);
    response.headers.set('X-Last-Transmission', transmission.lastHeaderLine);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sw.js).*)'],
};
