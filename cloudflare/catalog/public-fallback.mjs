import snapshot from './public-snapshot.json';
import { placeholderImages } from './item-details.mjs';

const showcaseRows = [
  [['Шины и диски', 'tires', 646], ['Масла и смазки', 'oils', 581], ['Двигатель', 'engine', 821],
    ['Электрика и электроника', 'electrics', 2560], ['Тормозная система', 'brakes', 1773], ['Подвеска', 'suspension', 2248, 156]],
  [['Аксессуары', 'accessories', 1261, 156], ['Фары и освещение', 'lights', 3202], ['Кузов', 'body', 1414],
    ['Трансмиссия', 'transmission', 4457], ['Инструмент и оборудование', 'tools', 3758]],
];
const categoryLinks = new Map(showcaseRows.flat().map(([, , id]) => [id, snapshot.categories.find(category => category.id === id)]));

export function showcase() {
  const rows = showcaseRows.map(row => row.map(([title, image, id, width = 208]) => {
    const category = categoryLinks.get(id);
    return {
      type: 'link', title, image_url: `/assets/desk-tiles/${image}.png`, width,
      show_title: false, href: category ? `/catalog/${category.slug}-${id}c` : '/catalog',
    };
  }));
  rows[1].push({ type: 'all_categories', title: 'Все категории', image_url: '/assets/desk-tiles/all.png', width: 208, show_title: false });
  return Response.json({ title: 'Здесь находят хорошие запчасти', subtitle: null, offers_count_pending: false, categories: { rows } });
}

const supportedListingParams = new Set(['sort', 'include_count', 'page_size', 'limit', 'cursor', 'offset',
  'in_stock', 'city_id', 'has_photo', 'has_photos', 'quantity', '_t']);

export function catalogFallback(url) {
  const path = url.pathname.replace(/\/$/, '');
  const headers = { 'x-catalog-source': 'snapshot', 'cache-control': 'public, max-age=60' };
  if (path === '/api/catalog/categories' || path === '/api/used_parts/categories') {
    return Response.json(snapshot.categories, { headers });
  }
  if (path !== '/api/catalog/products') return null;
  const params = url.searchParams;
  if ([...params.keys()].some(key => !supportedListingParams.has(key))
      || (params.get('sort') ?? 'new') !== 'new' || Number(params.get('quantity') ?? 1) !== 1) return null;
  const limit = Number(params.get('page_size') ?? params.get('limit') ?? 20);
  const offset = Number(params.get('cursor') ?? params.get('offset') ?? 0);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) return null;
  const stock = params.get('in_stock');
  const photos = params.get('has_photos') ?? params.get('has_photo');
  const matching = photos === 'false' ? [] : snapshot.products.filter(product =>
    stock !== 'true' && stock !== 'false' || product.inStock === (stock === 'true'));
  if (offset > 0 && offset >= matching.length) return null;
  const results = matching.slice(offset, offset + limit).map(product => {
    return {
      id: product.id, sku: product.sku, name: product.name, slug: product.slug, brand: product.brand,
      category_id: product.categoryId, part_type_id: product.partTypeId, is_used: product.used,
      is_original: product.original, in_stock: product.inStock, min_price: product.price, global_min_price: product.price,
      images: placeholderImages, stock_items: [], selected_offer: null,
      seller: { id: 1, name: 'DVIG', slug: 'dvig', yookassa_available: false },
    };
  });
  const cursor = position => {
    const next = new URL(url);
    next.searchParams.delete('offset');
    next.searchParams.set('cursor', String(position));
    return next.pathname + next.search;
  };
  const count = params.get('include_count') === 'false' ? null : photos === 'false' ? 0
    : stock === 'true' ? snapshot.inStock : stock === 'false' ? snapshot.count - snapshot.inStock : snapshot.count;
  return Response.json({
    results, count, next: offset + limit < matching.length ? cursor(offset + limit) : null,
    previous: offset ? cursor(Math.max(0, offset - limit)) : null,
  }, { headers });
}
