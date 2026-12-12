const suppliers = ['autotrade', 'rossko', 'forum_auto', 'shatem', 'japancar'];
const parts = [
  ['Масляный фильтр', 560], ['Воздушный фильтр', 850], ['Салонный фильтр', 790],
  ['Комплект тормозных колодок', 2450], ['Тормозной диск', 4950],
  ['Свеча зажигания', 680], ['Ступичный подшипник', 2600], ['Датчик ABS', 1900],
  ['Амортизатор', 4650], ['Шаровая опора', 1550], ['Помпа', 3200], ['Рулевой наконечник', 1400],
];

export async function refreshDemo(db, time) {
  const day = new Date(time).toISOString().slice(0, 10);
  const current = await db.prepare('SELECT day FROM catalog_demo_snapshot WHERE id = 1').first();
  if (current?.day >= day) return;

  const offers = suppliers.flatMap(supplier => parts.map(([description, basePrice], index) => {
    const [priceVariation, stock] = crypto.getRandomValues(new Uint32Array(2));
    return {
      supplier,
      brand: 'Демо',
      article: `DEMO-${String(index + 1).padStart(3, '0')}`,
      description,
      price: Math.round(basePrice * (75 + priceVariation % 51) / 100),
      currency: 'RUB',
      quantity: stock % 41,
      quantity_type: 'exact',
      minimum_order_quantity: 1,
      is_used: supplier === 'japancar',
      is_demo: true,
    };
  }));
  await db.prepare(`
    INSERT INTO catalog_demo_snapshot (id, day, offers) VALUES (1, ?1, ?2)
    ON CONFLICT (id) DO UPDATE SET day = excluded.day, offers = excluded.offers
    WHERE excluded.day > catalog_demo_snapshot.day
  `).bind(day, JSON.stringify(offers)).run();
}

export async function listDemo(db, { limit, offset, article }) {
  const snapshot = await db.prepare('SELECT offers FROM catalog_demo_snapshot WHERE id = 1').first();
  const items = snapshot ? JSON.parse(snapshot.offers) : [];
  const matching = article === null ? items : items.filter(item => item.article === article);
  return { data_mode: 'demo', count: matching.length, results: matching.slice(offset, offset + limit) };
}
