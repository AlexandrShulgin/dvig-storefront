import { env } from 'cloudflare:workers';
import frontend from 'vinext/server/fetch-handler';

function catalogRequest(request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) url.pathname = '/store-api/' + url.pathname.slice(5);
  return env.CATALOG_API.fetch(new Request(url, request));
}

globalThis.dvigCatalogFetch = (input, init) => catalogRequest(new Request(input, init));

export default {
  async fetch(request, bindings, context) {
    const { pathname } = new URL(request.url);
    if (pathname === '/robots.txt') {
      return new Response('User-agent: *\nAllow: /\n', {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    if ((pathname.startsWith('/api/') && pathname !== '/api/healthz') || pathname.startsWith('/_allauth/') || pathname === '/ws/chat/') {
      return catalogRequest(request);
    }
    if (request.method !== 'GET' || !request.headers.get('accept')?.includes('text/html')) {
      return frontend.fetch(request, bindings, context);
    }
    const response = await frontend.fetch(request, bindings, context).catch(error => {
      console.error('Storefront navigation failed', error);
    });
    if (response && response.status < 500) return response;

    const fallback = await bindings.ASSETS.fetch(new URL('/fallback.html', request.url));
    if (!fallback.ok) return response ?? new Response(null, { status: 503 });
    return new Response(fallback.body, {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' },
    });
  },
};
