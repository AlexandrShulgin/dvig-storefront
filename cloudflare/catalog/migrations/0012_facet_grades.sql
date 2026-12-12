ALTER TABLE storefront_facet_groups ADD COLUMN grade INTEGER;

DELETE FROM storefront_facet_groups;

INSERT INTO storefront_facet_groups (category_id, brand_id, part_type_id, in_stock, is_used,
    is_original, count, min_price, max_price, grade)
SELECT category_id, brand_id, part_type_id, in_stock, is_used, is_original, count(*), min(price), max(price), id % 3
FROM storefront_products GROUP BY category_id, brand_id, part_type_id, in_stock, is_used, is_original, id % 3;
