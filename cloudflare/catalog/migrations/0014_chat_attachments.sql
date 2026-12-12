CREATE TABLE independent_chat_attachments (
    id INTEGER PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES independent_chat_rooms(id) ON DELETE CASCADE,
    message_id INTEGER NOT NULL REFERENCES independent_chat_messages(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('image', 'audio', 'video', 'document')),
    mime TEXT NOT NULL,
    size INTEGER NOT NULL CHECK(size BETWEEN 1 AND 524288),
    content BLOB NOT NULL CHECK(length(content) = size),
    created_at TEXT NOT NULL
);
CREATE INDEX independent_chat_attachments_message ON independent_chat_attachments(message_id, id);
CREATE INDEX independent_chat_attachments_room ON independent_chat_attachments(room_id, size);
