const OFFLINE_CACHE_PREFIX = 'dvig:pwa:';
const OFFLINE_CACHE = OFFLINE_CACHE_PREFIX + 'offline-v2';
const OFFLINE_PAGE = '/fallback.html';

const CDN_TIMEOUT_MS = 10_000;
const CDN_FALLBACKS = new Map([
  ['https://cdn.dvig.su', 's3.dvig.su'],
  ['https://cdn.dvig.ru', 's3.dvig.ru'],
]);

async function fetchWithS3Fallback(request, fallbackUrl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CDN_TIMEOUT_MS);
  try {
    const response = await fetch(request, {
      signal: AbortSignal.any([request.signal, controller.signal]),
    });
    if (response.status < 500) return response;
  } catch (error) {
    if (request.signal.aborted) throw error;
  } finally {
    clearTimeout(timeout);
  }

  const redirect = request.mode === 'no-cors' ? 'follow' : (request.redirect || 'follow');
  try {
    return await fetch(new Request(fallbackUrl, request), { credentials: 'omit', redirect });
  } catch (error) {
    return Response.error();
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(OFFLINE_CACHE);
    await cache.add(new Request(OFFLINE_PAGE, { cache: 'reload' }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const oldCaches = names.filter(name => name.startsWith(OFFLINE_CACHE_PREFIX) && name !== OFFLINE_CACHE);
    await Promise.all(oldCaches.map(name => caches.delete(name)));
    await clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  const fallbackHost = CDN_FALLBACKS.get(url.origin);
  if (fallbackHost && request.method === 'GET' && ['cors', 'no-cors'].includes(request.mode)
      && /^\/(?:static|media)\//.test(url.pathname) && !request.headers.has('Authorization')
      && ![...url.searchParams.keys()].some(key => /^(?:x-amz-|signature$|awsaccesskeyid$)/i.test(key))) {
    url.hostname = fallbackHost;
    event.respondWith(fetchWithS3Fallback(request, url));
    return;
  }

  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin
      || /^\/(?:api|_allauth|admin|accounts)(?:\/|$)/.test(url.pathname)) return;

  event.respondWith((async () => {
    const response = await fetch(request).catch(() => undefined);
    if (response && response.status < 500) return response;
    const fallback = await caches.match(OFFLINE_PAGE, { cacheName: OFFLINE_CACHE });
    return fallback ?? response ?? Response.error();
  })());
});

self.addEventListener('push', (event) => {
  console.log('[SW] Push received:', event);

  let data = {};
  try {
    data = event.data.json();
  } catch {
    console.warn('[SW] Push payload not JSON, using text');
    data = { title: 'Push', body: event.data ? event.data.text() : '' };
  }

  console.log('[SW] Payload:', data);

  const options = {
    body: data.body,
    icon: data.icon || '/icons/userIcon.png',
    badge: data.badge || '/icons/favicon.svg',
    tag: data.tag,
    renotify: data.renotify || false,
    data: {
      url: data.url || '/',
      payload: data
    },
    actions: data.actions || [],
    requireInteraction: true
  };

  if (self.Notification && self.Notification.permission !== 'granted') {
    console.warn('[SW] Push received but notification permission not granted');
    return;
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'Уведомление',
      options
    ).catch(err => console.error('[SW] Notification error:', err))
  );
});

self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification click event:', event);

  event.notification.close();

  const action = event.action;
  const notificationData = event.notification.data || {};

  console.log('[SW] Clicked action:', action);
  console.log('[SW] Notification data:', notificationData);

  if (action === 'approve') {
    console.log('[SW] Approve action triggered');
    event.waitUntil(
      handleBackgroundAction('/api/notifications/approve/', notificationData.payload)
    );
    return;
  }

  if (action === 'deny') {
    console.log('[SW] Deny action triggered');
    event.waitUntil(
      handleBackgroundAction('/api/notifications/deny/', notificationData.payload)
    );
    return;
  }

  if (action === 'open') {
    console.log('[SW] Open action → open window');
    const url = notificationData.url || '/';
    event.waitUntil(openUrl(url));
    return;
  }

  const defaultUrl = notificationData.url || '/';
  event.waitUntil(openUrl(defaultUrl));
});

async function openUrl(url) {
  let targetUrl;
  try {
    targetUrl = new URL(url, self.location.origin).href;
  } catch {
    targetUrl = self.location.origin + '/';
  }

  const windowClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of windowClients) {
    if (client.url === targetUrl && 'focus' in client) {
      return client.focus();
    }
  }
  if (clients.openWindow) {
    return clients.openWindow(targetUrl);
  }
}

async function handleBackgroundAction(url, payload) {
  console.log('[SW] Background request to:', url);

  try {
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' }
    });

    console.log('[SW] Background request OK:', res.status);
  } catch (e) {
    console.warn('[SW] Background request failed, scheduling sync:', e);
    if ('sync' in self.registration) {
      self.registration.sync.register('sync-' + url);
      queuedActions.push({ url, payload });
    }
  }
}

let queuedActions = [];

self.addEventListener('sync', (event) => {
  console.log('[SW] Sync event triggered:', event.tag);

  if (!event.tag.startsWith('sync-')) return;

  event.waitUntil(
    (async () => {
      console.log('[SW] Running queued background tasks...');

      const tasks = [...queuedActions];
      queuedActions = [];

      for (const task of tasks) {
        try {
          await fetch(task.url, {
            method: 'POST',
            body: JSON.stringify(task.payload),
            headers: { 'Content-Type': 'application/json' }
          });
          console.log('[SW] Background sync OK:', task.url);
        } catch (e) {
          console.error('[SW] Background sync FAILED, keeping task:', e);
          queuedActions.push(task);
        }
      }
    })()
  );
});

self.addEventListener('pushsubscriptionchange', (event) => {
  console.log('[SW] Push subscription changed:', event);
});
