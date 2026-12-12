CREATE TABLE storefront_vehicle_samples (
    slot INTEGER PRIMARY KEY,
    mark_id INTEGER NOT NULL,
    model_id INTEGER NOT NULL,
    generation_id INTEGER NOT NULL,
    body_id INTEGER NOT NULL,
    engine_id INTEGER NOT NULL,
    modification_id INTEGER NOT NULL,
    data TEXT NOT NULL CHECK(json_valid(data))
);

CREATE INDEX storefront_products_vehicle_slot ON storefront_products(id % 16);
CREATE INDEX storefront_products_demo_grade ON storefront_products(id % 3);

CREATE TABLE storefront_product_details (
    product_id INTEGER PRIMARY KEY REFERENCES storefront_products(id),
    description TEXT,
    attributes TEXT NOT NULL CHECK(json_valid(attributes)),
    fitments TEXT NOT NULL CHECK(json_valid(fitments))
);

CREATE TABLE storefront_warehouses (
    id INTEGER PRIMARY KEY,
    city_id INTEGER,
    name TEXT NOT NULL,
    address TEXT,
    supplier_code TEXT,
    is_demo INTEGER NOT NULL CHECK(is_demo IN (0, 1))
);

CREATE TABLE storefront_stock_items (
    id INTEGER PRIMARY KEY,
    source_id INTEGER NOT NULL UNIQUE,
    product_id INTEGER NOT NULL REFERENCES storefront_products(id),
    warehouse_id INTEGER NOT NULL REFERENCES storefront_warehouses(id),
    price INTEGER NOT NULL CHECK(price >= 0),
    old_price INTEGER,
    available_qty INTEGER NOT NULL CHECK(available_qty >= 0)
);
CREATE INDEX storefront_stock_product ON storefront_stock_items(product_id, price, id);

CREATE VIEW storefront_offers AS
SELECT s.id, s.product_id, s.warehouse_id, s.price, s.old_price, s.available_qty
FROM storefront_stock_items s
UNION ALL
SELECT p.id, p.id, -(1 + p.id % 5), p.price, NULL, 1
FROM storefront_products p
WHERE p.in_stock = 1 AND p.price > 0
  AND NOT EXISTS (SELECT 1 FROM storefront_stock_items s WHERE s.product_id = p.id);
