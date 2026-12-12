import { env, exports } from 'cloudflare:workers';
import { applyD1Migrations, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { beforeAll, expect, test } from 'vitest';
import worker from '../../cloudflare/catalog/worker.mjs';
import { testStaffPhone } from '../../cloudflare/catalog/accounts.mjs';

const origin = 'https://storefront.test';
const authPath = '/_allauth/browser/v1/auth/phone/';

beforeAll(async () => {
  await applyD1Migrations(env.CATALOG, env.TEST_MIGRATIONS);
  await env.CATALOG.batch(env.TEST_FIXTURE.trim().split(/;\s*(?:\n|$)/).filter(Boolean).map(sql => env.CATALOG.prepare(sql)));
  await env.CATALOG.prepare('INSERT INTO independent_accounts (phone, first_name, last_name) VALUES (?, ?, ?)')
    .bind(testStaffPhone, 'Тестовый', 'Сотрудник').run();
});

function request(path, { method = 'GET', body, cookie, headers } = {}) {
  const outgoing = new Headers(headers);
  outgoing.set('origin', origin);
  if (cookie) outgoing.set('cookie', cookie);
  if (body !== undefined) outgoing.set('content-type', 'application/json');
  return new Request(origin + path, { method, headers: outgoing, body: JSON.stringify(body) });
}

const send = (path, options) => exports.default.fetch(request(path, options));
const cookieFrom = (response, name) => response.headers.getSetCookie().find(value => value.startsWith(name + '='))?.split(';')[0];

async function login(phone, code = '0000') {
  const start = await send(authPath + 'start', { method: 'POST', body: { phone } });
  expect(start.status).toBe(200);
  expect(await start.json()).toMatchObject({ demo: true, code_length: 4 });
  const challenge = cookieFrom(start, '__Host-dvig_challenge');
  expect(challenge).toBeDefined();
  const confirmed = await send(authPath + 'confirm', { method: 'POST', body: { code }, cookie: challenge });
  expect(confirmed.status).toBe(200);
  const { status } = await confirmed.json();
  const session = status === 'registration_required'
    ? await send(authPath + 'register', {
      method: 'POST', cookie: challenge, body: { first_name: 'Тест', last_name: 'Пользователь' },
    })
    : confirmed;
  expect(session.status).toBe(200);
  const cookie = cookieFrom(session, '__Host-dvig_session');
  expect(cookie).toBeDefined();
  return cookie;
}

test('checkout rejects a stale total, persists an order, and clears the cart', async () => {
  const cookie = await login('+70000000021');
  const csrf = await send('/store-api/system/csrf');
  const cart = await send('/store-api/user/cart/items', {
    method: 'POST', cookie: `${cookie}; ${cookieFrom(csrf, '__Host-dvig_csrf')}`,
    headers: { 'x-csrftoken': (await csrf.json()).csrfToken }, body: { stock_item_id: 101, quantity: 2 },
  });
  expect(cart.status).toBe(200);
  expect(await cart.json()).toMatchObject({ items_count: 1, total_quantity: 2 });

  const preview = await send('/store-api/orders/checkout/preview?city_id=2&delivery_method=pickup_point', { cookie });
  expect(await preview.json()).toMatchObject({ can_checkout: true, total: 2400 });
  const checkout = expected_total => send('/store-api/orders/checkout', {
    method: 'POST', cookie, body: { city_id: 2, delivery_method: 'pickup_point', expected_total },
  });
  expect((await checkout(1200)).status).toBe(409);
  const created = await checkout(2400);
  expect(created.status).toBe(201);
  const { orders: [order] } = await created.json();
  expect(order).toMatchObject({ total_snapshot: 2400, is_test: true });

  const history = await send('/store-api/orders', { cookie });
  expect((await history.json()).results).toEqual([expect.objectContaining({ id: order.id })]);
  expect(await (await send('/store-api/user/cart', { cookie })).json()).toMatchObject({ items_count: 0 });
  expect((await send('/store-api/orders/' + order.id)).status).toBe(401);

  const payment = await send(`/store-api/payments/orders/${order.id}/create`, { method: 'POST', cookie });
  expect(payment.status).toBe(200);
  expect(await payment.json()).toMatchObject({ status: 'succeeded', amount: 2400, is_test: true });
  const canceled = await send(`/store-api/orders/${order.id}/cancel`, { method: 'POST', cookie });
  expect(canceled.status).toBe(200);
  expect(await canceled.json()).toMatchObject({ status: 'canceled', payment_status: 'refunded' });
});

test('seller profile, four-digit demo sign-in and CSRF-protected favorites', async () => {
  const seller = await send('/store-api/seller/sellers/1');
  expect(seller.status).toBe(200);
  expect(await seller.json()).toMatchObject({ id: 1, slug: 'dvig' });
  expect((await send('/store-api/seller/sellers/999')).status).toBe(404);

  const session = await login('+71231231233', '4827');
  const csrf = await send('/store-api/system/csrf');
  const cookie = `${session}; ${cookieFrom(csrf, '__Host-dvig_csrf')}`;
  const { csrfToken } = await csrf.json();
  const anonymousWrite = await send('/store-api/user/favorites/items', {
    method: 'POST', cookie: cookieFrom(csrf, '__Host-dvig_csrf'),
    headers: { 'x-csrftoken': csrfToken }, body: { product_id: 100 },
  });
  expect(anonymousWrite.status).toBe(401);
  const save = headers => send('/store-api/user/favorites/items', {
    method: 'POST', cookie, headers, body: { product_id: 100 },
  });
  expect((await save({ 'x-csrftoken': 'invalid' })).status).toBe(403);
  const saved = await save({ 'x-csrftoken': csrfToken });
  expect(saved.status).toBe(200);
  expect(await saved.json()).toMatchObject({ items_count: 1, items: [{ product: { id: 100 } }] });

  const demoCookie = await login(testStaffPhone, '2468');
  const user = await send('/store-api/user/me', { cookie: demoCookie });
  const staff = await env.CATALOG.prepare('SELECT id FROM independent_accounts WHERE phone = ?').bind(testStaffPhone).first();
  const profile = await user.json();
  expect(profile.phone).toBe(testStaffPhone);
  expect(profile.id).not.toBe(staff.id);
});

test('chat persists messages, notifies the other participant, and denies a different buyer', async () => {
  const buyer = await login('+70000000022');
  const rawSession = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawSession)));
  const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
  await env.CATALOG.prepare(`
    INSERT INTO independent_sessions (token_hash, account_id, expires_at)
    SELECT ?, id, ? FROM independent_accounts WHERE phone = ?
  `).bind(hash, Math.floor(Date.now() / 1000) + 60, testStaffPhone).run();
  const seller = `__Host-dvig_session=${rawSession}`;
  const outsider = await login('+70000000023');
  const rooms = '/store-api/chat/rooms';
  const created = await send(rooms, { method: 'POST', cookie: buyer, body: { product_id: 100 } });
  expect(created.status).toBe(201);
  const room = await created.json();
  const messages = `${rooms}/${room.id}/messages`;
  const upgrade = await send('/ws/chat/', { cookie: seller, headers: { upgrade: 'websocket' } });
  expect(upgrade.status).toBe(101);
  const socket = upgrade.webSocket;
  socket.accept();

  try {
    const delivered = new Promise(resolve => {
      socket.addEventListener('message', event => resolve(JSON.parse(event.data)), { once: true });
    });
    const sent = await send(messages, { method: 'POST', cookie: buyer, body: { text: 'Есть ли фильтр в наличии?' } });
    expect(sent.status).toBe(201);
    const message = await sent.json();
    expect(await delivered).toMatchObject({ type: 'chat.message', id: message.id, text: message.text });
    const history = await send(messages, { cookie: seller });
    expect((await history.json()).results).toEqual([expect.objectContaining({ id: message.id })]);
    expect((await send(messages, { cookie: outsider })).status).toBe(404);
  } finally {
    socket.close(1000, 'Test finished');
  }
});

test('exhausted D1 quota returns the public snapshot and identifies unsupported filtered requests', async () => {
  const context = createExecutionContext();
  const brokenDb = { prepare() { throw new Error('D1_ERROR: daily row read limit exceeded'); } };
  const ask = path => worker.fetch(request(path), { ...env, CATALOG: brokenDb }, context);

  const categories = await ask('/store-api/catalog/categories');
  expect(categories.status).toBe(200);
  expect(categories.headers.get('x-catalog-source')).toBe('snapshot');
  expect((await categories.json()).length).toBeGreaterThan(0);

  const products = await ask('/store-api/catalog/products?page_size=2&include_count=false');
  expect(products.headers.get('x-catalog-source')).toBe('snapshot');
  expect(await products.json()).toMatchObject({ results: [expect.any(Object), expect.any(Object)], count: null });

  const facets = await ask('/store-api/catalog/facets?category_id=1');
  expect(facets.status).toBe(503);
  expect(Number(facets.headers.get('retry-after'))).toBeGreaterThan(0);
  expect(await facets.json()).toMatchObject({ error: { code: 'catalog_read_limit' } });
  await waitOnExecutionContext(context);
});
