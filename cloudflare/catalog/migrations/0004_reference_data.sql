CREATE TABLE storefront_part_types (
    id INTEGER PRIMARY KEY,
    category_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL,
    slug TEXT NOT NULL,
    category TEXT NOT NULL
);
CREATE INDEX storefront_part_types_category ON storefront_part_types(category_id, name_key);
CREATE INDEX storefront_products_part_type ON storefront_products(part_type_id, id);

CREATE TABLE storefront_cities (
    id INTEGER PRIMARY KEY,
    name_key TEXT NOT NULL,
    search_key TEXT NOT NULL,
    position INTEGER NOT NULL,
    region_id INTEGER,
    country_id INTEGER,
    district_id INTEGER,
    is_capital INTEGER NOT NULL,
    data TEXT NOT NULL
);

CREATE TABLE storefront_facet_groups (
    category_id INTEGER,
    brand_id INTEGER,
    part_type_id INTEGER,
    in_stock INTEGER NOT NULL,
    is_used INTEGER NOT NULL,
    is_original INTEGER,
    count INTEGER NOT NULL,
    min_price INTEGER,
    max_price INTEGER
);
CREATE INDEX storefront_facet_groups_category ON storefront_facet_groups(category_id);
