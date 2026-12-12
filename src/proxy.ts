import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const url = request.url;
  if (request.headers.get('x-url') !== url) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-url', url);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest\\.(?:json|webmanifest)).*)',
  ],
};
