CREATE TABLE catalog_demo_snapshot (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    day TEXT NOT NULL,
    offers TEXT NOT NULL CHECK (json_valid(offers))
);
