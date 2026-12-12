CREATE TABLE independent_chat_rooms (
    id INTEGER PRIMARY KEY,
    room_type TEXT NOT NULL CHECK (room_type IN ('seller_customer', 'support')),
    customer_id INTEGER NOT NULL REFERENCES independent_accounts(id),
    product_id INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    UNIQUE(customer_id, room_type, product_id)
);

CREATE TABLE independent_chat_messages (
    id INTEGER PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES independent_chat_rooms(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES independent_accounts(id),
    sender_name TEXT NOT NULL,
    sender_role TEXT NOT NULL,
    text TEXT NOT NULL,
    reply_to_id INTEGER REFERENCES independent_chat_messages(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX independent_chat_history ON independent_chat_messages(room_id, id);

CREATE TABLE independent_chat_room_state (
    room_id INTEGER NOT NULL REFERENCES independent_chat_rooms(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES independent_accounts(id),
    read_position INTEGER NOT NULL DEFAULT 0,
    pinned INTEGER NOT NULL DEFAULT 0,
    hidden INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (room_id, account_id)
) WITHOUT ROWID;
