import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { setTimeout as delay } from 'node:timers/promises';

const [origin, fixture, destination] = process.argv.slice(2);
if (!origin || !fixture || !destination) {
  throw new Error('Usage: node import-product-details.mjs https://source.example fixture.json.gz destination.sql');
}
const host = new URL(origin);
if (host.protocol !== 'https:') throw new Error('Use an HTTPS export source');
const rows = JSON.parse(gunzipSync(await readFile(fixture)));
const dictionaries = Object.fromEntries(['mark', 'model', 'generation', 'generationstage', 'body', 'bodytype', 'engine', 'modification']
  .map(kind => [kind, new Map(rows.filter(row => row.model === `vehicle.${kind}` && row.fields.is_active !== false)
    .map(row => [row.pk, { id: row.pk, ...row.fields }]))]));

const cars = [
  ['Toyota', 'Corolla'], ['Toyota', 'Camry'], ['Lada', 'Granta'], ['Hyundai', 'Solaris'],
  ['Kia', 'Rio'], ['Volkswagen', 'Polo'], ['Renault', 'Logan'], ['Nissan', 'Qashqai'],
  ['Honda', 'Civic'], ['Ford', 'Focus'], ['Skoda', 'Octavia'], ['Mitsubishi', 'Outlander'],
  ['Mazda', 'CX-5'], ['Subaru', 'Forester'], ['BMW', '3-Series'], ['Chevrolet', 'Niva'],
];
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const info = (row, extra = {}) => ({ id: row.id, name: row.name ?? row.code, slug: row.slug, ...extra });
const candidates = new Map();
for (const mod of dictionaries.modification.values()) {
  const stage = dictionaries.generationstage.get(mod.stage);
  const body = dictionaries.body.get(mod.body);
  const engine = dictionaries.engine.get(mod.engine);
  const generation = dictionaries.generation.get(body?.generation);
  const model = dictionaries.model.get(generation?.model);
  const make = dictionaries.mark.get(model?.mark);
  if (!stage || !make || !engine || !body || body.is_code_synthetic) continue;
  const key = normalize(make.name) + '/' + normalize(model.name);
  const previous = candidates.get(key);
  if (!previous || String(stage.start_date ?? '') > String(previous.stage.start_date ?? '')) {
    candidates.set(key, { make, model, generation, stage, body, engine, mod });
  }
}
const unused = [...candidates.values()];
const configs = cars.map(([mark, model], slot) => {
  const makeKey = normalize(mark);
  const key = makeKey + '/' + normalize(model);
  const sameMake = pair => normalize(pair[0].name) === makeKey
    || makeKey === 'lada' && /ваз|lada/i.test(pair[0].name);
  const candidate = candidates.get(key)
    ?? unused.find(value => sameMake([value.make]) && normalize(value.model.name).includes(normalize(model)))
    ?? unused.find(value => sameMake([value.make]))
    ?? unused[slot];
  if (!candidate) throw new Error(`Vehicle sample unavailable: ${mark} ${model}`);
  const { make, model: chosen, generation, body, engine, mod, stage } = candidate;
  const bodyType = dictionaries.bodytype.get(body.body_type);
  return {
    slot, make: info(make, { is_domestic: !!make.is_domestic }), model: info(chosen, { mark_id: make.id }),
    generation: info(generation, { model_id: chosen.id, number: generation.number,
      from_year: Number(String(stage.start_date ?? '').slice(0, 4)) || null,
      to_year: Number(String(stage.end_date ?? '').slice(0, 4)) || null }),
    body: info(body, { code: body.code, body_type: bodyType?.name ?? '', is_any: false }),
    engine: info(engine, { code: engine.code, volume_l: engine.volume_l, fuel: engine.fuel, modification_ids: [mod.id] }),
    modification: { id: mod.id, name: mod.name, slug: String(mod.id), body_id: body.id, engine_id: engine.id,
      power_hp: mod.power_hp, transmission: mod.transmission, drive: mod.drive },
    is_demo: true,
  };
});

async function get(path) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(new URL(path, host), { signal: AbortSignal.timeout(15000), redirect: 'error' });
      if (response.ok) return await response.json();
      if (response.status === 404) return null;
      if (response.status !== 429 && response.status < 500) throw new Error(`${path}: ${response.status}`);
      const pause = Math.min(20, Number(response.headers.get('retry-after')) || 1);
      await response.body?.cancel();
      await delay(pause * 1000);
    } catch (error) {
      if (attempt === 3) throw error;
      await delay((attempt + 1) * 1000);
    }
  }
  throw new Error(`Repeated export failure: ${path}`);
}

const page = await get('/api/catalog/products?page_size=45&has_photos=true&include_count=false');
const ids = [...new Set([680525, 680542, 680523, 682411, 273499, 560699, 2, ...page.results.map(item => item.id)])];
const items = [];
for (let offset = 0; offset < ids.length; offset += 3) {
  const results = await Promise.all(ids.slice(offset, offset + 3).map(id => get(`/api/catalog/products/${id}`)));
  items.push(...results.filter(Boolean));
  if (offset + 3 < ids.length) await delay(400);
}
const text = value => value == null ? 'NULL' : "'" + String(value).replaceAll('\0', '').replaceAll("'", "''") + "'";
const integer = value => Number.isSafeInteger(value) ? String(value) : 'NULL';
const sql = configs.map(v => `INSERT OR REPLACE INTO storefront_vehicle_samples VALUES (${
  [v.slot, v.make.id, v.model.id, v.generation.id, v.body.id, v.engine.id, v.modification.id, text(JSON.stringify(v))].join(',')
});`);
for (const [i, city] of ['moskva', 'sankt-peterburg', 'kazan', 'ekaterinburg', 'novosibirsk'].entries()) {
  sql.push(`INSERT OR REPLACE INTO storefront_warehouses VALUES (${-i - 1},
    coalesce((SELECT id FROM storefront_cities WHERE json_extract(data, '$.slug') = ${text(city)}), 2),
    'Тестовый склад', NULL, NULL, 1);`);
}
let offers = 0;
const warehouses = new Set();
const knownStock = new Set();
for (const item of items) {
  const attrs = item.attribute_values ?? [];
  const fitments = item.vehicle_fitments ?? [];
  sql.push(`INSERT OR REPLACE INTO storefront_product_details
    SELECT id, ${text(item.description?.slice(0, 5000))}, ${text(JSON.stringify(attrs.slice(0, 35)))}, ${text(JSON.stringify(fitments.slice(0, 30)))}
    FROM storefront_products WHERE id = ${integer(item.id)};`);
  for (const stock of item.stock_items ?? []) {
    const warehouse = stock.warehouse;
    if (![stock.id, stock.price, stock.available_qty, warehouse?.id].every(Number.isSafeInteger)
      || stock.price < 0 || stock.available_qty < 0 || knownStock.has(stock.id)) continue;
    knownStock.add(stock.id);
    if (!warehouses.has(warehouse.id)) {
      sql.push(`INSERT INTO storefront_warehouses VALUES (${[
        warehouse.id, integer(warehouse.city?.id), text(warehouse.name ?? `Склад ${warehouse.id}`), text(warehouse.address), 'NULL', 0,
      ].join(',')}) ON CONFLICT(id) DO UPDATE SET city_id=excluded.city_id, name=excluded.name, address=excluded.address;`);
      warehouses.add(warehouse.id);
    }
    sql.push(`INSERT OR REPLACE INTO storefront_stock_items
      SELECT ${1000000000000 + stock.id}, ${stock.id}, id, ${warehouse.id}, ${stock.price}, ${integer(stock.old_price)}, ${stock.available_qty}
      FROM storefront_products WHERE id = ${integer(item.id)};`);
    offers++;
  }
}
await writeFile(destination, sql.join('\n'), { flag: 'wx' });
console.log(`Prepared ${configs.length} vehicle configurations, ${items.length} product details, ${offers} stock rows and ${warehouses.size} source warehouses`);
