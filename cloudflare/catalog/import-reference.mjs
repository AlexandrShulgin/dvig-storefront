import { writeFile } from 'node:fs/promises';
import { normalizeReference } from './reference.mjs';

const [origin, destination] = process.argv.slice(2);
if (!origin || !destination) throw new Error('Usage: node import-reference.mjs https://source.example references.sql');
const host = new URL(origin);
if (host.protocol !== 'https:') throw new Error('Use an HTTPS export source');

async function get(path) {
  const response = await fetch(new URL(path, host), { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

const [partTypes, countries, regions, districts, firstPage] = await Promise.all([
  '/api/catalog/part_types', '/api/geo/countries', '/api/geo/regions', '/api/geo/districts',
  '/api/geo/cities?page=1&page_size=100',
].map(get));
const cities = [...firstPage.items];
for (let page = 2; cities.length < firstPage.count; page++) {
  const result = await get(`/api/geo/cities?page=${page}&page_size=100`);
  if (!result.items.length) throw new Error('Incomplete city directory');
  cities.push(...result.items);
}
if (![partTypes, countries, regions, districts, cities].every(list => Array.isArray(list) && list.length)
    || new Set(cities.map(city => city.id)).size !== firstPage.count) {
  throw new Error('Invalid public reference dataset');
}
const quote = value => "'" + String(value).replaceAll('\0', '').replaceAll("'", "''") + "'";
const id = value => Number.isSafeInteger(value) ? String(value) : 'NULL';
const sql = ['DELETE FROM storefront_cities;', 'DELETE FROM storefront_part_types;'];
for (const [position, city] of cities.entries()) {
  const search = normalizeReference([city.name, city.full_name, city.slug].join(' '));
  sql.push(`INSERT INTO storefront_cities VALUES (${[
    id(city.id), quote(normalizeReference(city.name)), quote(search), position,
    id(city.region?.id), id(city.region?.country?.id), id(city.region?.district?.id),
    Number(Boolean(city.is_capital)), quote(JSON.stringify(city)),
  ].join(',')});`);
}
for (const part of partTypes.filter(part => part.category?.id)) {
  sql.push(`INSERT INTO storefront_part_types VALUES (${[
    id(part.id), id(part.category.id), quote(part.name), quote(normalizeReference(part.name)), quote(part.slug),
    quote(JSON.stringify(part.category)),
  ].join(',')});`);
}
for (const [key, values] of Object.entries({ countries, regions, districts })) {
  const json = Array.from(JSON.stringify(values));
  sql.push(`INSERT OR REPLACE INTO storefront_metadata VALUES (${quote(key)},'');`);
  for (let offset = 0; offset < json.length; offset += 12000) {
    sql.push(`UPDATE storefront_metadata SET value = value || ${quote(json.slice(offset, offset + 12000).join(''))} WHERE key = ${quote(key)};`);
  }
}
await writeFile(destination, sql.join('\n'), { flag: 'wx' });
console.log(`Prepared ${cities.length} cities and ${partTypes.length} part types`);
