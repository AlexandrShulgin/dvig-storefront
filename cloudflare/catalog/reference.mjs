export function normalizeReference(value) {
  return value.normalize('NFKC').trim().toLowerCase().replaceAll('ё', 'е');
}

export async function listCities(db, params, search) {
  const test = [];
  const args = [];
  for (const key of ['country_id', 'district_id', 'region_id']) {
    const id = Number(params.get(key));
    if (Number.isSafeInteger(id) && id > 0) {
      test.push(`${key} = ?`);
      args.push(id);
    }
  }
  const capital = params.get('is_capital');
  if (capital === 'true' || capital === 'false') {
    test.push('is_capital = ?');
    args.push(Number(capital === 'true'));
  }
  const query = normalizeReference((params.get(search ? 'query' : 'name') ?? '').slice(0, 100));
  if (query) {
    test.push('instr(search_key, ?) > 0');
    args.push(query);
  }
  const where = test.length ? 'WHERE ' + test.join(' AND ') : '';
  const limit = Number(params.get('page_size') ?? (search ? 20 : 100));
  const page = Number(params.get('page') ?? 1);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(page) || page < 1) {
    return Response.json({ error: 'Invalid city pagination' }, { status: 400 });
  }
  const order = query ? '(name_key = ?) DESC, (instr(name_key, ?) = 1) DESC, position' : 'position';
  const [results, total] = await db.batch([
    db.prepare(`SELECT data FROM storefront_cities ${where} ORDER BY ${order} LIMIT ? OFFSET ?`)
      .bind(...args, ...(query ? [query, query] : []), limit, (page - 1) * limit),
    db.prepare(`SELECT count(*) AS count FROM storefront_cities ${where}`).bind(...args),
  ]);
  return Response.json({ items: results.results.map(row => JSON.parse(row.data)), count: total.results[0].count });
}

export async function readCity(db, id) {
  const row = await db.prepare('SELECT data FROM storefront_cities WHERE id = ?').bind(id).first();
  return row ? JSON.parse(row.data) : null;
}

export function partType(row) {
  return { id: row.id, name: row.name, slug: row.slug, category: JSON.parse(row.category) };
}

export async function listPartTypes(db, params, categoryIds) {
  const query = normalizeReference((params.get('query') ?? '').slice(0, 100));
  const rows = await db.prepare(`
    SELECT id, name, slug, category FROM storefront_part_types
    WHERE (?1 IS NULL OR category_id IN (SELECT value FROM json_each(?1)))
      AND (?2 = '' OR instr(name_key, ?2) > 0 OR instr(slug, ?2) > 0)
    ORDER BY name_key, id
  `).bind(categoryIds, query).all();
  return Response.json(rows.results.map(partType));
}
