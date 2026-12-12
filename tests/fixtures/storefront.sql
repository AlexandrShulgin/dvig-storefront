INSERT INTO storefront_metadata VALUES
  ('categories', '[{"id":1,"name":"Фильтры","slug":"filters","children":[]}]'),
  ('count', '1'),
  ('in_stock_count', '1');
INSERT INTO storefront_brands VALUES (1, 'DVIG', 'dvig');
INSERT INTO storefront_part_types VALUES (1, 1, 'Фильтр', 'фильтр', 'filter', '{"id":1,"name":"Фильтры","slug":"filters"}');
INSERT INTO storefront_products VALUES
  (100, 'TEST-DVIG-100', 'TEST-DVIG-100', 'Тестовый масляный фильтр', 'тестовый масляный фильтр', 'test-oil-filter', 1, 1, 1, 1200, 1, 0, 1);
INSERT INTO storefront_cities (id, name_key, search_key, position, is_capital, data) VALUES
  (2, 'екатеринбург', 'екатеринбург', 0, 0, '{"id":2,"name":"Екатеринбург","full_name":"Екатеринбург","slug":"ekaterinburg","location":{"lat":56.84,"lon":60.61}}');
INSERT INTO storefront_warehouses VALUES (1, 2, 'Тестовый склад', 'Улица тестовая, 1', NULL, 0);
INSERT INTO storefront_stock_items VALUES (101, 101, 100, 1, 1200, NULL, 4);
INSERT INTO storefront_facet_groups (category_id, brand_id, part_type_id, in_stock, is_used, is_original, count, min_price, max_price, grade)
  VALUES (1, 1, 1, 1, 0, 1, 1, 1200, 1200, 1);
