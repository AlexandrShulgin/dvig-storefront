import { DurableObject } from 'cloudflare:workers';
import { accountFor, fail, privateJson, readJson, sameOrigin, testStaffPhone } from './accounts.mjs';
import { attachment, download, insertAttachment, upload } from './chat-attachments.mjs';

const assistantProductMarker = -1;
const seller = { id: 1, name: 'DVIG', slug: 'dvig' };
const role = (user, room) => user.id === room.customer_id ? 'customer'
  : room.room_type === 'support' ? 'support' : 'seller';
const isStaff = user => user.phone === testStaffPhone;

const access = `(r.customer_id = ?1 OR ?2 = 1)`;
const roomSelect = `
  SELECT r.*, CASE WHEN r.room_type = 'support' AND r.product_id = ${assistantProductMarker}
    THEN 'ai' ELSE r.room_type END AS channel, s.read_position, s.pinned, a.first_name || ' ' || a.last_name AS customer_name,
    p.name AS product_name, p.sku, p.price AS product_price
  FROM independent_chat_rooms r
  JOIN independent_accounts a ON a.id = r.customer_id
  LEFT JOIN independent_chat_room_state s ON s.room_id = r.id AND s.account_id = ?1
  LEFT JOIN storefront_products p ON p.id = r.product_id
  WHERE ${access} AND coalesce(s.hidden, 0) = 0
`;
const attachmentList = messageId => `(
  SELECT json_group_array(json_object(
    'id', id, 'room_id', room_id, 'message_id', message_id, 'name', name,
    'kind', kind, 'mime', mime, 'size', size, 'created_at', created_at
  )) FROM independent_chat_attachments WHERE message_id = ${messageId}
)`;
const messageSelect = `
  SELECT m.*, reply.text AS reply_text, reply.sender_id AS reply_sender_id, reply.sender_name AS reply_sender_name,
    ${attachmentList('m.id')} AS files, ${attachmentList('reply.id')} AS reply_files
  FROM independent_chat_messages m LEFT JOIN independent_chat_messages reply ON reply.id = m.reply_to_id
`;

function message(row) {
  const { id, room_id, sender_id, sender_name, sender_role, text, created_at, reply_to_id, reply_text,
    reply_sender_id, reply_sender_name } = row;
  return {
    id, position: id, room_id, sender_id, sender_name, sender_role, kind: 'user', text, created_at,
    attachments: JSON.parse(row.files).map(attachment), reply_to: reply_to_id ? {
      id: reply_to_id, text: reply_text, sender_id: reply_sender_id, sender_name: reply_sender_name,
      attachments: JSON.parse(row.reply_files).map(attachment),
    } : null,
  };
}

function roomData(row) {
  return {
    id: row.id, room_type: row.channel, customer_id: row.customer_id, seller_id: 1, status: 'open',
    customer: { id: row.customer_id, name: row.customer_name }, seller, created_at: row.created_at,
    product_id: row.product_id > 0 ? row.product_id : null, product: row.product_id > 0 ? {
      id: row.product_id, name: row.product_name, price: row.product_price, sku: row.sku,
    } : null,
    is_pinned: Boolean(row.pinned), unread_count: row.unread ?? 0, last_message_at: row.last_at ?? null,
    last_message: row.last_id ? {
      id: row.last_id, position: row.last_id, text: row.last_text, created_at: row.last_at, sender_id: row.last_sender,
      attachments: JSON.parse(row.last_files ?? '[]').map(attachment),
    } : null,
  };
}

function connection(env, accountId) {
  return env.CHAT_CONNECTIONS.get(env.CHAT_CONNECTIONS.idFromName(String(accountId)));
}

export class ChatConnection extends DurableObject {
  async fetch(request) {
    if (new URL(request.url).pathname === '/event') {
      const event = await request.text();
      await Promise.all(this.ctx.getWebSockets().map(async socket => {
        const { cookie, id } = socket.deserializeAttachment();
        const account = await accountFor(new Request('https://chat.invalid', { headers: { cookie } }), this.env.CATALOG);
        if (account?.id !== id) {
          socket.close(1008, 'Session expired');
        } else if (socket.readyState === WebSocket.OPEN) {
          socket.send(event);
        }
      }));
      return new Response(null, { status: 204 });
    }
    const account = await accountFor(request, this.env.CATALOG);
    if (!account) return fail(401, 'Требуется вход');
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ cookie: request.headers.get('cookie'), id: account.id });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(socket, raw) {
    if (typeof raw !== 'string' || raw.length > 200) return;
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    if (data?.type !== 'typing.start' || !Number.isSafeInteger(data.room_id) || data.room_id < 1) return;
    const state = socket.deserializeAttachment();
    const now = Date.now();
    if (now - (state.lastTyping ?? 0) < 4000) return;
    socket.serializeAttachment({ ...state, lastTyping: now });
    const request = new Request('https://chat.invalid', { headers: { cookie: state.cookie } });
    const db = this.env.CATALOG;
    const user = await accountFor(request, db);
    if (user?.id !== state.id) return socket.close(1008, 'Session expired');
    const room = await db.prepare(roomSelect + ' AND r.id = ?3').bind(user.id, Number(isStaff(user)), data.room_id).first();
    if (!room) return;
    await notify(this.env, this.ctx, room, {
      type: 'typing.start', room_id: room.id, user_id: user.id, user_name: `${user.first_name} ${user.last_name}`,
    }, user.id);
  }
}

async function notify(env, context, room, payload, excludeId) {
  const staff = await env.CATALOG.prepare('SELECT id FROM independent_accounts WHERE phone = ?').bind(testStaffPhone).first();
  const recipients = new Set([room.customer_id, staff?.id].filter(Boolean));
  recipients.delete(excludeId);
  context.waitUntil(Promise.all([...recipients].map(id => connection(env, id).fetch('https://chat.invalid/event', {
    method: 'POST', body: JSON.stringify(payload),
  }))).catch(error => console.error('Chat notification failed', error.message)));
}

export async function chatSocket(request, env) {
  if (!sameOrigin(request)) return fail(403, 'Запрещённый источник запроса');
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return fail(426, 'Требуется WebSocket');
  const user = await accountFor(request, env.CATALOG);
  return user ? connection(env, user.id).fetch(request) : fail(401, 'Требуется вход');
}

export async function chat(request, env, context, path) {
  const db = env.CATALOG;
  if (!['GET', 'HEAD'].includes(request.method) && !sameOrigin(request)) return fail(403, 'Запрещённый источник запроса');
  const user = await accountFor(request, db);
  if (!user) return fail(401, 'Требуется вход');
  const staff = Number(isStaff(user));
  const url = new URL(request.url);
  const getRoom = id => db.prepare(roomSelect + ' AND r.id = ?3').bind(user.id, staff, id).first();
  if (path === '/chat/rooms' && request.method === 'GET') {
    const text = (url.searchParams.get('search') ?? '').trim().slice(0, 100);
    const requestedType = url.searchParams.get('type') ?? '';
    const type = requestedType === 'assistant' ? 'ai' : requestedType;
    const rows = await db.prepare(`
      WITH available AS (${roomSelect})
      SELECT a.*, m.id AS last_id, m.created_at AS last_at, m.text AS last_text, m.sender_id AS last_sender,
        ${attachmentList('m.id')} AS last_files,
        (SELECT count(*) FROM independent_chat_messages n WHERE n.room_id = a.id
          AND n.id > coalesce(a.read_position, 0) AND n.sender_id != ?1) AS unread
      FROM available a LEFT JOIN independent_chat_messages m ON m.id = (
        SELECT max(id) FROM independent_chat_messages WHERE room_id = a.id
      )
      WHERE (?3 = '' OR instr(coalesce(a.product_name, ''), ?3) > 0 OR instr(a.customer_name, ?3) > 0
        OR instr(coalesce(m.text, ''), ?3) > 0)
        AND (?4 = '' OR a.channel = ?4)
      ORDER BY a.pinned DESC, m.id DESC, a.id DESC LIMIT 100
    `).bind(user.id, staff, text, type).all();
    return privateJson(rows.results.map(roomData));
  }
  if (path === '/chat/rooms' && request.method === 'POST') {
    const data = await readJson(request);
    const requestedType = data?.room_type ?? data?.type ?? 'seller_customer';
    const type = requestedType === 'assistant' ? 'ai' : requestedType;
    const productId = data?.product_id ?? 0;
    if (!data || !['seller_customer', 'support', 'ai'].includes(type) || data.order_id
        || (data.seller_id && data.seller_id !== 1) || !Number.isSafeInteger(productId) || productId < 0) {
      return fail(400, 'Недопустимый тип чата или товар');
    }
    if (type === 'ai' && productId) return fail(400, 'Недопустимый товар для чата подбора');
    if (productId && !await db.prepare('SELECT id FROM storefront_products WHERE id = ?').bind(productId).first()) {
      return fail(404, 'Товар не найден');
    }
    const storedType = type === 'ai' ? 'support' : type;
    const storedProductId = type === 'ai' ? assistantProductMarker : productId;
    const [, room] = await db.batch([
      db.prepare('INSERT OR IGNORE INTO independent_chat_rooms (room_type,customer_id,product_id,created_at) VALUES (?,?,?,?)')
        .bind(storedType, user.id, storedProductId, new Date().toISOString()),
      db.prepare('SELECT id FROM independent_chat_rooms WHERE room_type = ? AND customer_id = ? AND product_id = ?')
        .bind(storedType, user.id, storedProductId),
      db.prepare(`UPDATE independent_chat_room_state SET hidden = 0 WHERE account_id = ?1 AND room_id = (
        SELECT id FROM independent_chat_rooms WHERE room_type = ?2 AND customer_id = ?1 AND product_id = ?3
      )`).bind(user.id, storedType, storedProductId),
    ]);
    return privateJson(roomData(await getRoom(room.results[0].id)), 201);
  }
  if (path === '/chat/rooms/pins' && request.method === 'PUT') {
    const data = await readJson(request);
    if (!Array.isArray(data?.room_ids) || data.room_ids.length > 50 || !data.room_ids.every(Number.isSafeInteger)) {
      return fail(400, 'Недопустимый список чатов');
    }
    await db.batch([
      db.prepare('UPDATE independent_chat_room_state SET pinned = 0 WHERE account_id = ?').bind(user.id),
      db.prepare(`INSERT INTO independent_chat_room_state (room_id, account_id, pinned)
        SELECT r.id, ?1, 1 FROM independent_chat_rooms r WHERE ${access}
        AND r.id IN (SELECT value FROM json_each(?3))
        ON CONFLICT (room_id, account_id) DO UPDATE SET pinned = 1
      `).bind(user.id, staff, JSON.stringify(data.room_ids)),
    ]);
    return privateJson({});
  }
  const route = /^\/chat\/rooms\/(\d+)(?:\/(messages|read|messages\/attachment|messages\/\d+\/attachments|attachments\/\d+))?$/.exec(path);
  if (!route) return fail(404, 'Не найдено');
  const id = Number(route[1]);
  const room = await getRoom(id);
  if (!room) return fail(404, 'Чат не найден');
  const action = route[2] ?? '';
  if (action.startsWith('attachments/') && ['GET', 'HEAD'].includes(request.method)) {
    return download(request, db, id, Number(action.split('/')[1]));
  }
  const attachTo = /^messages\/(\d+)\/attachments$/.exec(action);
  if (request.method === 'POST' && (action === 'messages/attachment' || attachTo)) {
    const messageId = attachTo ? Number(attachTo[1]) : null;
    if (attachTo && !await db.prepare('SELECT id FROM independent_chat_messages WHERE id = ? AND room_id = ? AND sender_id = ?')
      .bind(messageId, id, user.id).first()) return fail(404, 'Сообщение не найдено');
    const file = await upload(request);
    if (file instanceof Response) return file;
    if (!attachTo && file.reply !== null && !await db.prepare('SELECT id FROM independent_chat_messages WHERE id = ? AND room_id = ?')
      .bind(file.reply, id).first()) return fail(400, 'Сообщение для ответа не найдено');
    const createdAt = new Date().toISOString();
    const insert = insertAttachment(db, { roomId: id, messageId, file, createdAt });
    let saved;
    try {
      if (attachTo) {
        saved = await insert.first();
      } else {
        const [, result] = await db.batch([
          db.prepare(`INSERT INTO independent_chat_messages
            (room_id, sender_id, sender_name, sender_role, text, reply_to_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
            .bind(id, user.id, `${user.first_name} ${user.last_name}`, role(user, room), file.caption, file.reply, createdAt),
          insert,
        ]);
        saved = result.results[0];
      }
    } catch (error) {
      if (String(error.message).includes('independent_chat_attachments.content')) return fail(413, 'В чате закончился лимит вложений');
      throw error;
    }
    const item = message(await db.prepare(messageSelect + ' WHERE m.id = ?').bind(saved.message_id).first());
    await notify(env, context, room, { type: 'chat.message', ...item });
    return privateJson(attachTo ? attachment(saved) : item, 201);
  }
  if (!route[2] && request.method === 'DELETE') {
    await db.prepare(`INSERT INTO independent_chat_room_state (room_id,account_id,hidden) VALUES (?,?,1)
      ON CONFLICT (room_id,account_id) DO UPDATE SET hidden = 1`).bind(id, user.id).run();
    return privateJson({});
  }
  if (route[2] === 'messages' && request.method === 'GET') {
    const before = Number(url.searchParams.get('before_id') ?? Number.MAX_SAFE_INTEGER);
    const limit = Number(url.searchParams.get('limit') ?? 30);
    if (!Number.isSafeInteger(before) || before < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      return fail(400, 'Недопустимые параметры истории');
    }
    const rows = (await db.prepare(messageSelect + ' WHERE m.room_id = ? AND m.id < ? ORDER BY m.id DESC LIMIT ?')
      .bind(id, before, limit + 1).all()).results;
    const results = rows.slice(0, limit).map(message);
    return privateJson({
      results, room_type: room.channel, has_next: rows.length > limit, next_before_id: rows.length > limit ? results.at(-1).id : null,
      read_positions: { [role(user, room)]: room.read_position ?? 0 },
    });
  }
  if (route[2] === 'messages' && request.method === 'POST') {
    const data = await readJson(request);
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    const reply = data?.reply_to_id ?? null;
    if (!text || text.length > 4000 || (reply !== null && !await db.prepare(
      'SELECT id FROM independent_chat_messages WHERE id = ? AND room_id = ?').bind(reply, id).first())) {
      return fail(400, 'Некорректное сообщение');
    }
    const saved = await db.prepare(`INSERT INTO independent_chat_messages
      (room_id, sender_id, sender_name, sender_role, text, reply_to_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, user.id, `${user.first_name} ${user.last_name}`, role(user, room), text, reply, new Date().toISOString()).run();
    const item = message(await db.prepare(messageSelect + ' WHERE m.id = ?').bind(saved.meta.last_row_id).first());
    await notify(env, context, room, { type: 'chat.message', ...item });
    return privateJson(item, 201);
  }
  if (route[2] === 'read' && request.method === 'POST') {
    const requested = Number(url.searchParams.get('last_message_id') ?? Number.MAX_SAFE_INTEGER);
    if (!Number.isSafeInteger(requested) || requested < 1) return fail(400, 'Недопустимый номер сообщения');
    const { position } = await db.prepare('SELECT max(id) AS position FROM independent_chat_messages WHERE room_id = ? AND id <= ?')
      .bind(id, requested).first();
    if (!position) return privateJson({ updated: 0 });
    const update = await db.prepare(`INSERT INTO independent_chat_room_state (room_id,account_id,read_position)
      VALUES (?,?,?) ON CONFLICT (room_id,account_id) DO UPDATE SET read_position = max(read_position, excluded.read_position)
    `).bind(id, user.id, position).run();
    return privateJson({ updated: update.meta.changes });
  }
  return fail(405, 'Метод не поддерживается');
}
