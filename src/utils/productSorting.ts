
export type CityInfo = {
  id?: number | null
  name?: string | null
}

export interface ProductSortOptions {
  selectedCity?: CityInfo | null
  orderBy?: string | null
}

interface ProductForSorting {
  images?: readonly unknown[] | null
  pictures?: readonly unknown[] | null
  image?: unknown
  photo?: unknown
  has_photos?: unknown
  has_photo?: unknown
  in_stock?: boolean
  outOfStock?: boolean
  available_qty?: number | null
  availableQty?: number | null
  quantity?: number | null
  price?: number | null
  min_price?: number | null
  rating?: unknown
  distance?: number | null
  distance_km?: number | null
  is_local?: boolean
  cityStatus?: string
  city?: CityInfo | string | null
  selected_offer?: {
    available_qty?: number
    price?: number | null
    is_local?: boolean
    city?: CityInfo | null
    distance_km?: number | null
  } | null
  stock_items?: readonly {
    quantity?: number
    price?: number | null
    warehouse?: { city?: CityInfo | null } | null
  }[] | null
  supplier?: { city?: CityInfo | null; cityStatus?: string; rating?: unknown } | null
  seller?: { city?: CityInfo | null; rating?: unknown } | null
}

export function normalizeCityStem(cityName?: string | null): string {
  if (!cityName || typeof cityName !== 'string') return ''
  return cityName
    .trim()
    .toLowerCase()
    .replace(/^из\s+/i, '')
    .replace(/^в\s+/i, '')
    .replace(/^г\.\s*/i, '')
    .replace(/(а|я|е|и|у|ом|ой|о)$/i, '')
}

export function hasProductPhoto(item: ProductForSorting | null | undefined): boolean {
  if (!item) return false
  if (Array.isArray(item.images) && item.images.length > 0 && Boolean(item.images[0])) return true
  if (Array.isArray(item.pictures) && Boolean(item.pictures[0])) return true
  if (typeof item.image === 'string' && item.image.trim().length > 0 && !item.image.includes('placeholder')) return true
  if (typeof item.photo === 'string' && item.photo.trim().length > 0) return true
  if (Boolean(item.has_photos) || Boolean(item.has_photo)) return true
  return false
}

export function isProductInStock(item: ProductForSorting | null | undefined): boolean {
  if (!item) return false

  if (item.in_stock === false) return false
  if (item.outOfStock === true) return false

  if (typeof item.available_qty === 'number' && item.available_qty <= 0) return false
  if (typeof item.availableQty === 'number' && item.availableQty <= 0) return false
  if (typeof item.quantity === 'number' && item.quantity <= 0) return false

  if (item.selected_offer) {
    if (typeof item.selected_offer.available_qty === 'number' && item.selected_offer.available_qty <= 0) {
      return false
    }
  }

  if (item.stock_items?.length) {
    const hasAnyStock = item.stock_items.some(si => si && (si.quantity === undefined || si.quantity > 0))
    if (!hasAnyStock) return false
  }

  const price = item.selected_offer?.price ?? item.price ?? item.min_price ?? item.stock_items?.[0]?.price
  if (price === null || price === undefined || Number(price) <= 0) {
    return false
  }

  return true
}

export function isLocalProduct(item: ProductForSorting | null | undefined, selectedCity?: CityInfo | null): boolean {
  if (!item) return false

  if (typeof item.selected_offer?.is_local === 'boolean') {
    return item.selected_offer.is_local
  }
  if (typeof item.is_local === 'boolean') {
    return item.is_local
  }

  const cityStatus = item.supplier?.cityStatus ?? item.cityStatus
  if (cityStatus === 'delivery' && (!selectedCity || (!selectedCity.id && !selectedCity.name))) {
    return false
  }

  const productCity = typeof item.city === 'object' ? item.city : null
  const cityId =
    item.selected_offer?.city?.id ??
    item.stock_items?.[0]?.warehouse?.city?.id ??
    item.supplier?.city?.id ??
    item.seller?.city?.id ??
    productCity?.id

  if (selectedCity?.id && cityId) {
    return Number(selectedCity.id) === Number(cityId)
  }

  const cityName =
    item.selected_offer?.city?.name ??
    item.stock_items?.[0]?.warehouse?.city?.name ??
    item.supplier?.city?.name ??
    item.seller?.city?.name ??
    productCity?.name ??
    (typeof item.city === 'string' ? item.city : undefined)

  if (selectedCity?.name && cityName) {
    const stemSelected = normalizeCityStem(selectedCity.name)
    const stemCity = normalizeCityStem(cityName)
    if (stemSelected && stemCity && stemSelected === stemCity) {
      return true
    }
  }

  if (cityStatus === 'local' && (!selectedCity || (!selectedCity.id && !selectedCity.name))) {
    return true
  }

  return false
}

export function getProductDistance(item: ProductForSorting | null | undefined, selectedCity?: CityInfo | null): number {
  if (!item) return Infinity
  if (isLocalProduct(item, selectedCity)) return 0

  const distance =
    item.selected_offer?.distance_km ??
    item.distance_km ??
    item.distance

  if (typeof distance === 'number' && !isNaN(distance) && distance >= 0) {
    return distance
  }

  return Infinity
}

function getProductPrice(item: ProductForSorting): number {
  const p = item.selected_offer?.price ?? item.price ?? item.min_price ?? item.stock_items?.[0]?.price
  return typeof p === 'number' && !isNaN(p) ? p : 0
}

function getProductRating(item: ProductForSorting): number {
  const r = Number(item.supplier?.rating ?? item.seller?.rating ?? item.rating ?? 0)
  return !isNaN(r) ? r : 0
}

function resolveSortOptions(sortOptions?: CityInfo | ProductSortOptions | null): ProductSortOptions {
  if (!sortOptions) return {}
  if ('selectedCity' in sortOptions || 'orderBy' in sortOptions) {
    return sortOptions as ProductSortOptions
  }
  return { selectedCity: sortOptions as CityInfo }
}

function compareProductsByLocationAndCriteria(
  a: ProductForSorting,
  b: ProductForSorting,
  selectedCity?: CityInfo | null,
  orderBy?: string | null
): number {
  if (selectedCity && (selectedCity.id || selectedCity.name)) {
    const aLocal = isLocalProduct(a, selectedCity)
    const bLocal = isLocalProduct(b, selectedCity)
    if (aLocal && !bLocal) return -1
    if (!aLocal && bLocal) return 1

    if (orderBy === 'price' || orderBy === 'price_asc' || orderBy === 'cheapest') {
      const pDiff = getProductPrice(a) - getProductPrice(b)
      if (pDiff !== 0) return pDiff
    } else if (orderBy === '-price' || orderBy === 'price_desc' || orderBy === 'expensive') {
      const pDiff = getProductPrice(b) - getProductPrice(a)
      if (pDiff !== 0) return pDiff
    } else if (orderBy === 'rating') {
      const rDiff = getProductRating(b) - getProductRating(a)
      if (rDiff !== 0) return rDiff
    } else if (!aLocal && !bLocal) {
      const aDist = getProductDistance(a, selectedCity)
      const bDist = getProductDistance(b, selectedCity)
      if (aDist !== bDist) {
        return aDist - bDist
      }
    }
  } else {
    if (orderBy === 'price' || orderBy === 'price_asc' || orderBy === 'cheapest') {
      const pDiff = getProductPrice(a) - getProductPrice(b)
      if (pDiff !== 0) return pDiff
    } else if (orderBy === '-price' || orderBy === 'price_desc' || orderBy === 'expensive') {
      const pDiff = getProductPrice(b) - getProductPrice(a)
      if (pDiff !== 0) return pDiff
    } else if (orderBy === 'rating') {
      const rDiff = getProductRating(b) - getProductRating(a)
      if (rDiff !== 0) return rDiff
    }
  }

  const aPhoto = hasProductPhoto(a) ? 1 : 0
  const bPhoto = hasProductPhoto(b) ? 1 : 0
  if (aPhoto !== bPhoto) return bPhoto - aPhoto

  return 0
}

export function filterAndSortCatalogProducts<T extends ProductForSorting>(
  products: T[],
  sortOptions?: CityInfo | ProductSortOptions | null
): T[] {
  if (!Array.isArray(products)) return []

  const { selectedCity, orderBy } = resolveSortOptions(sortOptions)
  const inStock = products.filter(isProductInStock)

  return [...inStock].sort((a, b) =>
    compareProductsByLocationAndCriteria(a, b, selectedCity, orderBy)
  )
}

export function sortSearchCatalogProducts<T extends ProductForSorting>(
  products: T[],
  sortOptions?: CityInfo | ProductSortOptions | null
): T[] {
  if (!Array.isArray(products)) return []

  const { selectedCity, orderBy } = resolveSortOptions(sortOptions)

  return [...products].sort((a, b) => {
    const aStock = isProductInStock(a) ? 1 : 0
    const bStock = isProductInStock(b) ? 1 : 0
    if (aStock !== bStock) return bStock - aStock

    return compareProductsByLocationAndCriteria(a, b, selectedCity, orderBy)
  })
}
