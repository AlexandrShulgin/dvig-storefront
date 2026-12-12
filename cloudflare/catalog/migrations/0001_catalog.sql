CREATE TABLE shatem_import (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    etag TEXT,
    staging TEXT,
    published TEXT,
    byte_offset INTEGER NOT NULL DEFAULT 0,
    headers TEXT,
    error TEXT,
    published_at TEXT,
    published_count INTEGER NOT NULL DEFAULT 0
);

INSERT INTO shatem_import (id) VALUES (1);

CREATE TABLE shatem_snapshots (id TEXT PRIMARY KEY) WITHOUT ROWID;

CREATE TABLE shatem_items (
    snapshot TEXT NOT NULL REFERENCES shatem_snapshots(id),
    brand TEXT NOT NULL,
    article TEXT NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    quantity_type TEXT NOT NULL,
    minimum_order_quantity INTEGER NOT NULL,
    price_units INTEGER NOT NULL,
    occurrences INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (snapshot, brand, article)
) WITHOUT ROWID;

CREATE INDEX shatem_items_article ON shatem_items (snapshot, article, brand);
