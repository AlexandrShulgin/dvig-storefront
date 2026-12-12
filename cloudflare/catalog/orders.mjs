import { accountFor, fail, privateJson, readJson, sameOrigin } from './accounts.mjs';
import { readCart } from './basket.mjs';
import { readCity } from './reference.mjs';

const methods = [
  { code: 'pickup_point', name: 'Тестовый самовывоз', requires: ['store_id'], price: 0 },
  { code: 'city_courier', name: 'Тестовый курьер', requires: ['delivery_address'], price: 500 },
];
const methodFor = code => methods.find(method => method.code === code);
const testStore = city => ({
  id: 1, name: 'Тестовый пункт выдачи', address: 'Симуляция самовывоза',
  city, location: city.location, requires_transfer: false, delivery_method: 'pickup_point',
});

function checkoutItems(cart, ids) {
  if (ids === null || ids === undefined) return cart.items;
  const parsed = Array.isArray(ids) ? ids : String(ids).split(',').map(Number);
  if (!parsed.length || parsed.length > 100 || !parsed.every(id => Number.isSafeInteger(id) && id > 0)) return null;
  const wanted = new Set(parsed);
  const items = cart.items.filter(item => wanted.has(item.stock_item.id));
  return items.length === wanted.size ? items : null;
}

function detail(row) {
  return {
    ...JSON.parse(row.snapshot), id: row.id, number: String(row.id), status: row.status,
    payment_status: row.payment_status, created_at: row.created_at, canceled_at: row.canceled_at,
    status_label: row.status === 'canceled' ? 'Отменён' : 'Тестовый заказ',
  };
}

export async function orders(request, env, path) {
  if (request.method !== 'GET' && !sameOrigin(request)) return fail(403, 'Запрещённый источник запроса');
  const db = env.CATALOG;
  const user = await accountFor(request, db);
  const url = new URL(request.url);
  if (path === '/orders/delivery_options' && request.method === 'GET') {
    return privateJson({ methods, transport_companies: [], stores_count: 1, pickup_points_count: 1 });
  }
  if (!user) return fail(401, 'Требуется вход');
  if (path === '/payments/cards' && request.method === 'GET') return privateJson([]);
  const pay = /^\/payments\/orders\/(\d+)\/create$/.exec(path);
  if (pay && request.method === 'POST') {
    const row = await db.prepare(`
      UPDATE independent_orders SET payment_status = 'paid'
      WHERE id = ? AND account_id = ? AND status = 'new' RETURNING id, snapshot
    `).bind(Number(pay[1]), user.id).first();
    return row ? privateJson({
      payment_id: `test-${row.id}`, confirmation_url: null, status: 'succeeded',
      amount: JSON.parse(row.snapshot).total_snapshot, is_test: true,
    }) : fail(404, 'Тестовый заказ недоступен');
  }
  const orderRoute = /^\/orders\/(\d+)(\/cancel)?$/.exec(path);
  if (orderRoute) {
    const values = [Number(orderRoute[1]), user.id];
    if (!orderRoute[2] && request.method === 'GET') {
      const row = await db.prepare('SELECT * FROM independent_orders WHERE id = ? AND account_id = ?').bind(...values).first();
      return row ? privateJson(detail(row)) : fail(404, 'Заказ не найден');
    }
    if (orderRoute[2] && request.method === 'POST') {
      const row = await db.prepare(`
        UPDATE independent_orders SET status = 'canceled', canceled_at = coalesce(canceled_at, ?1),
          payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END
        WHERE id = ?2 AND account_id = ?3 RETURNING *
      `).bind(new Date().toISOString(), ...values).first();
      return row ? privateJson(detail(row)) : fail(404, 'Заказ не найден');
    }
  }
  if (path === '/orders' && request.method === 'GET') {
    const before = Number(url.searchParams.get('cursor') ?? Number.MAX_SAFE_INTEGER);
    const limit = Number(url.searchParams.get('page_size') ?? 20);
    if (!Number.isSafeInteger(before) || before < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      return fail(400, 'Недопустимая страница заказов');
    }
    const rows = (await db.prepare(`
      SELECT * FROM independent_orders WHERE account_id = ? AND id < ? ORDER BY id DESC LIMIT ?
    `).bind(user.id, before, limit + 1).all()).results;
    return privateJson({ results: rows.slice(0, limit).map(detail), next: rows[limit] ? String(rows[limit - 1].id) : null, previous: null });
  }
  if (!['/orders/receiving-options', '/orders/checkout/delivery-estimate', '/orders/checkout/preview', '/orders/checkout'].includes(path)) {
    return fail(404, 'Не найдено');
  }
  const preview = path.endsWith('/preview');
  if (request.method !== (preview ? 'GET' : 'POST')) return fail(405, 'Метод не поддерживается');
  const data = preview ? Object.fromEntries(url.searchParams) : await readJson(request);
  if (!data) return fail(400, 'Неверные данные заказа');
  const city = await readCity(db, Number(data.city_id ?? user.city_id ?? 2));
  if (!city) return fail(400, 'Город не найден');
  if (path === '/orders/receiving-options') {
    return privateJson({
      city_id: city.id, methods: methods.map(method => ({ ...method, status: 'available', price_type: 'fixed' })),
      stores: [testStore(city)], network_pickup_points: [],
    });
  }
  const method = methodFor(data.delivery_method ?? (preview ? 'pickup_point' : ''));
  if (!method) return fail(400, 'Выберите тестовый способ получения');
  const warnings = ['Тестовый заказ. Деньги не списываются, доставка не выполняется.'];
  if (path === '/orders/checkout/delivery-estimate') {
    return privateJson({ is_estimate: true, delivery_price: method.price, delivery_days: method.price ? 1 : 0, warnings });
  }
  if (data.items != null && !Array.isArray(data.items)) return fail(400, 'Недопустимый список товаров');
  const items = checkoutItems(await readCart(db, user.id), data.stock_item_ids ?? data.items?.map(item => item?.stock_item_id));
  if (!items) return fail(400, 'Выбранные товары отсутствуют в корзине');
  const subtotal = items.reduce((sum, item) => sum + item.total_price, 0);
  const total = subtotal + method.price;
  const canCheckout = items.length > 0 && items.every(item => item.is_available);
  if (preview) {
    return privateJson({
      groups: items.length ? [{ seller_id: 1, seller_name: 'DVIG', subtotal, items: items.map(item => ({
        ...item, stock_item_id: item.id, product_id: item.stock_item.product.id, product: item.stock_item.product,
        product_name: item.stock_item.product.name, price: item.stock_item.price, available_qty: item.stock_item.available_qty,
      })) }] : [],
      subtotal, total, delivery_price: method.price, can_checkout: canCheckout, destination_validated: true, warnings,
    });
  }
  if (!canCheckout || items.length > 100 || (data.expected_total != null && data.expected_total !== total)) {
    return fail(409, 'Проверьте доступность и суммы корзины');
  }
  if (method.price > 0 && (typeof data.delivery_address !== 'string' || !data.delivery_address.trim() || data.delivery_address.length > 300)) {
    return fail(400, 'Укажите тестовый адрес доставки');
  }
  const snapshot = {
    city, delivery_method: method.code, delivery_method_label: method.name,
    store: method.price ? null : testStore(city), delivery_address: method.price ? data.delivery_address : null,
    subtotal_snapshot: subtotal, delivery_price_snapshot: method.price, total_snapshot: total,
    items_count: items.length, delivery_quote_confirmed: true, is_test: true,
    items: items.map(item => ({
      id: item.id, product: item.stock_item.product, quantity: item.quantity, price: item.stock_item.price,
      line_total: item.total_price, price_snapshot: item.stock_item.price, total_snapshot: item.total_price,
    })),
  };
  const key = crypto.randomUUID();
  const ids = JSON.stringify(items.map(item => item.id));
  const [created] = await db.batch([
    db.prepare(`INSERT INTO independent_orders (checkout_key, account_id, snapshot, created_at)
      SELECT ?1, ?2, ?3, max(?4) FROM independent_cart_offers i JOIN storefront_offers s ON s.id = i.stock_item_id
      WHERE i.account_id = ?2 AND s.available_qty >= i.quantity AND s.price > 0
        AND s.id IN (SELECT value FROM json_each(?5))
      HAVING count(*) = ?6 AND sum(i.quantity * s.price) = ?7
      RETURNING *
    `)
      .bind(key, user.id, JSON.stringify(snapshot), new Date().toISOString(), ids, items.length, subtotal),
    db.prepare(`DELETE FROM independent_cart_offers WHERE account_id = ?1
      AND stock_item_id IN (SELECT value FROM json_each(?2))
      AND EXISTS (SELECT 1 FROM independent_orders WHERE checkout_key = ?3)
    `).bind(user.id, ids, key),
  ]);
  const row = created.results[0];
  return row ? privateJson({ orders: [detail(row)], payment_url: null }, 201) : fail(409, 'Корзина изменилась');
}
