import { catalogFallback, showcase } from './public-fallback.mjs';
import { storefront } from './storefront.mjs';

const publicPaths = new Set(['/api/catalog/categories', '/api/used_parts/categories',
  '/api/catalog/products', '/api/catalog/products/search', '/api/catalog/facets']);

function cacheKey(request, url, path) {
  const key = new URL(request.url);
  key.pathname = '/__catalog-cache/v2' + path;
  key.search = url.search;
  key.searchParams.delete('_t');
  if (path === '/api/catalog/facets' && key.searchParams.get('local_only') !== 'true') {
    key.searchParams.delete('city_id');
  }
  key.searchParams.sort();
  return new Request(key);
}

export async function publicCatalog(request, db, url, context) {
  const path = url.pathname.replace(/\/$/, '');
  if (path === '/api/catalog/category-showcase') return showcase();
  const key = publicPaths.has(path) && url.search.length < 512 ? cacheKey(request, url, path) : null;
  const cache = caches.default;
  if (key) {
    const cached = await cache.match(key).catch(() => undefined);
    if (cached) return cached;
  }
  try {
    const response = await storefront(db, url);
    if (!key || !response.ok) return response;
    const headers = new Headers(response.headers);
    const ttl = path === '/api/catalog/facets' ? 3600 : 600;
    headers.set('cache-control', `public, max-age=60, s-maxage=${ttl}`);
    const result = new Response(response.body, { status: response.status, headers });
    context.waitUntil(cache.put(key, result.clone()).catch(() => {}));
    return result;
  } catch (error) {
    if (!String(error.message).includes('daily row read limit')) throw error;
    const fallback = catalogFallback(url);
    if (fallback) return fallback;
    const seconds = 86400 - Math.floor(Date.now() / 1000) % 86400;
    return Response.json({ error: { code: 'catalog_read_limit', message: 'Достигнут дневной лимит каталога. Попробуйте позже.' } },
      { status: 503, headers: { 'retry-after': String(seconds) } });
  }
}
