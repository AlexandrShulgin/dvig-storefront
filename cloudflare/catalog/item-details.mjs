export const placeholderImages = [1, 2, 3].map(number => `/catalog-placeholder-${number}.png`);
export const demoGradeId = 900001;
export const grades = ['Стандарт', 'Плюс', 'Премиум'];
const fields = {
  mark_id: ['mark_id', 'make'], model_id: ['model_id', 'model'],
  generation_id: ['generation_id', 'generation'], body_id: ['body_id', 'body'],
  engine_id: ['engine_id', 'engine'], modification_id: ['modification_id', 'modification'],
  complectation_id: ['modification_id', 'modification'],
};

function positive(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0;
}

export function itemFilters(params, add) {
  const selectors = Object.entries(fields).filter(([param]) => positive(params.get(param)));
  if (selectors.length) {
    const sample = selectors.map(([, [column]]) => `v.${column} = ?`).join(' AND ');
    const actual = selectors.map(([, [column, key]]) =>
      `coalesce(json_extract(f.value, '$.${key}.id'), json_extract(f.value, '$.${column}')) = ?`).join(' AND ');
    const ids = selectors.map(([param]) => Number(params.get(param)));
    add(`(p.id IN (
      SELECT d.product_id FROM storefront_product_details d, json_each(d.fitments) f WHERE ${actual}
    ) OR (p.id % 16 IN (SELECT v.slot FROM storefront_vehicle_samples v WHERE ${sample})
      AND p.id NOT IN (SELECT product_id FROM storefront_product_details WHERE json_array_length(fitments) > 0)))`,
    ...ids, ...ids);
  }
  for (const token of params.getAll('attribute').slice(0, 15)) {
    const value = /^(\d+):(.{1,100})$/u.exec(token);
    if (!value) {
      add('0 = 1');
      continue;
    }
    const id = Number(value[1]);
    if (id === demoGradeId) {
      add('p.id % 3 = ?', Number(value[2]) - 1);
    } else {
      add(`p.id IN (SELECT d.product_id FROM storefront_product_details d, json_each(d.attributes) a
        WHERE json_extract(a.value, '$.attribute.id') = ?
        AND cast(coalesce(json_extract(a.value, '$.value_choice.id'), json_extract(a.value, '$.value_string'),
          json_extract(a.value, '$.value_integer'), json_extract(a.value, '$.value_float'),
          json_extract(a.value, '$.value_boolean'), json_extract(a.value, '$.value_date')) AS TEXT) = ?)`, id, value[2]);
    }
  }
  const photos = params.get('has_photos') ?? params.get('has_photo');
  if (photos === 'false') add('0 = 1');
  const city = params.get('city_id');
  const quantity = Number(params.get('quantity') ?? 1);
  if (params.get('in_stock') !== 'false' && positive(quantity) && quantity > 1) {
    add('p.id IN (SELECT product_id FROM storefront_stock_items WHERE available_qty >= ?)', quantity);
  }
  if (params.get('local_only') === 'true' && positive(city)) {
    add(`(p.id IN (SELECT s.product_id FROM storefront_stock_items s JOIN storefront_warehouses w ON w.id = s.warehouse_id
      WHERE w.city_id = ? AND s.available_qty >= ?) OR (p.in_stock = 1 AND p.price > 0
      AND -(1 + p.id % 5) IN (SELECT id FROM storefront_warehouses WHERE city_id = ? AND is_demo = 1)
      AND ? <= 1 AND p.id NOT IN (SELECT product_id FROM storefront_stock_items)))`, Number(city), quantity, Number(city), quantity);
  }
  return selectors.length > 0 || params.has('attribute') || quantity > 1 || params.get('local_only') === 'true';
}

function option(value, extra = {}) {
  return { ...value, ...extra, label: value.name, count: 0 };
}

export async function vehicleOptions(db, path, params) {
  const modelPath = /^models\/(\d+)$/.exec(path);
  if (modelPath) {
    const row = await db.prepare('SELECT data FROM storefront_vehicle_samples WHERE model_id = ?')
      .bind(Number(modelPath[1])).first();
    return row ? Response.json(option(JSON.parse(row.data).model)) : null;
  }
  const kinds = {
    marks: ['make'], models: ['model', 'mark_id'], generations: ['generation', 'model_id'],
    bodies: ['body', 'generation_id'], engines: ['engine', 'generation_id'], complectations: ['modification', 'generation_id'],
  };
  const [field, parent] = kinds[path] ?? [];
  if (!field) return null;
  const input = parent ? Number(params.get(parent)) : null;
  if (parent && !positive(input)) return Response.json([]);
  const bodyId = Number(params.get('body_id'));
  const engineId = Number(params.get('engine_id'));
  const domestic = params.get('is_domestic');
  const data = (await db.prepare('SELECT data FROM storefront_vehicle_samples ORDER BY slot').all())
    .results.map(row => JSON.parse(row.data))
    .filter(row => (!parent || row[fields[parent][1]].id === input)
      && (!bodyId || row.body.id === bodyId) && (!engineId || row.engine.id === engineId)
      && (domestic === null || row.make.is_domestic === (domestic === 'true')));
  const unique = [...new Map(data.map(row => [row[field].id, row[field]])).values()];
  if (field === 'engine') {
    return Response.json(unique.map(engine => ({
      key: engine.slug, label: engine.code, count: 0,
      engines: [option(engine, { fuel_label: engine.fuel })],
    })));
  }
  return Response.json(unique.map(value => option(value, field === 'generation' ? {
    years: value.from_year ? `${value.from_year}–${value.to_year ?? ''}` : '',
  } : {})));
}

export async function itemMetadata(db, id) {
  const [detail, config, offers] = await db.batch([
    db.prepare('SELECT * FROM storefront_product_details WHERE product_id = ?').bind(id),
    db.prepare('SELECT data FROM storefront_vehicle_samples WHERE slot = ?').bind(id % 16),
    db.prepare(`
      SELECT s.*, w.name, w.address, w.supplier_code, w.city_id, w.is_demo
      FROM storefront_offers s JOIN storefront_warehouses w ON w.id = s.warehouse_id
      WHERE s.product_id = ? ORDER BY s.price, s.id LIMIT 40
    `).bind(id),
  ]);
  const row = detail.results[0];
  const actual = row ? JSON.parse(row.fitments) : [];
  const demo = config.results[0] ? JSON.parse(config.results[0].data) : null;
  const choice = { id: id % 3 + 1, value: grades[id % 3] };
  return {
    description: row?.description ?? null, offers: offers.results,
    vehicle_fitments: actual.length ? actual : demo ? [{ ...demo, id, brand: demo.make, engine: demo.engine }] : [],
    attribute_values: [
      ...(row ? JSON.parse(row.attributes) : []),
      { attribute: { id: demoGradeId, name: 'Комплектация (тест)', data_type: 'enum', is_filterable: true },
        value_choice: choice, formatted_value: choice.value, is_demo: true },
    ],
  };
}

export async function offersForPage(db, ids, params) {
  if (!ids.length) return new Map();
  const { results } = await db.prepare(`
    WITH selected AS (SELECT value AS id FROM json_each(?1)),
    offers AS (
      SELECT s.id, s.product_id, s.warehouse_id, s.price, s.old_price, s.available_qty
      FROM storefront_stock_items s WHERE s.product_id IN (SELECT id FROM selected)
      UNION ALL
      SELECT p.id, p.id, -(1 + p.id % 5), p.price, NULL, 1
      FROM storefront_products p
      WHERE p.id IN (SELECT id FROM selected) AND p.in_stock = 1 AND p.price > 0
        AND NOT EXISTS (SELECT 1 FROM storefront_stock_items s WHERE s.product_id = p.id)
    )
    SELECT * FROM (
      SELECT s.*, w.name, w.address, w.supplier_code, w.city_id, w.is_demo,
        row_number() OVER (PARTITION BY s.product_id ORDER BY (s.available_qty >= ?2) DESC, (w.city_id = ?3) DESC, s.price, s.id) AS rank
      FROM offers s JOIN storefront_warehouses w ON w.id = s.warehouse_id
    ) WHERE rank <= 3
  `).bind(JSON.stringify(ids), Number(params.get('quantity')) || 1, Number(params.get('city_id')) || 0).all();
  const byProduct = new Map();
  for (const offer of await formatOffers(db, results, params)) {
    const list = byProduct.get(offer.product_id) ?? [];
    list.push(offer);
    byProduct.set(offer.product_id, list);
  }
  return byProduct;
}

export async function formatOffers(db, offers, params) {
  const cityId = Number(params.get('city_id'));
  const available = Number(params.get('quantity') ?? 1);
  const cities = await db.prepare('SELECT id, data FROM storefront_cities WHERE id IN (SELECT value FROM json_each(?))')
    .bind(JSON.stringify([...new Set(offers.map(offer => offer.city_id).filter(Boolean))])).all();
  const cityMap = new Map(cities.results.map(row => [row.id, JSON.parse(row.data)]));
  return offers.map(row => {
    const city = cityMap.get(row.city_id) ?? null;
    return {
      id: row.id, stock_item_id: row.id, product_id: row.product_id, warehouse_id: row.warehouse_id, warehouse_name: row.name,
      warehouse: { id: row.warehouse_id, name: row.name, address: row.address, city },
      supplier_code: row.supplier_code, seller_id: 1, is_demo: !!row.is_demo, city,
      price: row.price, old_price: row.old_price, available_qty: row.available_qty,
      is_local: cityId > 0 && cityId === row.city_id,
      receiving_methods: ['pickup_point', 'city_courier'],
    };
  }).sort((a, b) => Number(b.available_qty >= available) - Number(a.available_qty >= available)
    || Number(b.is_local) - Number(a.is_local) || a.price - b.price || a.id - b.id);
}
