UPDATE OR IGNORE independent_cart_offers AS c
SET stock_item_id = (
    SELECT s.id FROM storefront_stock_items s
    WHERE s.product_id = c.stock_item_id AND s.available_qty >= c.quantity AND s.price > 0
    ORDER BY s.price, s.id LIMIT 1
)
WHERE EXISTS (
    SELECT 1 FROM storefront_stock_items s
    WHERE s.product_id = c.stock_item_id AND s.available_qty >= c.quantity AND s.price > 0
);
