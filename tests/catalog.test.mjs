import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { storefront } from '../cloudflare/catalog/storefront.mjs';

const catalogRoot = new URL('../cloudflare/catalog/', import.meta.url);
const products = '/api/catalog/products?category_id=1&in_stock=true&page_size=2';

function catalogFixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());

  for (const migration of ['0003_storefront', '0004_reference_data', '0010_product_details', '0012_facet_grades']) {
    sqlite.exec(readFileSync(new URL(`migrations/${migration}.sql`, catalogRoot), 'utf8'));
  }
  sqlite.exec(`
    INSERT INTO storefront_metadata VALUES
      ('categories', '[{"id":1,"children":[{"id":2,"children":[]}]}]');
    INSERT INTO storefront_brands VALUES (1, 'Brand', 'brand');
    INSERT INTO storefront_part_types VALUES (1, 1, 'Filter', 'filter', 'filter', '{}');
    INSERT INTO storefront_products VALUES
      (11, 'SKU-11', 'SKU-11', 'Filter A', 'filter a', 'filter-a', 1, 1, 1, 250, 1, 0, 1),
      (12, 'SKU-12', 'SKU-12', 'Filter B', 'filter b', 'filter-b', 1, 2, 1, 500, 1, 0, 1),
      (13, 'SKU-13', 'SKU-13', 'Filter C', 'filter c', 'filter-c', 1, 1, 1, 100, 1, 1, 1),
      (14, 'SKU-14', 'SKU-14', 'Filter D', 'filter d', 'filter-d', 1, 2, 1, 100, 1, 0, 1),
      (15, 'SKU-15', 'SKU-15', 'No stock', 'no stock', 'no-stock', 1, 2, 1, 100, 0, 0, 1),
      (16, 'SKU-16', 'SKU-16', 'Other category', 'other category', 'other-category', 1, 3, 1, 100, 1, 0, 1);
    INSERT INTO storefront_warehouses VALUES (1, 2, 'Warehouse', NULL, NULL, 0);
    INSERT INTO storefront_stock_items VALUES (101, 101, 14, 1, 100, NULL, 4);
  `);
  sqlite.exec(readFileSync(new URL('rebuild-facet-groups.sql', catalogRoot), 'utf8'));

  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {
        bind(...args) {
          const parameters = /\?\d/.test(sql)
            ? [Object.fromEntries(args.map((value, index) => [String(index + 1), value]))]
            : args;
          return {
            first: async () => statement.get(...parameters) ?? null,
            all: async () => ({ results: statement.all(...parameters) }),
          };
        },
      };
    },
    batch: statements => Promise.all(statements.map(statement => statement.all())),
  };
  return path => storefront(db, new URL(path, 'https://catalog.test'));
}

const productIds = page => page.results.map(item => item.id);

test('category includes children and pages in both directions without duplicate products', async t => {
  const request = catalogFixture(t);
  const first = await (await request(products)).json();
  assert.deepEqual(productIds(first), [14, 13]);
  assert.equal(first.count, 4);
  assert.equal(first.previous, null);
  assert.equal(first.results[0].selected_offer.available_qty, 4);

  const second = await (await request(first.next)).json();
  assert.deepEqual(productIds(second), [12, 11]);
  assert.equal(second.next, null);
  assert.deepEqual(productIds(await (await request(second.previous)).json()), [14, 13]);
  assert.deepEqual(productIds(await (await request(products + '&cursor=2')).json()), [12, 11]);
});

test('price sorting keeps stable order and supports omitting the count', async t => {
  const request = catalogFixture(t);
  const first = await (await request(products + '&sort=price&include_count=false')).json();
  assert.deepEqual(productIds(first), [14, 13]);
  assert.equal(first.count, null);
  assert.deepEqual(productIds(await (await request(first.next)).json()), [11, 12]);
  assert.equal((await request(products + '&sort=price&cursor=before-14')).status, 400);
});

test('facet totals and price bounds agree with the filtered catalog', async t => {
  const request = catalogFixture(t);
  const listing = await (await request(products)).json();
  const facets = await (await request('/api/catalog/facets?category_id=1&in_stock=true')).json();
  assert.equal(facets.brands[0].count, listing.count);
  assert.equal(facets.part_types[0].count, listing.count);
  assert.deepEqual(facets.price, { min: 100, max: 500 });
});
