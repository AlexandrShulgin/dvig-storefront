CREATE TABLE independent_cart_offers (
    account_id INTEGER NOT NULL REFERENCES independent_accounts(id) ON DELETE CASCADE,
    stock_item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 999),
    PRIMARY KEY (account_id, stock_item_id)
) WITHOUT ROWID;

INSERT INTO independent_cart_offers SELECT account_id, product_id, quantity FROM independent_cart_items;
