import { InvalidPriceList, readChunk } from './shatem-csv.mjs';
import { listDemo, refreshDemo } from './demo.mjs';
import { publicCatalog } from './public-catalog.mjs';
import { accountFor, auth, csrfToken, fail, privateJson, profile } from './accounts.mjs';
import { chat, chatSocket } from './chat.mjs';
import { basket } from './basket.mjs';
import { orders } from './orders.mjs';
export { ChatConnection } from './chat.mjs';

const chunkBytes = 32 * 1024;

const feedStatus = db => db.prepare('SELECT * FROM shatem_import WHERE id = 1').first();

async function stageFeed(db, previous, etag) {
  const stage = crypto.randomUUID();
  await db.batch([
    db.prepare(`
      UPDATE shatem_import
      SET etag = ?1, staging = ?2, byte_offset = 0, headers = NULL, error = NULL
      WHERE id = 1 AND etag IS ?3 AND staging IS ?4
    `).bind(etag, stage, previous.etag, previous.staging),
    db.prepare(`
      INSERT INTO shatem_snapshots SELECT staging FROM shatem_import WHERE staging = ?1
    `).bind(stage),
  ]);
  return feedStatus(db);
}

async function saveChunk(db, state, chunk) {
  await db.batch([
    db.prepare(`
      INSERT INTO shatem_items (
        snapshot, brand, article, description, quantity, quantity_type,
        minimum_order_quantity, price_units, occurrences
      )
      SELECT ?1, value ->> 0, value ->> 1, value ->> 2, value ->> 3, value ->> 4,
             value ->> 5, value ->> 6, value ->> 7
      FROM json_each(?2)
      WHERE EXISTS (
        SELECT 1 FROM shatem_import WHERE id = 1 AND staging = ?1 AND byte_offset = ?3 AND error IS NULL
      )
      ON CONFLICT (snapshot, brand, article) DO UPDATE SET occurrences = 2
    `).bind(state.staging, JSON.stringify(chunk.items), state.byte_offset),
    db.prepare(`
      UPDATE shatem_import SET byte_offset = ?1, headers = ?2
      WHERE id = 1 AND staging = ?3 AND byte_offset = ?4 AND error IS NULL
    `).bind(state.byte_offset + chunk.consumed, JSON.stringify(chunk.headers), state.staging, state.byte_offset),
  ]);
}

async function markInvalid(db, state, error) {
  await db.prepare(`
    UPDATE shatem_import SET error = ?1
    WHERE id = 1 AND staging = ?2 AND byte_offset = ?3 AND published IS NOT staging
  `).bind(error.message, state.staging, state.byte_offset).run();
  console.warn('Shate-M feed rejected', { offset: state.byte_offset, reason: error.message });
}

async function publish(db, state) {
  const { count } = await db.prepare(`
    SELECT count(*) AS count FROM shatem_items WHERE snapshot = ? AND occurrences = 1
  `).bind(state.staging).first();
  if (!count) {
    await markInvalid(db, state, new InvalidPriceList('В прайсе нет пригодных для публикации строк'));
    return;
  }
  const result = await db.prepare(`
    UPDATE shatem_import SET published = staging, published_at = ?1, published_count = ?2
    WHERE id = 1 AND staging = ?3 AND byte_offset = ?4 AND published IS NOT staging AND error IS NULL
  `).bind(new Date().toISOString(), count, state.staging, state.byte_offset).run();
  if (result.meta.changes) console.log('Shate-M catalog published', { count });
}

async function cleanOldSnapshot(db) {
  const old = await db.prepare(`
    SELECT s.id FROM shatem_snapshots s CROSS JOIN shatem_import i
    WHERE i.id = 1 AND s.id IS NOT i.published AND (s.id IS NOT i.staging OR i.error IS NOT NULL)
    LIMIT 1
  `).first();
  if (!old) return;
  await db.batch([
    db.prepare(`
      DELETE FROM shatem_items WHERE (snapshot, brand, article) IN (
        SELECT snapshot, brand, article FROM shatem_items WHERE snapshot = ? LIMIT 5000
      )
    `).bind(old.id),
    db.prepare(`
      DELETE FROM shatem_snapshots WHERE id = ?1
      AND NOT EXISTS (SELECT 1 FROM shatem_items WHERE snapshot = ?1)
    `).bind(old.id),
  ]);
}

function requestFeed(url, method, headers) {
  return fetch(url, {
    method,
    headers: { 'accept-encoding': 'identity', ...headers },
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  }).catch(() => {
    throw new Error('Не удалось подключиться к источнику прайса Шате-М');
  });
}

async function getFeedInfo(url) {
  const response = await requestFeed(url, 'HEAD');
  const etag = response.headers.get('etag');
  const length = response.headers.get('content-length');
  const size = Number(length);
  if (response.status !== 200 || !etag?.startsWith('"') || !etag.endsWith('"')
      || !length || !Number.isSafeInteger(size) || size < 0) {
    throw new Error('Источник прайса Шате-М должен возвращать Content-Length и сильный ETag');
  }
  const identity = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([url, etag, size])));
  return { etag, size, version: Array.from(new Uint8Array(identity), byte => byte.toString(16).padStart(2, '0')).join('') };
}

async function getFeedChunk(url, file, offset) {
  const length = Math.min(file.size - offset, chunkBytes);
  const end = offset + length - 1;
  const response = await requestFeed(url, 'GET', {
    range: `bytes=${offset}-${end}`,
    'if-match': file.etag,
  });
  if (response.status === 412 || response.status === 416) {
    await response.body?.cancel();
    return null;
  }
  if (response.status !== 206 || response.headers.get('etag') !== file.etag
      || response.headers.get('content-range') !== `bytes ${offset}-${end}/${file.size}`
      || Number(response.headers.get('content-length')) !== length
      || ![null, 'identity'].includes(response.headers.get('content-encoding'))) {
    await response.body?.cancel();
    throw new Error('Источник прайса Шате-М не вернул запрошенный диапазон CSV');
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== length) throw new Error('Неполный ответ источника прайса Шате-М');
  return bytes;
}

async function importFeed(env) {
  const url = env.SHATEM_FEED_URL;
  if (!url) return;
  const db = env.CATALOG;
  const file = await getFeedInfo(url);
  let state = await feedStatus(db);
  if (state.etag !== file.version) state = await stageFeed(db, state, file.version);
  if (state.etag !== file.version) return;

  if (state.error || state.published === state.staging) {
    await cleanOldSnapshot(db);
    return;
  }
  if (state.byte_offset < file.size) {
    const bytes = await getFeedChunk(url, file, state.byte_offset);
    if (!bytes) return;
    try {
      const chunk = readChunk(bytes, state.byte_offset + bytes.length === file.size, JSON.parse(state.headers));
      await saveChunk(db, state, chunk);
    } catch (error) {
      if (!(error instanceof InvalidPriceList)) throw error;
      await markInvalid(db, state, error);
      return;
    }
    state = await feedStatus(db);
  }
  if (state.etag === file.version && state.byte_offset === file.size && !state.error) await publish(db, state);
}

async function listProducts(env, params) {
  const limit = Number(params.get('limit') ?? 20);
  const offset = Number(params.get('offset') ?? 0);
  const article = params.get('article');
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isSafeInteger(offset) || offset < 0 || (article !== null && (!article || article.length > 64))) {
    return Response.json({ error: 'Invalid catalog parameters' }, { status: 400 });
  }
  const db = env.CATALOG;
  if (env.CATALOG_DEMO_MODE === 'true') {
    return Response.json(await listDemo(db, { limit, offset, article }));
  }
  const dbFilter = article === null ? '' : ' AND article = ?1';
  const args = article === null ? [] : [article];
  const snapshotFilter = 'snapshot = (SELECT published FROM shatem_import WHERE id = 1) AND occurrences = 1';
  const count = article === null
    ? db.prepare('SELECT published_count AS count FROM shatem_import WHERE id = 1')
    : db.prepare(`SELECT count(*) AS count FROM shatem_items WHERE ${snapshotFilter}${dbFilter}`).bind(...args);
  const products = db.prepare(`
    SELECT brand, article, description, quantity, quantity_type, minimum_order_quantity,
           price_units / 10000.0 AS price, 'RUB' AS currency, 'shatem' AS supplier
    FROM shatem_items WHERE ${snapshotFilter}${dbFilter}
    ORDER BY brand, article LIMIT ? OFFSET ?
  `).bind(...args, limit, offset);
  const [total, page] = await db.batch([count, products]);
  return Response.json({ count: total.results[0].count, results: page.results }, {
    headers: { 'cache-control': 'private, no-store' },
  });
}

export default {
  async scheduled(event, env) {
    if (env.CATALOG_DEMO_MODE === 'true') await refreshDemo(env.CATALOG, event.scheduledTime);
    return importFeed(env);
  },
  async fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.pathname === '/ws/chat/') return chatSocket(request, env);
    const authentication = /^\/_allauth\/browser\/v1\/auth\/(session|phone\/(?:start|status|confirm|register))$/.exec(url.pathname);
    if (authentication) return auth(request, env, authentication[1]);
    if (url.pathname.startsWith('/store-api/')) {
      if (url.pathname === '/store-api/system/csrf' && request.method === 'GET') return csrfToken(request);
      if (/^\/store-api\/(?:orders|payments)(?:\/|$)/.test(url.pathname)) {
        return orders(request, env, url.pathname.slice('/store-api'.length).replace(/\/$/, ''));
      }
      if (/^\/store-api\/user\/(?:cart|favorites)(?:\/|$)/.test(url.pathname)) {
        return basket(request, env, url.pathname.slice('/store-api'.length).replace(/\/$/, ''));
      }
      if (url.pathname.startsWith('/store-api/chat/')) {
        return chat(request, env, context, url.pathname.slice('/store-api'.length).replace(/\/$/, ''));
      }
      if (url.pathname === '/store-api/user/me' && request.method === 'GET') {
        const account = await accountFor(request, env.CATALOG);
        return account ? privateJson(await profile(env.CATALOG, account)) : fail(401, 'Требуется вход');
      }
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
      url.pathname = '/api/' + url.pathname.slice('/store-api/'.length);
      return publicCatalog(request, env.CATALOG, url, context);
    }
    if (url.pathname !== '/api/catalog/products') return new Response(null, { status: 404 });
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    if (env.CATALOG_DEMO_MODE !== 'true') {
      if (!env.CATALOG_READ_TOKEN) return new Response(null, { status: 503 });
      if (request.headers.get('authorization') !== `Bearer ${env.CATALOG_READ_TOKEN}`) {
        return new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } });
      }
    }
    return listProducts(env, url.searchParams);
  },
};
