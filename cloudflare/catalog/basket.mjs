import { accountFor, fail, hasCsrfToken, privateJson, readJson, sameOrigin } from './accounts.mjs';
import { placeholderImages } from './item-details.mjs';

const itemColumns = 'p.id, p.name, p.slug, p.sku, p.price, p.in_stock, b.id AS brand_id, b.name AS brand_name, b.slug AS brand_slug';
const itemJoin = 'JOIN storefront_products p ON p.id = i.product_id LEFT JOIN storefront_brands b ON b.id = p.brand_id';

function itemProduct(row) {
  return {
    id: row.id, name: row.name, slug: row.slug, sku: row.sku, min_price: row.price, images: placeholderImages,
    brand: row.brand_id ? { id: row.brand_id, name: row.brand_name, slug: row.brand_slug } : null,
  };
}

export async function readCart(db, accountId) {
  const { results } = await db.prepare(`
    SELECT ${itemColumns}, i.stock_item_id, i.quantity, s.price AS offer_price, s.available_qty,
      w.id AS warehouse_id, w.name AS warehouse_name, w.address
    FROM independent_cart_offers i JOIN storefront_offers s ON s.id = i.stock_item_id
    JOIN storefront_products p ON p.id = s.product_id
    JOIN storefront_warehouses w ON w.id = s.warehouse_id
    LEFT JOIN storefront_brands b ON b.id = p.brand_id
    WHERE i.account_id = ?1 AND s.id IN (SELECT stock_item_id FROM independent_cart_offers WHERE account_id = ?1)
    ORDER BY i.stock_item_id DESC
  `).bind(accountId).all();
  const items = results.map(row => {
    const available = row.available_qty >= row.quantity && row.offer_price > 0;
    return {
      id: row.stock_item_id, quantity: row.quantity, stock_item: {
        id: row.stock_item_id, product: itemProduct(row), price: row.offer_price, available_qty: row.available_qty,
        warehouse: { id: row.warehouse_id, name: row.warehouse_name, address: row.address },
      },
      total_price: available ? row.offer_price * row.quantity : 0, is_available: available,
    };
  });
  return {
    items, items_count: items.length, total_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.total_price, 0),
    unavailable_items_count: items.filter(item => !item.is_available).length, warnings: [],
  };
}

async function readFavorites(db, accountId) {
  const { results } = await db.prepare(`
    SELECT ${itemColumns}, i.created_at FROM independent_favorites i ${itemJoin}
    WHERE i.account_id = ? ORDER BY i.created_at DESC
  `).bind(accountId).all();
  const items = results.map(row => ({ id: row.id, product: itemProduct(row), created_at: row.created_at }));
  return { items, items_count: items.length };
}

export async function basket(request, env, path) {
  if (request.method !== 'GET' && !sameOrigin(request)) return fail(403, 'Запрещённый источник запроса');
  const db = env.CATALOG;
  const user = await accountFor(request, db);
  if (!user) return fail(401, 'Требуется вход');
  if (request.method !== 'GET' && !hasCsrfToken(request)) {
    return privateJson({ error: { code: 'csrf_invalid', message: 'Запросите свежий CSRF-токен' } }, 403);
  }
  const [, resource, entry] = /^\/user\/(cart|favorites)(?:\/items(?:\/(\d+|batch))?)?$/.exec(path) ?? [];
  if (!resource) return fail(404, 'Не найдено');
  const cart = resource === 'cart';
  const table = cart ? 'independent_cart_offers' : 'independent_favorites';
  const itemKey = cart ? 'stock_item_id' : 'product_id';
  const read = () => cart ? readCart(db, user.id) : readFavorites(db, user.id);
  const root = path === `/user/${resource}`;
  if (request.method === 'GET' && root) return privateJson(await read());
  if (request.method === 'DELETE' && (root || /^\d+$/.test(entry))) {
    if (root) await db.prepare(`DELETE FROM ${table} WHERE account_id = ?`).bind(user.id).run();
    else await db.prepare(`DELETE FROM ${table} WHERE account_id = ? AND ${itemKey} = ?`).bind(user.id, Number(entry)).run();
    return privateJson(await read());
  }
  if (request.method === 'PATCH' && cart && /^\d+$/.test(entry)) {
    const quantity = (await readJson(request))?.quantity;
    if (!validQuantity(quantity)) return fail(400, 'Недопустимое количество');
    const updated = await db.prepare(`
      UPDATE independent_cart_offers SET quantity = ?1 WHERE account_id = ?2 AND stock_item_id = ?3
      AND EXISTS (SELECT 1 FROM storefront_offers s WHERE s.id = ?3 AND s.available_qty >= ?1 AND s.price > 0)
    `).bind(quantity, user.id, Number(entry)).run();
    return updated.meta.changes ? privateJson(await read()) : fail(409, 'Позиция или количество недоступны');
  }
  if (root || request.method !== 'POST' || (entry && (!cart || entry !== 'batch'))) return fail(405, 'Метод не поддерживается');
  const body = await readJson(request);
  const items = entry === 'batch' ? body?.items : [body];
  if (!Array.isArray(items) || !items.length || items.length > 50 || !items.every(item => {
    const id = cart ? item?.stock_item_id : item?.product_id;
    return Number.isSafeInteger(id) && id > 0 && (!cart || validQuantity(item.quantity));
  })) return fail(400, 'Недопустимый список товаров или количество');
  if (cart) {
    const entries = new Map(items.map(item => [item.stock_item_id, item.quantity]));
    const sql = JSON.stringify([...entries]);
    const saved = await db.prepare(`
      WITH requested AS (
        SELECT value ->> 0 AS id, value ->> 1 AS qty FROM json_each(?2)
      ), available AS (
        SELECT r.id, r.qty FROM requested r
        JOIN storefront_offers s ON s.id = r.id
        WHERE s.id IN (SELECT id FROM requested) AND s.available_qty >= r.qty AND s.price > 0
      )
      INSERT INTO independent_cart_offers
      SELECT ?1, id, qty FROM available WHERE (SELECT count(*) FROM available) = ?3
      ON CONFLICT(account_id, stock_item_id) DO UPDATE SET quantity = excluded.quantity
    `).bind(user.id, sql, entries.size).run();
    return saved.meta.changes === entries.size ? privateJson(await read()) : fail(409, 'Позиция или количество недоступны');
  }
  const ids = [...new Set(items.map(item => item.product_id))];
  const matches = await db.prepare(`
    SELECT count(*) AS count FROM storefront_products WHERE id IN (SELECT value FROM json_each(?))
  `).bind(JSON.stringify(ids)).first();
  if (matches.count !== ids.length) return fail(409, 'Позиция отсутствует или недоступна');
  const value = new Date().toISOString();
  await db.batch(ids.map(id => db.prepare(`INSERT OR IGNORE INTO ${table} VALUES (?, ?, ?)`).bind(user.id, id, value)));
  return privateJson(await read());
}

function validQuantity(value) {
  return Number.isSafeInteger(value) && value >= 1 && value <= 999;
}
