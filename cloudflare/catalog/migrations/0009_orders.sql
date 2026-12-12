CREATE TABLE independent_orders (
    id INTEGER PRIMARY KEY,
    checkout_key TEXT NOT NULL UNIQUE,
    account_id INTEGER NOT NULL REFERENCES independent_accounts(id),
    snapshot TEXT NOT NULL CHECK(json_valid(snapshot)),
    status TEXT NOT NULL DEFAULT 'new',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    created_at TEXT NOT NULL,
    canceled_at TEXT
);
CREATE INDEX independent_orders_account ON independent_orders(account_id, id);
