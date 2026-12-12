import { createReadStream, createWriteStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';

const [directory, destination, ...additionalDirectories] = process.argv.slice(2);
if (!directory || !destination) {
  throw new Error('Usage: node prepare-d1-import.mjs export-directory destination.sql');
}
const text = value => "'" + String(value ?? '').replaceAll('\0', '').replaceAll("'", "''") + "'";
const integer = value => Number.isSafeInteger(value) ? String(value) : 'NULL';
const flag = value => value == null ? 'NULL' : value ? '1' : '0';
const output = createWriteStream(destination, { flags: 'wx' });
await once(output, 'open');

async function write(sql) {
  if (!output.write(sql + '\n')) await once(output, 'drain');
}

function availableCategories(categories, used) {
  return categories.flatMap(({ id, name, slug, children }) => {
    const availableChildren = availableCategories(children ?? [], used);
    return used.has(id) || availableChildren.length ? [{ id, name, slug, children: availableChildren }] : [];
  });
}

const categories = JSON.parse(await readFile(join(directory, 'categories.json'), 'utf8'));
const usedCategories = new Set();
const brands = new Map();
const skus = new Set();
let pending = [];
const insert = 'INSERT OR IGNORE INTO storefront_products (id,sku,sku_key,name,name_key,slug,brand_id,category_id,part_type_id,price,in_stock,is_used,is_original) VALUES ';
for (const source of [directory, ...additionalDirectories]) {
  const lines = createInterface({ input: createReadStream(join(source, 'products.ndjson')), crlfDelay: Infinity });
  for await (const line of lines) {
    if (!line) continue;
    const product = JSON.parse(line);
    if (skus.has(product.skuKey)) continue;
    skus.add(product.skuKey);
    if (Number.isSafeInteger(product.categoryId)) usedCategories.add(product.categoryId);
    if (product.brand) brands.set(product.brand.id, product.brand);
    pending.push('(' + [
      integer(product.id), text(product.sku), text(product.skuKey), text(product.name),
      text(product.name.normalize('NFKC').toLowerCase()), text(product.slug),
      integer(product.brand?.id), integer(product.categoryId), integer(product.partTypeId),
      integer(product.price), flag(product.inStock), flag(product.used), flag(product.original),
    ].join(',') + ')');
    if (pending.length >= 100) {
      await write(insert + pending.join(',') + ';');
      pending = [];
    }
  }
}
if (pending.length) await write(insert + pending.join(',') + ';');
for (const brand of brands.values()) {
  await write(`INSERT OR IGNORE INTO storefront_brands VALUES (${integer(brand.id)},${text(brand.name)},${text(brand.slug)});`);
}
const hierarchy = Array.from(JSON.stringify(availableCategories(categories, usedCategories)));
await write("INSERT OR REPLACE INTO storefront_metadata VALUES ('categories','');");
for (let index = 0; index < hierarchy.length; index += 12000) {
  await write(`UPDATE storefront_metadata SET value = value || ${text(hierarchy.slice(index, index + 12000).join(''))} WHERE key = 'categories';`);
}
await write("INSERT OR REPLACE INTO storefront_metadata SELECT 'count', count(*) FROM storefront_products;");
await write("INSERT OR REPLACE INTO storefront_metadata SELECT 'in_stock_count', count(*) FROM storefront_products WHERE in_stock = 1;");
await write("INSERT OR REPLACE INTO storefront_metadata SELECT 'price_bounds', json_object('min', min(price), 'max', max(price)) FROM storefront_products;");
output.end();
await once(output, 'finish');
console.log(`Prepared ${skus.size} unique SKU and ${brands.size} brands for import`);
