import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

const [exportRoot, stamp, destination] = process.argv.slice(2);
if (!exportRoot || !/^\d{8}$/.test(stamp) || !destination) {
  throw new Error('Usage: node build-public-fallback.mjs export-root YYYYMMDD output.json');
}
const prefix = 'dvig-authorized-export-';
const suffix = '-' + stamp;
const primary = prefix + '100k' + suffix;
const directories = (await readdir(exportRoot, { withFileTypes: true }))
  .filter(entry => entry.isDirectory() && entry.name.startsWith(prefix) && entry.name.endsWith(suffix))
  .map(entry => entry.name).sort((a, b) => Number(b === primary) - Number(a === primary) || a.localeCompare(b));
const categories = JSON.parse(await readFile(join(exportRoot, primary, 'categories.json'), 'utf8'));
const sku = new Set();
const categoryIds = new Set();
const recent = [];
let inStock = 0;
const max = 500;
for (const directory of directories) {
  const lines = createInterface({ input: createReadStream(join(exportRoot, directory, 'products.ndjson')), crlfDelay: Infinity });
  for await (const line of lines) {
    if (!line) continue;
    const item = JSON.parse(line);
    if (sku.has(item.skuKey)) continue;
    sku.add(item.skuKey);
    categoryIds.add(item.categoryId);
    if (item.inStock) inStock++;
    if (recent.length < max || item.id > recent.at(-1).id) {
      recent.push(item);
      recent.sort((a, b) => b.id - a.id);
      if (recent.length > max) recent.pop();
    }
  }
}
function tree(nodes) {
  return nodes.flatMap(({ id, name, slug, children }) => {
    const nested = tree(children ?? []);
    return nested.length || categoryIds.has(id) ? [{ id, name, slug, children: nested }] : [];
  });
}
await writeFile(destination, JSON.stringify({
  count: sku.size, inStock, categories: tree(categories),
  products: recent.map(({ skuKey, ...product }) => product),
}) + '\n');
