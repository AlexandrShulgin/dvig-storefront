import { readCity } from './reference.mjs';

const sessionCookie = '__Host-dvig_session';
const challengeCookie = '__Host-dvig_challenge';
const csrfCookie = '__Host-dvig_csrf';
const sessionLifetime = 7 * 86400;
const challengeLifetime = 600;
export const testStaffPhone = '+70000000001';
const buyerAccountForStaffNumber = `buyer:${testStaffPhone}`;
const testPhonePattern = /^\+7000000\d{4}$/;
const demoPhonePattern = /^\+7\d{10}$/;

export function privateJson(payload, status = 200, cookies = []) {
  const headers = new Headers({ 'cache-control': 'private, no-store' });
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  return Response.json(payload, { status, headers });
}

export const fail = (status, message) => privateJson({ error: { message } }, status);
export const unixTime = () => Math.floor(Date.now() / 1000);

function cookie(name, value, lifetime) {
  return `${name}=${value}; Path=/; Max-Age=${lifetime}; Secure; HttpOnly; SameSite=Strict`;
}

function token(request, name) {
  const entry = request.headers.get('cookie')?.split(';').map(value => value.trim())
    .find(value => value.startsWith(name + '='));
  const raw = entry?.slice(name.length + 1);
  return raw && /^[a-f0-9]{64}$/.test(raw) ? raw : null;
}

async function hash(raw) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))),
    byte => byte.toString(16).padStart(2, '0')).join('');
}

function issueToken() {
  return crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
}

export async function accountFor(request, db) {
  const raw = token(request, sessionCookie);
  if (!raw) return null;
  return db.prepare(`
    SELECT a.* FROM independent_accounts a JOIN independent_sessions s ON a.id = s.account_id
    WHERE s.token_hash = ? AND s.expires_at > ?
  `).bind(await hash(raw), unixTime()).first();
}

export async function readJson(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null;
  if (Number(request.headers.get('content-length')) > 32768 || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 32768) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export function sameOrigin(request) {
  return request.headers.get('origin') === new URL(request.url).origin;
}

export function csrfToken(request) {
  const existing = token(request, csrfCookie);
  if (existing) return privateJson({ csrfToken: existing });
  const value = issueToken();
  return privateJson({ csrfToken: value }, 200, [cookie(csrfCookie, value, sessionLifetime)]);
}

export function hasCsrfToken(request) {
  const value = token(request, csrfCookie);
  return value !== null && request.headers.get('x-csrftoken') === value;
}

export async function profile(db, user) {
  const { id, phone, first_name, last_name, city_id } = user;
  return {
    id, phone: phone === buyerAccountForStaffNumber ? testStaffPhone : phone,
    first_name, last_name, city_id, city: city_id ? await readCity(db, city_id) : null,
    full_name: `${first_name} ${last_name}`, email: '', username: `test-${id}`, avatar: null,
    is_active: true, is_verified: true, is_staff: false, is_superuser: false,
  };
}

async function startSession(db, user, challenge, request) {
  const raw = issueToken();
  const previous = token(request, sessionCookie);
  const now = unixTime();
  const create = db.prepare(`
    INSERT INTO independent_sessions
    SELECT ?1, ?2, ?3 FROM independent_phone_challenges
    WHERE token_hash = ?4 AND verified = 1 AND expires_at > ?5
  `).bind(await hash(raw), user.id, now + sessionLifetime, challenge, now);
  const clear = db.prepare('DELETE FROM independent_phone_challenges WHERE token_hash = ?').bind(challenge);
  const [created] = await db.batch(previous ? [
    create,
    db.prepare(`DELETE FROM independent_sessions WHERE token_hash = ?1
      AND EXISTS (SELECT 1 FROM independent_phone_challenges WHERE token_hash = ?2 AND verified = 1 AND expires_at > ?3)`)
      .bind(await hash(previous), challenge, now),
    clear,
  ] : [create, clear]);
  if (!created.meta.changes) return fail(409, 'Срок подтверждения истёк');
  return privateJson({ status: 'verified', data: { user: await profile(db, user) } }, 200, [
    cookie(sessionCookie, raw, sessionLifetime), cookie(challengeCookie, '', 0),
  ]);
}

export async function auth(request, env, action) {
  const db = env.CATALOG;
  if (action === 'session' && request.method === 'GET') {
    const user = await accountFor(request, db);
    return user ? privateJson({ status: 200, data: { user: await profile(env.CATALOG, user) }, meta: { is_authenticated: true } })
      : privateJson({ status: 401, data: { flows: [] }, meta: { is_authenticated: false } }, 401);
  }
  if (request.method !== 'GET' && !sameOrigin(request)) return fail(403, 'Запрещённый источник запроса');
  if (action === 'session' && request.method === 'DELETE') {
    const raw = token(request, sessionCookie);
    if (raw) await db.prepare('DELETE FROM independent_sessions WHERE token_hash = ?').bind(await hash(raw)).run();
    return privateJson({ status: 401 }, 401, [cookie(sessionCookie, '', 0), cookie(challengeCookie, '', 0)]);
  }
  const demo = env.DEMO_PHONE_AUTH === 'true';
  if (!demo && !/^\d{6}$/.test(env.TEST_PHONE_CODE ?? '')) return fail(503, 'Вход на стенд отключён');
  const jar = token(request, challengeCookie);
  const now = unixTime();
  if (action === 'phone/start' && request.method === 'POST') {
    const data = await readJson(request);
    const phone = data?.phone;
    if (typeof phone !== 'string' || !(demo ? demoPhonePattern : testPhonePattern).test(phone)) {
      return fail(400, demo ? 'Введите номер в формате +7 и 10 цифр' : 'Используйте номер +7 (000) 000-XX-XX');
    }
    const accountPhone = phone === testStaffPhone ? buyerAccountForStaffNumber : phone;
    const client = request.headers.get('cf-connecting-ip') ?? 'local';
    const bucket = Math.floor(now / 900);
    const rate = await db.prepare(`
      INSERT INTO independent_auth_limits VALUES (?1, ?2, 1)
      ON CONFLICT (client_hash) DO UPDATE SET window = excluded.window,
        count = CASE WHEN independent_auth_limits.window = excluded.window THEN count + 1 ELSE 1 END
      WHERE independent_auth_limits.window != excluded.window OR count < 10
    `).bind(await hash(client + (env.TEST_PHONE_CODE ?? ':demo')), bucket).run();
    if (!rate.meta.changes) return fail(429, 'Слишком много попыток. Попробуйте позже');
    const raw = issueToken();
    const insert = db.prepare('INSERT INTO independent_phone_challenges (token_hash, phone, expires_at) VALUES (?, ?, ?)')
      .bind(await hash(raw), accountPhone, now + challengeLifetime);
    if (jar) await db.batch([db.prepare('DELETE FROM independent_phone_challenges WHERE token_hash = ?').bind(await hash(jar)), insert]);
    else await insert.run();
    return privateJson({ status: 'code_required', demo, code_length: demo ? 4 : 6 }, 200, [cookie(challengeCookie, raw, challengeLifetime)]);
  }
  if (!jar) return privateJson({ status: 'expired' }, 409);
  const challenge = await hash(jar);
  const row = await db.prepare('SELECT * FROM independent_phone_challenges WHERE token_hash = ? AND expires_at > ?')
    .bind(challenge, now).first();
  if (!row || row.attempts >= 5 || row.phone === testStaffPhone ||
    (!demo && row.phone !== buyerAccountForStaffNumber && !testPhonePattern.test(row.phone))) {
    return privateJson({ status: 'expired' }, 409);
  }
  if (action === 'phone/status' && request.method === 'GET') {
    return privateJson({ status: row.verified ? 'registration_required' : 'code_required' });
  }
  if (action === 'phone/confirm' && request.method === 'POST') {
    const data = await readJson(request);
    const validCode = demo
      ? typeof data?.code === 'string' && /^\d{4}$/.test(data.code)
      : data?.code === env.TEST_PHONE_CODE;
    if (!row.verified && !validCode) {
      await db.prepare('UPDATE independent_phone_challenges SET attempts = attempts + 1 WHERE token_hash = ? AND verified = 0')
        .bind(challenge).run();
      return fail(400, 'Неверный код подтверждения');
    }
    const verified = row.verified || (await db.prepare(`
      UPDATE independent_phone_challenges SET verified = 1
      WHERE token_hash = ? AND verified = 0 AND attempts < 5 AND expires_at > ?
    `).bind(challenge, now).run()).meta.changes;
    if (!verified) return privateJson({ status: 'expired' }, 409);
    const user = await db.prepare('SELECT * FROM independent_accounts WHERE phone = ?').bind(row.phone).first();
    return user ? startSession(db, user, challenge, request) : privateJson({ status: 'registration_required' });
  }
  if (action === 'phone/register' && request.method === 'POST' && row.verified) {
    const data = await readJson(request);
    const name = key => typeof data?.[key] === 'string' ? data[key].trim() : '';
    const first = name('first_name');
    const last = name('last_name');
    if (!first || !last || first.length > 80 || last.length > 80) return fail(400, 'Укажите имя и фамилию');
    await db.prepare(`
      INSERT OR IGNORE INTO independent_accounts (phone, first_name, last_name)
      SELECT phone, ?1, ?2 FROM independent_phone_challenges WHERE token_hash = ?3 AND verified = 1 AND expires_at > ?4
    `).bind(first, last, challenge, now).run();
    const user = await db.prepare('SELECT * FROM independent_accounts WHERE phone = ?').bind(row.phone).first();
    return user ? startSession(db, user, challenge, request) : fail(409, 'Срок подтверждения истёк');
  }
  return fail(404, 'Не найдено');
}
