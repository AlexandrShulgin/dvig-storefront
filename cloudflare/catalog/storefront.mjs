import { listCities, listPartTypes, partType, readCity } from './reference.mjs';
import { demoGradeId, formatOffers, grades, itemFilters, itemMetadata, offersForPage, placeholderImages, vehicleOptions } from './item-details.mjs';

const seller = { id: 1, name: 'DVIG', slug: 'dvig', yookassa_available: false };
const productColumns = 'p.*, b.name AS brand_name, b.slug AS brand_slug';
const productBrand = 'LEFT JOIN storefront_brands b ON b.id = p.brand_id';
const productSource = 'storefront_products p ' + productBrand;

function product(row, offers = [], params = new URLSearchParams()) {
  const quantity = Number(params.get('quantity')) || 1;
  const offer = offers.find(item => item.available_qty >= quantity) ?? null;
  return {
    id: row.id, name: row.name, slug: row.slug, sku: row.sku,
    brand: row.brand_id ? { id: row.brand_id, name: row.brand_name, slug: row.brand_slug } : null,
    seller, category_id: row.category_id, part_type_id: row.part_type_id,
    is_used: !!row.is_used, is_original: row.is_original === null ? null : !!row.is_original,
    in_stock: !!offer, min_price: offer?.price ?? null, global_min_price: row.price,
    images: placeholderImages, stock_items: offers, selected_offer: offer,
  };
}

async function metadata(db, key) {
  const row = await db.prepare('SELECT value FROM storefront_metadata WHERE key = ?').bind(key).first();
  return row ? JSON.parse(row.value) : null;
}

function deepFind(tree, id) {
  for (const node of tree) {
    if (node.id === id) return node;
    const match = deepFind(node.children, id);
    if (match) return match;
  }
}

function categoryIds(node) {
  return [node.id, ...node.children.flatMap(categoryIds)];
}

async function categorySelection(db, params) {
  const id = Number(params.get('category_id'));
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const category = deepFind(await metadata(db, 'categories') ?? [], id);
  return JSON.stringify(category ? categoryIds(category) : [id]);
}

async function productFilter(db, params) {
  const values = [];
  const clauses = [];
  const add = (clause, ...args) => { clauses.push(clause); values.push(...args); };
  for (const key of ['brand_id', 'part_type_id']) {
    const id = Number(params.get(key));
    if (Number.isSafeInteger(id) && id > 0) add(`p.${key} = ?`, id);
  }
  const categories = await categorySelection(db, params);
  for (const key of ['in_stock', 'is_used', 'is_original']) {
    const value = params.get(key);
    if (value === 'true' || value === 'false') add(`p.${key} = ?`, value === 'true' ? 1 : 0);
  }
  for (const [key, operator] of [['price_min', '>='], ['price_max', '<=']]) {
    const value = params.get(key);
    if (value && Number.isSafeInteger(Number(value))) add(`p.price ${operator} ?`, Number(value));
  }
  if (Number(params.get('seller_id')) > 1) add('0 = 1');
  const requiresItems = itemFilters(params, add);
  const input = (params.get('query') ?? params.get('article'))?.normalize('NFKC').trim().slice(0, 100);
  if (input) {
    const sku = input.toUpperCase();
    const name = input.toLowerCase();
    add('((p.sku_key >= ? AND p.sku_key < ?) OR (p.name_key >= ? AND p.name_key < ?))',
      sku, sku + '\u{10FFFF}', name, name + '\u{10FFFF}');
  }
  const filters = clauses.length ? ' AND ' + clauses.join(' AND ') : '';
  if (categories) {
    clauses.unshift('p.category_id IN (SELECT value FROM json_each(?))');
  }
  const useGroups = !requiresItems && !['query', 'article', 'price_min', 'price_max'].some(key => params.get(key));
  return {
    categories, filters, filterValues: values, useGroups,
    where: clauses.length ? 'WHERE ' + clauses.join(' AND ') : '',
    values: categories ? [categories, ...values] : values,
  };
}

async function productPage(db, url, suggestions = false) {
  const params = url.searchParams;
  const limit = suggestions ? 8 : Number(params.get('page_size') ?? params.get('limit') ?? 20);
  const boundary = /^(before|after)-(\d+)$/.exec(params.get('cursor') ?? '');
  const boundaryId = Number(boundary?.[2]);
  const offset = boundary ? 0 : Number(params.get('cursor') ?? params.get('offset') ?? 0);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0
      || (boundary && (!Number.isSafeInteger(boundaryId) || boundaryId < 1))) {
    return Response.json({ error: 'Invalid catalog parameters' }, { status: 400 });
  }
  const order = params.get('sort') === 'price' ? 'p.price ASC, p.id DESC'
    : params.get('sort') === '-price' ? 'p.price DESC, p.id DESC' : 'p.id DESC';
  const { where, values, categories, filters, filterValues, useGroups } = await productFilter(db, params);
  const categoryPage = categories && order === 'p.id DESC' && useGroups
    && !params.has('brand_id') && !params.has('part_type_id');
  if (boundary && !categoryPage) {
    return Response.json({ error: 'Invalid catalog parameters' }, { status: 400 });
  }
  const backwards = boundary?.[1] === 'after';
  const direction = backwards ? 'ASC' : 'DESC';
  const items = categoryPage && offset <= Number.MAX_SAFE_INTEGER - limit - 1
    ? db.prepare(`
      WITH page AS MATERIALIZED (
        SELECT CAST(candidate.value AS INTEGER) AS id
        FROM json_each(?) category
        CROSS JOIN json_each((
          SELECT json_group_array(id) FROM (
            SELECT p.id FROM storefront_products p INDEXED BY storefront_products_category
            WHERE p.category_id = category.value ${filters}
              ${boundary ? `AND p.id ${backwards ? '>' : '<'} ?` : ''}
            ORDER BY p.id ${direction} LIMIT ?
          )
        )) candidate
        ORDER BY id ${direction} LIMIT ? OFFSET ?
      )
      SELECT ${productColumns} FROM page
      CROSS JOIN storefront_products p ON p.id = page.id ${productBrand}
      ORDER BY p.id ${direction}
    `).bind(categories, ...filterValues, ...(boundary ? [boundaryId] : []), offset + limit + 1, limit + 1, offset)
    : db.prepare(`
      WITH page AS MATERIALIZED (
        SELECT p.id FROM storefront_products p ${where} ORDER BY ${order} LIMIT ? OFFSET ?
      )
      SELECT ${productColumns} FROM page
      CROSS JOIN storefront_products p ON p.id = page.id ${productBrand}
      ORDER BY ${order}
    `).bind(...values, limit + 1, offset);
  const wantsCount = !suggestions && params.get('include_count') !== 'false';
  const stockOnly = where === 'WHERE p.in_stock = ?';
  let countQuery;
  if (wantsCount) {
    if (!where || stockOnly && values[0] === 1) {
      countQuery = db.prepare('SELECT value AS count FROM storefront_metadata WHERE key = ?').bind(where ? 'in_stock_count' : 'count');
    } else {
      const source = useGroups ? 'sum(p.count) AS count FROM storefront_facet_groups p' : 'count(*) AS count FROM storefront_products p';
      countQuery = db.prepare(`SELECT ${source} ${where}`).bind(...values);
    }
  }
  const [page, total] = await db.batch(countQuery ? [items, countQuery] : [items]);
  const rows = page.results.slice(0, limit);
  if (backwards) rows.reverse();
  const offers = await offersForPage(db, rows.map(item => item.id), params);
  const results = rows.map(row => product(row, offers.get(row.id), params));
  if (suggestions) {
    return Response.json({ products: results, suggestions: [], brands: [], categories: [], part_types: [] });
  }
  const cursor = position => {
    const next = new URL(url);
    next.searchParams.delete('offset');
    next.searchParams.set('cursor', String(position));
    return next.pathname + next.search;
  };
  const more = page.results.length > limit;
  const next = categoryPage && rows.length ? (backwards || more) && `before-${rows.at(-1).id}` : more && offset + limit;
  const previous = categoryPage && rows.length ? (backwards ? more : Boolean(boundary || offset)) && `after-${rows[0].id}`
    : offset > 0 && Math.max(0, offset - limit);
  return Response.json({
    results, count: wantsCount ? Number(total.results[0]?.count ?? 0) : null,
    next: next === false ? null : cursor(next),
    previous: previous === false ? null : cursor(previous),
  });
}

const notFound = () => Response.json({ error: { message: 'Не найдено' } }, { status: 404 });

async function facets(db, params) {
  const { where, values, useGroups } = await productFilter(db, params);
  const source = useGroups
    ? 'SELECT p.brand_id, p.part_type_id, p.is_used, p.count, p.min_price, p.max_price, p.grade FROM storefront_facet_groups p'
    : 'SELECT p.brand_id, p.part_type_id, p.is_used, 1 AS count, p.price AS min_price, p.price AS max_price, p.id % 3 AS grade FROM storefront_products p';
  const row = await db.prepare(`
    WITH selected AS MATERIALIZED (${source} ${where}),
    brands AS (
      SELECT b.id, b.name, b.slug, s.count
      FROM (SELECT brand_id, sum(count) AS count FROM selected GROUP BY brand_id) s
      JOIN storefront_brands b ON b.id = s.brand_id ORDER BY s.count DESC, b.name LIMIT 100
    ),
    types AS (
      SELECT t.id, t.name, t.slug, s.count
      FROM (SELECT part_type_id, sum(count) AS count FROM selected GROUP BY part_type_id) s
      JOIN storefront_part_types t ON t.id = s.part_type_id ORDER BY s.count DESC, t.name LIMIT 100
    )
    SELECT
      (SELECT json_group_array(json_object('id',id,'name',name,'slug',slug,'count',count)) FROM brands) AS brands,
      (SELECT json_group_array(json_object('id',id,'name',name,'slug',slug,'count',count)) FROM types) AS types,
      min(min_price) AS min, max(max_price) AS max,
      coalesce(sum(CASE WHEN is_used = 0 THEN count END), 0) AS new_count,
      coalesce(sum(CASE WHEN is_used = 1 THEN count END), 0) AS used_count,
      sum(CASE WHEN grade = 0 THEN count END) AS grade_0,
      sum(CASE WHEN grade = 1 THEN count END) AS grade_1,
      sum(CASE WHEN grade = 2 THEN count END) AS grade_2
    FROM selected
  `).bind(...values).first();
  const conditions = [
    { value: 'Новое', choice_id: 1, count: row.new_count },
    { value: 'Б/у', choice_id: 2, count: row.used_count },
  ].filter(item => item.count > 0);
  const actual = await db.prepare(`
    SELECT json_extract(a.value, '$.attribute.id') AS attribute_id,
      json_extract(a.value, '$.attribute.name') AS name,
      json_extract(a.value, '$.value_choice.id') AS choice_id,
      json_extract(a.value, '$.value_choice.value') AS value,
      count(DISTINCT p.id) AS count
    FROM storefront_product_details d CROSS JOIN storefront_products p ON p.id = d.product_id
      CROSS JOIN json_each(d.attributes) a
    ${where || 'WHERE 1 = 1'}
      AND json_extract(a.value, '$.attribute.is_filterable') = 1
      AND json_extract(a.value, '$.value_choice.id') IS NOT NULL
    GROUP BY attribute_id, choice_id ORDER BY attribute_id, count DESC LIMIT 200
  `).bind(...values).all();
  const attributes = new Map();
  for (const { attribute_id: id, name, choice_id, value, count } of actual.results) {
    if (!attributes.has(id)) attributes.set(id, { id, name, values: [] });
    attributes.get(id).values.push({ value, choice_id, count });
  }
  return Response.json({
    brands: JSON.parse(row.brands), part_types: JSON.parse(row.types),
    price: { min: row.min, max: row.max },
    attributes: conditions.length ? [
      { name: 'Состояние', values: conditions },
      ...attributes.values(),
      { id: demoGradeId, name: 'Комплектация (тест)', is_demo: true,
        values: grades.map((value, i) => ({
          value, choice_id: i + 1, count: row[`grade_${i}`] ?? 0,
        })).filter(item => item.count > 0) },
    ] : [],
  });
}

export async function storefront(db, url) {
  const path = url.pathname.replace(/\/$/, '');
  if (path === '/api/seller/sellers') return Response.json([seller]);
  if (path === '/api/seller/sellers/search') {
    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const items = ['dvig', 'двиг'].some(name => name.includes(query)) ? [seller] : [];
    return Response.json({ items, count: items.length });
  }
  if (path === '/api/seller/sellers/1' || path === '/api/seller/sellers/dvig') return Response.json(seller);
  if (path === '/api/seller/sellers/1/reviews' || path === '/api/seller/sellers/dvig/reviews') {
    return Response.json({ items: [], count: 0 });
  }
  if (['/api/catalog/products', '/api/catalog/products/search', '/api/catalog/products/suggest'].includes(path)) {
    return productPage(db, url, path.endsWith('/suggest'));
  }
  const detail = /^\/api\/catalog\/products\/(\d+)(?:\/(collections|stocks|vehicle_fitments))?$/.exec(path);
  if (detail) {
    const [, id, section] = detail;
    const row = await db.prepare(`SELECT ${productColumns} FROM ${productSource} WHERE p.id = ?`).bind(Number(id)).first();
    if (!row) return notFound();
    if (section === 'collections') {
      const { results } = await db.prepare(`
        SELECT ${productColumns} FROM ${productSource}
        WHERE p.part_type_id = ?1 AND p.id != ?2 AND p.in_stock = 1 ORDER BY p.id DESC LIMIT 8
      `).bind(row.part_type_id, row.id).all();
      const offers = await offersForPage(db, results.map(item => item.id), url.searchParams);
      return Response.json({
        may_need: [], you_bought: [],
        more_options: results.map(item => product(item, offers.get(item.id), url.searchParams)),
      });
    }
    const data = await itemMetadata(db, row.id);
    if (section === 'vehicle_fitments') return Response.json(data.vehicle_fitments);
    const stock = await formatOffers(db, data.offers, url.searchParams);
    if (section === 'stocks') {
      const quantity = Number(url.searchParams.get('quantity')) || 1;
      const offset = Math.max(0, Number(url.searchParams.get('offset')) || 0);
      const limit = Math.min(40, Number(url.searchParams.get('limit')) || 40);
      return Response.json(stock.filter(item => item.available_qty >= quantity).slice(offset, offset + limit));
    }
    const type = row.part_type_id ? await db.prepare('SELECT id,name,slug,category FROM storefront_part_types WHERE id = ?')
      .bind(row.part_type_id).first() : null;
    return Response.json({
      ...product(row, stock, url.searchParams), description: data.description, analogues: [],
      part_type: type ? partType(type) : null,
      category: type ? JSON.parse(type.category) : null,
      vehicle_fitments: data.vehicle_fitments, attribute_values: data.attribute_values,
    });
  }
  if (path === '/api/catalog/categories' || path === '/api/used_parts/categories') {
    return Response.json(await metadata(db, 'categories') ?? []);
  }
  const category = /^\/api\/catalog\/categor(?:y|ies)\/(\d+)$/.exec(path);
  if (category) {
    const match = deepFind(await metadata(db, 'categories') ?? [], Number(category[1]));
    return match ? Response.json(match) : notFound();
  }
  if (path === '/api/catalog/brands' || path === '/api/used_parts/brands') {
    const list = await db.prepare('SELECT id, name, slug FROM storefront_brands ORDER BY name').all();
    return Response.json(list.results);
  }
  const brandMatch = /^\/api\/catalog\/brands\/(\d+)$/.exec(path);
  if (brandMatch) {
    const brand = await db.prepare('SELECT id, name, slug FROM storefront_brands WHERE id = ?')
      .bind(Number(brandMatch[1])).first();
    return brand ? Response.json(brand) : notFound();
  }
  if (path === '/api/catalog/warehouses') {
    const city = Number(url.searchParams.get('city_id')) || null;
    const { results } = await db.prepare(`
      SELECT id, city_id, name, address, supplier_code, is_demo FROM storefront_warehouses
      WHERE ?1 IS NULL OR city_id = ?1 ORDER BY is_demo, name, id
    `).bind(city).all();
    return Response.json(results.map(row => ({ ...row, is_demo: !!row.is_demo })));
  }
  if (path === '/api/catalog/facets') {
    return facets(db, url.searchParams);
  }
  if (path === '/api/catalog/part_types') {
    return listPartTypes(db, url.searchParams, await categorySelection(db, url.searchParams));
  }
  const typeMatch = /^\/api\/catalog\/part_types\/(\d+)$/.exec(path);
  if (typeMatch) {
    const row = await db.prepare('SELECT id, name, slug, category FROM storefront_part_types WHERE id = ?')
      .bind(Number(typeMatch[1])).first();
    return row ? Response.json(partType(row)) : notFound();
  }
  if (path === '/api/seo/meta') {
    const id = Number(url.searchParams.get('product_id'));
    const row = id > 0 ? await db.prepare('SELECT name FROM storefront_products WHERE id = ?').bind(id).first() : null;
    const title = row?.name ?? 'ДВИГ — Автозапчасти';
    return Response.json({ title, description: 'Каталог автозапчастей и автотоваров', robots: 'noindex, nofollow', json_ld: [] });
  }
  if (path === '/api/geo/cities' || path === '/api/geo/cities/search') {
    return listCities(db, url.searchParams, path.endsWith('/search'));
  }
  const city = /^\/api\/geo\/cities\/(\d+)$/.exec(path);
  if (city) {
    const row = await readCity(db, Number(city[1]));
    return row ? Response.json(row) : notFound();
  }
  const geography = /^\/api\/geo\/(countries|regions|districts)$/.exec(path);
  if (geography) return Response.json(await metadata(db, geography[1]) ?? []);
  if (path === '/api/system/location' || path === '/api/geo/location') {
    return Response.json(await readCity(db, 2));
  }
  if (path === '/api/system/constants') return Response.json({ LANGUAGE_CODE: 'ru', TIME_ZONE: 'Europe/Moscow' });
  if (path === '/api/user/me') return new Response(null, { status: 401 });
  if (path.startsWith('/api/vehicle/')) {
    return await vehicleOptions(db, path.slice('/api/vehicle/'.length), url.searchParams) ?? notFound();
  }
  if (path === '/api/user/recently-viewed') return Response.json([]);
  if (path === '/api/health/live') return Response.json({ status: 'ok', storefront: true });
  return notFound();
}
