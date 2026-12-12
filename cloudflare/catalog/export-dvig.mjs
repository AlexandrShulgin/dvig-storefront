import { createWriteStream } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const [origin, directory, targetArgument = '100000', afterArgument = '', boundaryArgument = '',
  direction = 'new', pauseArgument = '225'] = process.argv.slice(2);
const target = targetArgument === 'all' ? Infinity : Number(targetArgument);
const after = Number(afterArgument);
const boundary = Number(boundaryArgument);
const pause = Number(pauseArgument);
if (!origin || !directory || !(target === Infinity || Number.isSafeInteger(target) && target > 0)
    || ![after, boundary, pause].every(value => Number.isSafeInteger(value) && value >= 0)
    || !['new', '-new'].includes(direction)) {
  throw new Error('Usage: node export-dvig.mjs https://source.example output-directory [target|all] [after-id] [boundary-id] [new|-new] [pause-ms]');
}
const host = new URL(origin);
if (host.protocol !== 'https:') throw new Error('The export source must use HTTPS');
const products = new URL('/api/catalog/products?page_size=100&include_count=false', host);
products.searchParams.set('sort', direction);

async function get(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
      if (response.ok) return await response.json();
      const retryAfter = Number(response.headers.get('retry-after'));
      await response.body?.cancel();
      if (response.status < 500 && ![408, 429].includes(response.status)) {
        return { fatal: response.status };
      }
      if (retryAfter > 0) await delay(retryAfter * 1000);
    } catch (error) {
      if (attempt >= 5) throw error;
    }
    if (attempt >= 5) throw new Error('The export source repeatedly failed');
    await delay(1000 * (attempt + 1));
  }
}

await mkdir(directory, { recursive: true });
const categoriesFile = join(directory, 'categories.json');
if (process.env.DVIG_EXPORT_CATEGORIES) {
  await copyFile(process.env.DVIG_EXPORT_CATEGORIES, categoriesFile);
} else {
  const catalog = await get(new URL('/api/catalog/categories', host));
  if (!Array.isArray(catalog)) throw new Error('Unexpected category export format');
  await writeFile(categoriesFile, JSON.stringify(catalog));
}
const output = createWriteStream(join(directory, 'products.ndjson'), { flags: 'wx' });
await once(output, 'open');
const seen = new Set();
let pages = 0;
try {
  let url = products;
  if (after) {
    url = new URL(products);
    url.searchParams.set('cursor', Buffer.from(`p=${after}`).toString('base64'));
  }
  let boundaryReached = false;
  while (url && seen.size < target) {
    const page = await get(url);
    if (!Array.isArray(page.results)) throw new Error(`Unexpected export response: ${page.fatal ?? 'invalid page'}`);
    const rows = [];
    for (const item of page.results) {
      if (boundary && (direction === 'new' ? item.id <= boundary : item.id > boundary)) {
        boundaryReached = true;
        break;
      }
      const sku = typeof item.sku === 'string' ? item.sku.trim() : '';
      const key = sku.normalize('NFKC').toUpperCase();
      if (!key || seen.has(key) || !Number.isSafeInteger(item.id) || !item.name) continue;
      seen.add(key);
      rows.push(JSON.stringify({
        id: item.id, sku, skuKey: key, name: item.name, slug: item.slug,
        brand: item.brand && { id: item.brand.id, name: item.brand.name, slug: item.brand.slug },
        categoryId: item.category_id, partTypeId: item.part_type_id,
        original: item.is_original ?? null, used: !!item.is_used,
        price: item.min_price, inStock: !!item.in_stock,
      }));
      if (seen.size >= target) break;
    }
    if (rows.length && !output.write(rows.join('\n') + '\n')) await once(output, 'drain');
    if (++pages % 50 === 0) console.log(`Read ${pages} pages, retained ${seen.size} unique SKU`);
    const cursor = !boundaryReached && page.next && new URL(page.next, host).searchParams.get('cursor');
    if (!cursor || cursor === url.searchParams.get('cursor')) break;
    url = new URL(products);
    url.searchParams.set('cursor', cursor);
    if (seen.size < target) await delay(pause);
  }
} finally {
  output.end();
  await once(output, 'finish');
}
if (target !== Infinity && seen.size < target) throw new Error(`Only ${seen.size} unique SKU were available`);
console.log(`Exported ${seen.size} unique SKU from ${pages} pages`);
