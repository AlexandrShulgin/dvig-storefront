import { devices, expect, test, type Page } from '@playwright/test';

const productName = 'Тестовый масляный фильтр';
const storefrontOrigin = 'http://127.0.0.1:8787';

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem('cookie_consent', 'true'));
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:8787(?:\/|$))/, route => route.abort());
});

test.describe('desktop category showcase', () => {
  test.use({
    userAgent: devices['Desktop Chrome'].userAgent,
    viewport: { width: 1440, height: 900 },
    isMobile: false,
    hasTouch: false,
  });

  test('category tiles use separate text and full-resolution illustrations', async ({ page }) => {
    await page.goto('/');
    const tile = page.getByRole('link', { name: 'Двигатель', exact: true });
    await expect(tile.getByText('Двигатель', { exact: true })).toBeVisible();
    const image = tile.locator('img');
    await expect(image).toHaveAttribute('src', '/images/catalog/engine.png');
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(208);
    await expect(page.getByRole('button', { name: 'Все категории', exact: true })).toBeVisible();
  });

  test('recommendations use the home product grid and the cart has one city picker', async ({ page }) => {
    const readGrid = async (title: string) => {
      const block = page.getByRole('heading', { name: title, exact: true }).locator('../..');
      await expect(block.getByText(productName, { exact: true })).toBeVisible();
      const grid = block.locator(':scope > div').nth(1);
      const readDimensions = () => grid.evaluate(node => ({
        columns: getComputedStyle(node).gridTemplateColumns,
        gap: getComputedStyle(node).columnGap,
        imageHeight: node.querySelector('img')?.getBoundingClientRect().height ?? 0,
      }));
      await expect.poll(async () => (await readDimensions()).imageHeight).toBeGreaterThan(0);
      return readDimensions();
    };

    for (const width of [1440, 1150]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const home = await readGrid('Рекомендации');
      expect(home.columns.split(' ')).toHaveLength(width === 1440 ? 5 : 4);
      await page.goto('/cart');
      await expect(page.getByRole('heading', { name: 'В корзине пусто' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Екатеринбург', exact: true })).toHaveCount(1);
      expect(await readGrid('Может быть интересно')).toEqual(home);
      if (width === 1440) {
        for (const route of ['/favorites', '/orders', '/my/returns']) {
          if (route === '/my/returns') await login(page, '+70000000044');
          await page.goto(route);
          expect(await readGrid('Может быть интересно'), route).toEqual(home);
        }
        await page.goto('/cart');
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('main').getByRole('button', { name: 'Екатеринбург', exact: true })).toBeVisible();
  });

  test('desktop shop shows its cover, products and company details', async ({ page }) => {
    await page.goto('/shop/1');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'DVIG', exact: true })).toBeVisible();
    await expect(main.getByPlaceholder('Найти в магазине')).toBeVisible();
    const cover = main.getByRole('img', { name: 'DVIG', exact: true }).first();
    await expect.poll(() => cover.evaluate(node => node.getBoundingClientRect().width)).toBeGreaterThan(450);
    const product = main.getByText(productName, { exact: true });
    await expect(product).toBeVisible();
    const searchResponse = page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.pathname.endsWith('/catalog/products/search') && url.searchParams.get('query') === 'TEST-DVIG';
    });
    await main.getByPlaceholder('Найти в магазине').fill('TEST-DVIG');
    expect((await searchResponse).ok()).toBe(true);
    await expect(product).toBeVisible();
    await main.getByRole('button', { name: 'О компании', exact: true }).click();
    await expect(main.getByRole('heading', { name: 'Юридическая информация' })).toBeVisible();
    await main.getByRole('button', { name: 'Отзывы', exact: true }).click();
    await expect(main.getByRole('heading', { name: 'Отзывов пока нет' })).toBeVisible();
    await main.getByRole('button', { name: 'В избранное', exact: true }).click();
    const unfollow = main.getByRole('button', { name: 'Удалить магазин из избранного' });
    await expect(unfollow).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(unfollow).toHaveAttribute('aria-pressed', 'true');
  });

  test('desktop restores a saved product chat after refresh and a fresh login', async ({ page }) => {
    await login(page, '+70000000037');
    await page.goto('/product/test-oil-filter-100');
    const createdRoom = page.waitForResponse(response =>
      response.url().endsWith('/api/chat/rooms') && response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Написать', exact: true }).click();
    const room = await createdRoom;
    expect(room.status()).toBe(201);
    expect(await room.json()).toMatchObject({ product_id: 100 });
    await expect(page.getByPlaceholder('Сообщение', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/product\/test-oil-filter-100\?chat_id=\d+$/);
    const chat = page.getByRole('button', { name: 'Закрыть чат' }).locator('..');
    await expect(chat.getByText('Нет сообщений', { exact: true })).toBeVisible();
    const prompt = chat.getByRole('button', { name: 'Где можно посмотреть?', exact: true });
    await prompt.click();
    const input = chat.getByPlaceholder('Сообщение', { exact: true });
    await expect(input).not.toHaveValue('');
    const message = await input.inputValue();
    const sent = page.waitForResponse(response => response.url().endsWith('/messages') && response.request().method() === 'POST');
    await chat.getByRole('button', { name: 'Отправить сообщение', exact: true }).click();
    expect((await sent).status()).toBe(201);
    await expect(chat.getByText(message, { exact: true }).last()).toBeVisible();
    await expect(prompt).toHaveCount(0);

    const chatUrl = page.url();
    await page.reload();
    await expect(chat.getByText(message, { exact: true }).last()).toBeVisible();
    const logout = await page.request.delete('/_allauth/browser/v1/auth/session', {
      headers: { origin: storefrontOrigin },
    });
    expect(logout.status()).toBe(401);
    expect((await page.request.get('/api/user/me')).status()).toBe(401);
    await login(page, '+70000000037');
    await page.goto(chatUrl);
    await expect(chat.getByText(message, { exact: true }).last()).toBeVisible();

    await page.route(/\/api\/chat\/rooms\/\d+\/messages$/, async route => {
      if (route.request().method() === 'POST') await route.fulfill({ status: 503, json: { error: 'Unavailable' } });
      else await route.continue();
    });
    const text = 'Черновик для повторной отправки';
    await input.fill(text);
    await chat.getByRole('button', { name: 'Отправить сообщение', exact: true }).click();
    await expect(chat.getByRole('alert')).toHaveText('Сообщение не отправилось. Попробуйте ещё раз.');
    await expect(input).toHaveValue(text);
  });

  test('assistant starts its own saved conversation when there is already a product chat', async ({ page }) => {
    await login(page, '+70000000040');
    const productRoom = await page.request.post('/api/chat/rooms', {
      headers: { origin: storefrontOrigin }, data: { product_id: 100 },
    });
    expect(productRoom.status()).toBe(201);
    const { id: productRoomId } = await productRoom.json();

    await page.goto('/chat/assistant');
    const chat = page.getByRole('button', { name: 'Закрыть чат' }).locator('..');
    const message = 'Подбор детали по артикулу TEST-DVIG-100';
    await chat.getByPlaceholder('Сообщение', { exact: true }).fill(message);
    const sent = page.waitForResponse(response => response.url().endsWith('/messages') && response.request().method() === 'POST');
    await chat.getByRole('button', { name: 'Отправить сообщение', exact: true }).click();
    const response = await sent;
    expect(response.status()).toBe(201);
    const { room_id: assistantRoomId } = await response.json();
    expect(assistantRoomId).not.toBe(productRoomId);
    await expect(page).toHaveURL(new RegExp(`chat_id=${assistantRoomId}$`));
    await page.reload();
    await expect(chat.locator('[data-message-bubble="true"]').filter({ hasText: message })).toBeVisible();

    const rooms = await page.request.get('/api/chat/rooms?type=ai');
    expect(await rooms.json()).toEqual([expect.objectContaining({ id: assistantRoomId, room_type: 'ai' })]);
    const unrelated = await page.request.get(`/api/chat/rooms/${productRoomId}/messages`);
    expect(await unrelated.json()).toMatchObject({ results: [] });
  });

  test('seller chat from order details opens the conversation for the ordered product', async ({ page }) => {
    await login(page, '+70000000039');
    const csrf = await page.request.get('/api/system/csrf');
    const { csrfToken } = await csrf.json();
    const headers = { origin: storefrontOrigin, 'x-csrftoken': csrfToken };
    const cart = await page.request.post('/api/user/cart/items', { headers, data: { stock_item_id: 101, quantity: 1 } });
    expect(cart.ok()).toBe(true);
    const checkout = await page.request.post('/api/orders/checkout', {
      headers, data: { city_id: 2, delivery_method: 'pickup_point', expected_total: 1200 },
    });
    expect(checkout.status()).toBe(201);
    const { orders: [order] } = await checkout.json();
    await page.goto(`/my/orders/${order.id}`);
    await expect(page.getByRole('heading', { name: 'Товары в заказе' })).toBeVisible();
    const createdRoom = page.waitForResponse(response =>
      response.url().endsWith('/api/chat/rooms') && response.request().method() === 'POST',
    );
    await expect(page.getByRole('main').getByRole('button', { name: 'Назад', exact: true })).toHaveCount(0);
    await page.getByRole('complementary', { name: 'Действия по заказу' }).getByRole('button', { name: 'Написать продавцу', exact: true }).click();
    const room = await createdRoom;
    expect(room.status()).toBe(201);
    expect(await room.json()).toMatchObject({ product_id: 100 });
    await expect(page.getByPlaceholder('Сообщение', { exact: true })).toBeVisible();
  });

  test('viewed products fill the desktop history grid and can be cleared', async ({ page }) => {
    await login(page, '+70000000038');
    await page.goto('/product/test-oil-filter-100');
    await expect(page.getByRole('heading', { name: productName })).toBeVisible();
    await page.goto('/search-history');
    const card = page.getByText(productName, { exact: true });
    await expect(card).toBeVisible();
    await expect(page.getByRole('heading', { name: 'История просмотров' })).toBeVisible();
    await page.getByRole('button', { name: 'Очистить историю' }).click();
    await expect(page.getByRole('link', { name: 'Перейти в каталог' })).toBeVisible();
    await page.reload();
    await expect(card).toHaveCount(0);
  });

  test('opening checkout without items offers a way back to the cart', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByRole('heading', { name: 'Оформление заказа' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Оплатить онлайн' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Перейти в корзину' }).click();
    await expect(page.getByRole('heading', { name: 'В корзине пусто' })).toBeVisible();
  });

  test('guest favorites survive reload without sending account mutations', async ({ page }) => {
    const accountFavorites: string[] = [];
    page.on('request', request => {
      if (new URL(request.url()).pathname.startsWith('/api/user/favorites')) {
        accountFavorites.push(request.method());
      }
    });

    await page.goto('/product/test-oil-filter-100');
    await page.getByRole('button', { name: 'В избранное', exact: true }).click();
    await expect(page.getByRole('button', { name: 'В избранном', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button', { name: 'В избранном', exact: true })).toBeVisible();

    await page.goto('/favorites');
    const favorites = page.getByRole('heading', { name: 'Избранное', exact: true }).locator('../..');
    await expect(favorites.getByText(productName, { exact: true })).toBeVisible();
    await page.goto('/product/test-oil-filter-100');
    await page.getByRole('button', { name: 'В избранном', exact: true }).click();
    await expect(page.getByRole('button', { name: 'В избранное', exact: true })).toBeVisible();
    expect(accountFavorites).toEqual([]);
  });

  test('desktop guest signs in with a demo PIN, saves a favorite and sees the cart summary', async ({ page }) => {
    await page.goto('/my');
    await page.getByRole('textbox', { name: 'Номер телефона' }).fill('8231231233');
    await expect(page.getByText('Демо-режим. Введите 0000')).toBeVisible();
    await expect.poll(async () => (await page.context().cookies()).some(cookie => cookie.name === '__Host-dvig_challenge')).toBe(true);
    await page.getByRole('textbox', { name: 'Код подтверждения' }).fill('0000');
    await expect(page.getByRole('heading', { name: 'Регистрация' })).toBeVisible();
    await page.getByPlaceholder('Имя', { exact: true }).fill('Тест');
    await page.getByPlaceholder('Фамилия', { exact: true }).fill('Покупатель');
    const registered = page.waitForResponse(response => response.url().endsWith('/phone/register') && response.ok());
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
    await registered;

    await page.goto('/product/test-oil-filter-100');
    await expect(page.getByRole('heading', { name: productName })).toBeVisible();
    await expect(page.getByRole('banner').getByText('Тест', { exact: true })).toBeVisible();
    const favorite = page.waitForResponse(response => response.url().includes('/api/user/favorites/items') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'В избранное', exact: true }).click();
    expect((await favorite).status()).toBe(200);

    const saved = page.waitForResponse(response => response.url().includes('/api/user/cart/items') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'В корзину', exact: true }).click();
    expect((await saved).status()).toBe(200);
    await page.goto('/cart');
    await expect(page.getByRole('heading', { name: 'Корзина' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Итог заказа' })).toBeVisible();
    await expect(page.getByText(productName, { exact: true })).toBeVisible();
  });
});

async function login(page: Page, phone: string) {
  const auth = '/_allauth/browser/v1/auth/phone/';
  const options = { headers: { origin: storefrontOrigin } };
  const start = await page.request.post(auth + 'start', { ...options, data: { phone } });
  expect(start.status()).toBe(200);
  const confirm = await page.request.post(auth + 'confirm', { ...options, data: { code: '0000' } });
  expect(confirm.status()).toBe(200);
  if ((await confirm.json()).status === 'registration_required') {
    const register = await page.request.post(auth + 'register', {
      ...options, data: { first_name: 'Тест', last_name: 'Покупатель' },
    });
    expect(register.status()).toBe(200);
  }
  const user = await page.request.get('/api/user/me');
  expect(user.status()).toBe(200);
}

for (const width of [390, 480, 768, 1024]) {
  test(`mobile navigation and sort sheet fill the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/catalog');
    const menu = page.getByRole('navigation', { name: 'Мобильная навигация' });
    await expect(menu).toBeVisible();
    const wrapper = menu.locator('..');
    await expect.poll(async () => Math.round((await wrapper.boundingBox())?.width ?? 0)).toBe(width);

    await page.getByRole('button', { name: 'Сортировка' }).click();
    const sheet = page.getByRole('dialog', { name: 'Показать сначала' }).locator(':scope > div').first();
    await expect(sheet).toBeVisible();
    await expect.poll(async () => {
      const bounds = await sheet.boundingBox();
      return bounds && { x: Math.round(bounds.x), width: Math.round(bounds.width) };
    }).toEqual({ x: 0, width });
  });
}

test('a buyer adds an offer from the product card and enters checkout with the selected item', async ({ page }) => {
  await login(page, '+70000000031');
  await page.goto('/product/test-oil-filter-100');
  await expect(page.getByRole('heading', { name: productName })).toBeVisible();

  const saved = page.waitForResponse(response => response.url().includes('/api/user/cart/items') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'В корзину', exact: true }).click();
  expect((await saved).ok()).toBe(true);

  await page.goto('/cart');
  await expect(page.getByText(productName, { exact: true })).toBeVisible();
  const selected = page.getByRole('button', { name: 'Выбрать товар' });
  if (await selected.getAttribute('aria-pressed') !== 'true') await selected.click();
  await page.getByRole('button', { name: 'К оформлению', exact: true }).click();
  await expect(page).toHaveURL(/\/checkout\?/);
  await expect(page.getByRole('heading', { name: 'Оформление' })).toBeVisible();
  await expect(page.getByText(productName, { exact: true })).toBeVisible();
});

test('a buyer sends a chat message and still sees it after reloading the room', async ({ page }) => {
  await login(page, '+70000000032');
  await page.goto('/product/test-oil-filter-100');
  const createdRoom = page.waitForResponse(response =>
    response.url().endsWith('/api/chat/rooms') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Написать', exact: true }).click();
  const room = await createdRoom;
  expect(room.status()).toBe(201);
  const { id, product_id } = await room.json();
  expect(product_id).toBe(100);
  await expect(page).toHaveURL(new RegExp(`/chat/${id}$`));
  await page.goto('/chat');
  await page.getByText('Нет сообщений', { exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/chat/${id}$`));
  const prompt = page.getByRole('button', { name: 'Проверите совместимость?', exact: true });
  await expect(prompt).toBeVisible();
  const text = 'Фильтр можно забрать сегодня?';
  await page.getByPlaceholder('Сообщение', { exact: true }).fill(text);
  const sent = page.waitForResponse(response =>
    response.url().includes(`/api/chat/rooms/${id}/messages`) && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Отправить сообщение', exact: true }).click();
  const saved = await sent;
  expect(saved.status()).toBe(201);
  expect(await saved.json()).toMatchObject({ text });
  const message = page.getByText(text);
  await expect(message).toBeVisible();
  await expect(prompt).toHaveCount(0);
  await page.reload();
  await expect(message).toBeVisible();
});

test('mobile guest returns to the product chat after demo registration', async ({ page }) => {
  await page.goto('/product/test-oil-filter-100');
  await page.getByRole('button', { name: 'Написать', exact: true }).click();
  await page.getByPlaceholder('+7 (000) 000-00-00', { exact: true }).fill('8231231235');
  await expect(page.getByText('Демо-режим. Введите 0000')).toBeVisible();
  await page.locator('input[autocomplete="one-time-code"]').fill('1234');
  await page.getByPlaceholder('Имя', { exact: true }).fill('Тест');
  await page.getByPlaceholder('Фамилия', { exact: true }).fill('Покупатель');
  const createdRoom = page.waitForResponse(response =>
    response.url().endsWith('/api/chat/rooms') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
  const room = await createdRoom;
  expect(room.status()).toBe(201);
  expect(await room.json()).toMatchObject({ product_id: 100 });
  await expect(page).toHaveURL(/\/chat\/\d+$/);
});
