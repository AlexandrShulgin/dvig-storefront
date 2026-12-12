import { fail } from './accounts.mjs';

const maxSize = 512 * 1024;
const roomBudget = 8 * 1024 * 1024;
const maxContentLength = maxSize + 16 * 1024;

export async function upload(request) {
  const declared = Number(request.headers.get('content-length'));
  if (declared > maxContentLength) return fail(413, 'Вложение на стенде должно быть не больше 512 КБ');
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('multipart/form-data;') || !request.body) {
    return fail(400, 'Ожидается файл multipart/form-data');
  }
  const bytes = new Uint8Array(maxContentLength);
  const reader = request.body.getReader();
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.length > maxContentLength) {
        await reader.cancel();
        return fail(413, 'Вложение на стенде должно быть не больше 512 КБ');
      }
      bytes.set(value, length);
      length += value.length;
    }
    const form = await new Response(bytes.subarray(0, length), {
      headers: { 'content-type': request.headers.get('content-type') },
    }).formData();
    const file = form.get('file');
    const caption = form.get('text');
    const reply = form.get('reply_to_id');
    if (!(file instanceof File) || !file.size) return fail(400, 'Выберите файл');
    if (file.size > maxSize) return fail(413, 'Вложение на стенде должно быть не больше 512 КБ');
    if (caption != null && (typeof caption !== 'string' || caption.length > 4000)) return fail(400, 'Слишком длинная подпись');
    if (reply !== null && (typeof reply !== 'string' || !/^\d+$/.test(reply) || !Number.isSafeInteger(Number(reply)))) {
      return fail(400, 'Некорректный ответ на сообщение');
    }
    const name = Array.from(file.name.toWellFormed().replace(/[\x00-\x1f\x7f\\/]/g, '_')).slice(0, 160).join('') || 'attachment';
    const content = await file.arrayBuffer();
    return { name, content, size: content.byteLength, caption: caption?.trim() ?? '', reply: reply == null ? null : Number(reply), ...classify(content) };
  } catch {
    return fail(400, 'Не удалось прочитать файл');
  }
}

function classify(content) {
  const bytes = new Uint8Array(content, 0, Math.min(16, content.byteLength));
  const sig = String.fromCharCode(...bytes);
  if (sig.startsWith('\x89PNG\r\n\x1a\n')) return { kind: 'image', mime: 'image/png' };
  if (sig.startsWith('\xff\xd8\xff')) return { kind: 'image', mime: 'image/jpeg' };
  if (sig.startsWith('GIF87a') || sig.startsWith('GIF89a')) return { kind: 'image', mime: 'image/gif' };
  if (sig.startsWith('RIFF') && sig.slice(8, 12) === 'WEBP') return { kind: 'image', mime: 'image/webp' };
  if (sig.startsWith('RIFF') && sig.slice(8, 12) === 'WAVE') return { kind: 'audio', mime: 'audio/wav' };
  if (sig.startsWith('OggS')) return { kind: 'audio', mime: 'audio/ogg' };
  if (sig.startsWith('ID3')) return { kind: 'audio', mime: 'audio/mpeg' };
  if (sig.slice(4, 8) === 'ftyp') return { kind: 'video', mime: 'video/mp4' };
  return { kind: 'document', mime: 'application/octet-stream' };
}

export function insertAttachment(db, { roomId, messageId, file, createdAt }) {
  return db.prepare(`
    INSERT INTO independent_chat_attachments (room_id, message_id, name, kind, mime, size, content, created_at)
    VALUES (?1, coalesce(?2, last_insert_rowid()), ?3, ?4, ?5, ?6,
      CASE WHEN (SELECT coalesce(sum(size), 0) FROM independent_chat_attachments WHERE room_id = ?1) + ?6 <= ?7
        THEN ?8 ELSE NULL END, ?9)
    RETURNING id, room_id, message_id, name, kind, mime, size, created_at
  `).bind(roomId, messageId, file.name, file.kind, file.mime, file.size, roomBudget, file.content, createdAt);
}

export function attachment(row) {
  return {
    id: row.id, url: `/api/chat/rooms/${row.room_id}/attachments/${row.id}`,
    original_name: row.name, file_name: row.name, attachment_type: row.kind,
    mime_type: row.mime, file_size: row.size, created_at: row.created_at,
  };
}

export async function download(request, db, roomId, id) {
  const row = await db.prepare(`
    SELECT name, kind, mime, size, content FROM independent_chat_attachments WHERE id = ? AND room_id = ?
  `).bind(id, roomId).first();
  if (!row) return fail(404, 'Вложение не найдено');
  const safeName = encodeURIComponent(row.name).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16));
  const headers = new Headers({
    'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; sandbox", 'cross-origin-resource-policy': 'same-origin',
    'content-type': row.mime, 'content-disposition': `${row.kind === 'document' ? 'attachment' : 'inline'}; filename*=UTF-8''${safeName}`,
    'accept-ranges': 'bytes',
  });
  const bytes = Array.isArray(row.content) ? Uint8Array.from(row.content) : new Uint8Array(row.content);
  const range = request.method === 'GET' ? request.headers.get('range') : null;
  if (range) {
    const parsed = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = parsed?.[1] ? Number(parsed[1]) : Math.max(0, row.size - Number(parsed?.[2]));
    const end = parsed?.[1] && parsed[2] ? Math.min(Number(parsed[2]), row.size - 1) : row.size - 1;
    if (!parsed || (!parsed[1] && !parsed[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
      headers.set('content-range', `bytes */${row.size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('content-range', `bytes ${start}-${end}/${row.size}`);
    headers.set('content-length', String(end - start + 1));
    return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
  }
  headers.set('content-length', String(row.size));
  return new Response(request.method === 'HEAD' ? null : bytes, { headers });
}
