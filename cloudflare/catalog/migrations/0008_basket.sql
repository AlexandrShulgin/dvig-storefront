CREATE TABLE independent_cart_items (
    account_id INTEGER NOT NULL REFERENCES independent_accounts(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES storefront_products(id),
    quantity INTEGER NOT NULL CHECK(quantity = 1),
    PRIMARY KEY (account_id, product_id)
) WITHOUT ROWID;

CREATE TABLE independent_favorites (
    account_id INTEGER NOT NULL REFERENCES independent_accounts(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES storefront_products(id),
    created_at TEXT NOT NULL,
    PRIMARY KEY (account_id, product_id)
) WITHOUT ROWID;
