CREATE TABLE storefront_products (
    id INTEGER PRIMARY KEY,
    sku TEXT NOT NULL,
    sku_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL,
    slug TEXT NOT NULL,
    brand_id INTEGER,
    category_id INTEGER,
    part_type_id INTEGER,
    price INTEGER,
    in_stock INTEGER NOT NULL,
    is_used INTEGER NOT NULL,
    is_original INTEGER
);

CREATE INDEX storefront_products_name ON storefront_products(name_key);
CREATE INDEX storefront_products_category ON storefront_products(category_id, id);
CREATE INDEX storefront_products_brand ON storefront_products(brand_id, id);
CREATE INDEX storefront_products_price ON storefront_products(price, id);

CREATE TABLE storefront_brands (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL
);

CREATE TABLE storefront_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
) WITHOUT ROWID;
