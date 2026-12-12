import { isAxiosError } from 'axios'
import { CITY_STORAGE_KEY, CITY_COOKIE_KEY } from '../geo/location'
import { api } from '../instance'
import { useQuery, useInfiniteQuery, keepPreviousData } from '@tanstack/react-query'

export type ProductImageSource = string | {
  id?: number
  image?: string
  url?: string
  original?: string
  path?: string
  file?: string
  full_url?: string
  ordering?: number
}

export interface Brand {
  id: number
  name: string
  slug: string
}

export interface City {
  id: number
  name: string
  slug: string
  name_loct?: string
  name_gent?: string
  full_name?: string
  timezone?: string
  is_capital?: boolean
  is_city?: boolean
}

export interface WarehouseLocation {
  srid?: number
  longitude: number
  latitude: number
}

export interface Warehouse {
  id: number
  name: string
  address?: string
  location?: WarehouseLocation | null
  city?: City
}

export interface StockItem {
  id: number
  warehouse?: Warehouse
  available_qty?: number
  available_quantity?: number
  quantity?: number
  price?: number
  old_price?: number | null
}

export interface Seller {
  id: number
  name: string
  shop_name?: string
  avatar?: string | null
  slug: string
  city?: City
  description?: string
  logo?: string | null
  phone?: string
  email?: string
  legal_address?: string
  type?: string
  inn?: string
  kpp?: string
  ogrn?: string
  taxation_system?: string
  vat?: string | null
  type_display?: string
  taxation_system_display?: string
  vat_display?: string
  is_vat_payer?: boolean
  tags?: unknown[]
  created_at?: string
  updated_at?: string
  on_site_display?: string
  orders_count?: number
  followers_count?: number
  rating?: number | null
  reviews_count?: number
  is_online?: boolean
}

export interface CategorySimple {
  id: number
  name: string
  slug: string
}

export interface PartTypeSimple {
  id: number
  name: string
  slug: string
  category?: CategorySimple | null
}

export interface AttributeUnit {
  id: number
  name: string
  symbol?: string
  description?: string | null
}

export interface AttributeChoice {
  id: number
  value: string
  sort_order?: number
}

export interface AttributeDetail {
  id: number
  name: string
  title?: string
  unit?: AttributeUnit | null
  data_type?: 'enum' | 'string' | 'integer' | 'float' | 'boolean' | 'date' | string
  is_filterable?: boolean
  is_required?: boolean
  is_global?: boolean
  sort_order?: number
  choices?: AttributeChoice[]
}

export interface AttributeValue {
  id?: number
  attribute?: AttributeDetail
  value_choice?: AttributeChoice | null
  value_string?: string | null
  value_integer?: number | null
  value_float?: number | null
  value_boolean?: boolean | null
  value_date?: string | null
  value?: string | number | boolean | null
  formatted_value?: string
}

export interface VehicleFitment {
  id?: number
  is_demo?: boolean
  make?: { name?: string; slug?: string }
  brand?: { name?: string }
  model?: { name?: string; slug?: string; code?: string }
  generation?: { name?: string; slug?: string }
  engine?: { name?: string; slug?: string }
  body?: string | { name?: string; code?: string }
  modification?: string | { name?: string }
  year_from?: number
  year_to?: number
}

export interface AnalogueProduct {
  id: number
  sku?: string | null
  brand?: Brand
  name?: string
  slug?: string
  oem?: string | null
  min_price?: number | null
  images?: string[]
}

export interface Analogue {
  analogue: AnalogueProduct
  relation_type?: string
  brand?: Brand | string
  sku?: string | null
  oem?: string | null
  marking?: string
  number?: string
}

export interface SelectedOfferCity {
  id: number
  name: string
  slug?: string
}

export interface SelectedOffer {
  stock_item_id: number
  warehouse_id?: number
  city?: SelectedOfferCity | null
  is_local: boolean
  distance_km?: number | null
  price: number
  old_price?: number | null
  available_qty: number
  receiving_methods?: string[]
  receiving_city?: SelectedOfferCity | null
  store_id?: number | null
  network_pickup_point_id?: number | null
  requires_transfer: boolean
}

export interface CatalogProduct {
  id: number
  name: string
  slug: string
  sku?: string | null
  oem?: string | null
  brand: Brand
  seller: Seller
  category_id?: number
  part_type_id?: number
  is_used?: boolean
  is_original?: boolean
  condition?: string
  origin?: string
  min_price: number | null
  global_min_price?: number | null
  selected_offer?: SelectedOffer | null
  in_stock: boolean
  stock_items?: StockItem[]
  images: string[]
  image?: string
  pictures?: string[]
  old_price?: number | null
  has_photos?: boolean
}

export interface PairedProduct {
  id: number
  sku?: string | null
  brand?: {
    id: number
    name: string
    slug: string
    is_oem?: boolean
    logo?: string | null
  } | null
  name: string
  slug: string
  installation_positions?: string[]
  created_at?: string
  updated_at?: string
  price?: number | null
  min_price?: number | null
  images?: string[]
}

export interface CatalogProductDetail {
  id: number
  seller: Seller
  brand: Brand
  category?: CategorySimple | null
  part_type?: PartTypeSimple | null
  sku?: string | null
  oem?: string | null
  name: string
  slug: string
  description?: string | null
  is_original?: boolean
  is_discounted?: boolean
  is_used?: boolean
  attribute_values?: AttributeValue[]
  vehicle_fitments?: VehicleFitment[]
  stock_items?: StockItem[]
  analogues?: Analogue[]
  images: string[]
  min_price?: number | null
  global_min_price?: number | null
  selected_offer?: SelectedOffer | null
  in_stock?: boolean
  installation_positions?: string[]
  paired_products?: PairedProduct[]
}


export const getAttributeValueString = (attrVal: AttributeValue): string => {
  if (attrVal.formatted_value) return attrVal.formatted_value
  if (attrVal.value_choice?.value) return attrVal.value_choice.value
  if (attrVal.value_string !== null && attrVal.value_string !== undefined) return attrVal.value_string
  if (attrVal.value_integer !== null && attrVal.value_integer !== undefined) return String(attrVal.value_integer)
  if (attrVal.value_float !== null && attrVal.value_float !== undefined) return String(attrVal.value_float)
  if (attrVal.value_boolean !== null && attrVal.value_boolean !== undefined) return attrVal.value_boolean ? 'Да' : 'Нет'
  if (attrVal.value_date) return attrVal.value_date
  if (attrVal.value !== null && attrVal.value !== undefined) return String(attrVal.value)
  return ''
}

export const getAttributeFormattedValue = (attrVal: AttributeValue): string => {
  const strVal = getAttributeValueString(attrVal)
  if (!strVal) return ''
  const symbol = attrVal.attribute?.unit?.symbol
  if (symbol && symbol.trim()) {
    return `${strVal} ${symbol}`
  }
  return strVal
}

export interface GetCatalogProductsResponse {
  results: CatalogProduct[]
  count?: number | null
  next: string | null
  previous: string | null
}

export interface GetCatalogProductsParams {
  include_count?: boolean
  category_id?: number | null
  part_type_id?: number | null
  brand_id?: number | null
  seller_id?: number | null
  city_id?: number | null
  quantity?: number | null
  in_stock?: boolean | null
  has_photo?: boolean | null
  has_photos?: boolean | null
  is_used?: boolean | null
  is_original?: boolean | null
  price_min?: number | null
  price_max?: number | null
  sort?: 'new' | 'price' | '-price' | string | null
  cursor?: string | null
  page_size?: number | null
  mark_id?: number | null
  model_id?: number | null
  generation_id?: number | null
  body_id?: number | null
  engine_id?: number | null
  modification_id?: number | null
  complectation_id?: number | null
  attribute?: string[] | string | null
  query?: string | null
}


export interface CatalogFacetBrand {
  id: number
  name: string
  slug: string
  count: number
}

export interface CatalogFacetPartType {
  id: number
  name: string
  slug: string
  count: number
}

export interface CatalogFacetPrice {
  min: number | null
  max: number | null
}

export interface CatalogFacetAttributeValue {
  value: string
  choice_id: number
  count: number
}

export interface CatalogFacetAttributeChoice {
  id: number
  value: string
  sort_order?: number
}

export interface CatalogFacetAttributeMeta {
  id: number
  name: string
  data_type?: string
  is_filterable?: boolean
  is_required?: boolean
  is_global?: boolean
  sort_order?: number
  choices?: CatalogFacetAttributeChoice[]
}

export interface CatalogFacetAttribute {
  id?: number
  name?: string
  attribute?: CatalogFacetAttributeMeta
  values: CatalogFacetAttributeValue[]
}

export interface CatalogFacetsResponse {
  brands: CatalogFacetBrand[]
  part_types: CatalogFacetPartType[]
  price: CatalogFacetPrice
  attributes: CatalogFacetAttribute[]
}

export interface NormalizedFacetAttribute {
  id: number
  name: string
  values: CatalogFacetAttributeValue[]
}

export const getValidFacetAttributes = (
  facetsData?: CatalogFacetsResponse | null
): NormalizedFacetAttribute[] => {
  if (!facetsData?.attributes) return []
  return facetsData.attributes
    .map((item) => ({
      id: item.attribute?.id ?? item.id ?? 0,
      name: item.attribute?.name ?? item.name ?? '',
      values: (item.values || []).filter((v) => v.count > 0),
    }))
    .filter((item) => Boolean(item.name) && item.values.length > 0)
}

export const isCatalogFacetsEmpty = (facetsData?: CatalogFacetsResponse | null): boolean => {
  if (!facetsData) return false
  return (
    (!facetsData.brands || facetsData.brands.length === 0) &&
    (!facetsData.part_types || facetsData.part_types.length === 0) &&
    (facetsData.price?.min == null && facetsData.price?.max == null) &&
    getValidFacetAttributes(facetsData).length === 0
  )
}

export type SideFilterLabel = 'Левая' | 'Правая' | 'Передняя' | 'Задняя'

export interface FacetSideOption {
  label: SideFilterLabel
  attrParam: string
}

export interface FacetFilterAvailability {
  hasFacetsLoaded: boolean
  isEmpty: boolean
  hasPartTypes: boolean
  hasPrice: boolean
  hasBrands: boolean
  conditionValues: Array<'new' | 'used'>
  hasCondition: boolean
  sideOptions: FacetSideOption[]
  sideAttrIds: number[]
  hasSide: boolean
}

export const getFacetFilterAvailability = (
  facetsData?: CatalogFacetsResponse | null,
  isFacetsLoading?: boolean
): FacetFilterAvailability => {
  const hasFacetsLoaded = !isFacetsLoading && !!facetsData
  const isEmpty = hasFacetsLoaded && isCatalogFacetsEmpty(facetsData)
  const validAttrs = getValidFacetAttributes(facetsData)

  const conditionValues: Array<'new' | 'used'> = []
  const condAttr = validAttrs.find((a) => a.name.toLowerCase() === 'состояние')
  if (condAttr) {
    condAttr.values.forEach((v) => {
      const low = v.value.toLowerCase()
      if (low === 'новое' && !conditionValues.includes('new')) conditionValues.push('new')
      else if ((low === 'бу' || low === 'с пробегом') && !conditionValues.includes('used')) {
        conditionValues.push('used')
      }
    })
  }

  const sideOptions: FacetSideOption[] = []
  const sideAttrIds: number[] = []
  validAttrs.forEach((attr) => {
    const attrNameLower = attr.name.toLowerCase()
    if (!attrNameLower.includes('место установки') && !attrNameLower.includes('сторона')) return
    if (attr.id) sideAttrIds.push(attr.id)
    attr.values.forEach((v) => {
      const valLower = v.value.toLowerCase()
      const attrParam = `${attr.id}:${v.choice_id ?? v.value}`
      let label: SideFilterLabel | null = null
      if (valLower.includes('слева') || valLower === 'левая') label = 'Левая'
      else if (valLower.includes('справа') || valLower === 'правая') label = 'Правая'
      else if (valLower.includes('перед')) label = 'Передняя'
      else if (valLower.includes('зад')) label = 'Задняя'
      if (label && !sideOptions.some((o) => o.label === label)) {
        sideOptions.push({ label, attrParam })
      }
    })
  })

  return {
    hasFacetsLoaded,
    isEmpty,
    hasPartTypes: (facetsData?.part_types?.length || 0) > 0,
    hasPrice: facetsData?.price?.min != null || facetsData?.price?.max != null,
    hasBrands: (facetsData?.brands?.length || 0) > 0,
    conditionValues,
    hasCondition: conditionValues.length > 0,
    sideOptions,
    sideAttrIds,
    hasSide: sideOptions.length > 0,
  }
}

export interface GetCatalogFacetsParams {
  category_id?: number | null
  part_type_id?: number | null
  brand_id?: number | null
  seller_id?: number | null
  city_id?: number | null
  quantity?: number | null
  in_stock?: boolean | null
  has_photo?: boolean | null
  has_photos?: boolean | null
  is_used?: boolean | null
  is_original?: boolean | null
  price_min?: number | null
  price_max?: number | null
  mark_id?: number | null
  model_id?: number | null
  generation_id?: number | null
  body_id?: number | null
  engine_id?: number | null
  modification_id?: number | null
  complectation_id?: number | null
  attribute?: string[] | string | null
  query?: string | null
}


const extractCursor = (url: string | null): string | null => {
  if (!url) return null
  if (!url.includes('http') && !url.includes('cursor=')) {
    return url
  }
  try {
    const urlObj = new URL(url)
    return urlObj.searchParams.get('cursor')
  } catch {
    const match = url.match(/[?&]cursor=([^&]+)/)
    return match ? decodeURIComponent(match[1]) : null
  }
}


type CatalogPageWithCityStatus = GetCatalogProductsResponse & { cityUnavailable?: boolean }

const getCatalogPage = async (
  path: string,
  searchParams: URLSearchParams,
  cityUnavailable = false
): Promise<CatalogPageWithCityStatus> => {
  const request = async () => {
    const { data } = await api.get<GetCatalogProductsResponse>(path, {
      params: searchParams
    })
    return data || { results: [], next: null, previous: null, count: 0 }
  }

  try {
    const page = await request()
    return cityUnavailable ? { ...page, cityUnavailable: true } : page
  } catch (error) {
    if (!searchParams.has('city_id') || !isAxiosError(error) ||
      error.response?.status !== 404 || error.response.data?.error?.message !== 'Город не найден') {
      throw error
    }

    searchParams.delete('city_id')
    return { ...await request(), cityUnavailable: true }
  }
}

export const getCatalogProducts = async (params: GetCatalogProductsParams = {}): Promise<GetCatalogProductsResponse> => {
  const searchParams = new URLSearchParams()

  const effectiveHasPhoto = params.has_photo !== undefined
    ? params.has_photo
    : (params.has_photos !== undefined ? params.has_photos : process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' ? undefined : true)

  const effectiveInStock = params.in_stock !== undefined
    ? params.in_stock
    : true

  const resolvedCityId = resolveCurrentCityId(params.city_id)

  const queryParams: Record<string, unknown> = {
    sort: 'new',
    ...params,
  }

  queryParams.city_id = resolvedCityId

  if (effectiveHasPhoto !== null && effectiveHasPhoto !== undefined) {
    queryParams.has_photo = effectiveHasPhoto
    queryParams.has_photos = effectiveHasPhoto
  }

  if (effectiveInStock !== null && effectiveInStock !== undefined) {
    queryParams.in_stock = effectiveInStock
  }

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null) return

    if (key === 'attribute') {
      if (Array.isArray(value)) {
        value.forEach(val => searchParams.append('attribute', String(val)))
      } else {
        searchParams.append('attribute', String(value))
      }
    } else {
      searchParams.append(key, String(value))
    }
  })

  const path = params.query ? '/catalog/products/search' : '/catalog/products'
  return getCatalogPage(path, searchParams)
}

export interface GetCatalogProductByIdParams {
  city_id?: number | null
  quantity?: number | null
}

export const getCatalogProductById = async (
  id: number | string,
  params?: GetCatalogProductByIdParams
): Promise<CatalogProductDetail> => {
  const { data } = await api.get<CatalogProductDetail>(`/catalog/products/${id}`, {
    params: params && Object.keys(params).length > 0 ? params : undefined
  })
  return data
}

export const getCatalogFacets = async (params: GetCatalogFacetsParams = {}): Promise<CatalogFacetsResponse> => {
  const searchParams = new URLSearchParams()

  const queryParams: Record<string, unknown> = {
    ...params,
  }

  delete queryParams.has_photo
  const effectiveHasPhoto = params.has_photos !== undefined ? params.has_photos : params.has_photo
  if (effectiveHasPhoto !== undefined && effectiveHasPhoto !== null) {
    queryParams.has_photos = effectiveHasPhoto
  }

  if (params.in_stock !== undefined && params.in_stock !== null) {
    queryParams.in_stock = params.in_stock
  }

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    if (key === 'attribute') {
      if (Array.isArray(value)) {
        value.forEach((val) => searchParams.append('attribute', String(val)))
      } else {
        searchParams.append('attribute', String(value))
      }
    } else {
      searchParams.append(key, String(value))
    }
  })

  const { data } = await api.get<CatalogFacetsResponse>('/catalog/facets', {
    params: searchParams
  })
  return data
}


export const useGetCatalogFacets = (params?: GetCatalogFacetsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['catalogFacets', params],
    queryFn: () => getCatalogFacets(params),
    enabled,
    staleTime: 60000,
  })
}

export const useGetCatalogProducts = (params?: GetCatalogProductsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['catalogProducts', params],
    queryFn: () => getCatalogProducts({ include_count: false, ...params }),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export const useGetCatalogProductById = (
  id?: number | string | null,
  params?: GetCatalogProductByIdParams | boolean,
  enabled: boolean = true
) => {
  const actualParams = typeof params === 'object' && params !== null ? params : undefined
  const isEnabled = typeof params === 'boolean' ? params : enabled
  return useQuery({
    queryKey: ['catalogProduct', id, actualParams],
    queryFn: () => getCatalogProductById(id!, actualParams),
    enabled: Boolean(id && id !== 0 && isEnabled),
    retry: false,
  })
}

export const useInfiniteCatalogProducts = (params: Omit<GetCatalogProductsParams, 'cursor'> = {}) => {
  return useInfiniteQuery({
    queryKey: ['catalogProducts', 'infinite', params],
    queryFn: ({ pageParam }) => {
      const pageSize = params.page_size || 24
      return getCatalogProducts({
        sort: 'new',
        include_count: false,
        ...params,
        page_size: pageSize,
        cursor: pageParam as string | null
      })
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => {
      return extractCursor(lastPage.next)
    },
    getPreviousPageParam: (firstPage) => {
      return extractCursor(firstPage.previous)
    }
  })
}

const parseCityId = (value: unknown): number | undefined => {
  if (typeof value !== 'number' && typeof value !== 'string') return undefined
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : undefined
}

export const resolveCurrentCityId = (explicitCityId?: number | null): number | undefined => {
  const explicit = parseCityId(explicitCityId)
  if (explicit !== undefined || typeof window === 'undefined') return explicit

  try {
    const stored = localStorage.getItem(CITY_STORAGE_KEY)
    const id = stored ? parseCityId(JSON.parse(stored)?.id) : undefined
    if (id !== undefined) return id
  } catch {
  }

  const cookie = document.cookie.split('; ').find((item) => item.startsWith(CITY_COOKIE_KEY + '='))
  return parseCityId(cookie?.slice(CITY_COOKIE_KEY.length + 1))
}

export interface SearchCatalogProductsParams extends GetCatalogProductsParams {
  query: string
}

export const searchCatalogProducts = async (
  params: SearchCatalogProductsParams,
  cityUnavailable = false
): Promise<CatalogPageWithCityStatus> => {
  const searchParams = new URLSearchParams()

  const effectiveHasPhoto = params.has_photo !== undefined
    ? params.has_photo
    : (params.has_photos !== undefined ? params.has_photos : process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' ? undefined : true)

  const effectiveInStock = params.in_stock !== undefined
    ? params.in_stock
    : true

  const resolvedCityId = cityUnavailable ? undefined : resolveCurrentCityId(params.city_id)

  const queryParams: Record<string, unknown> = {
    sort: 'relevance',
    ...params,
  }

  queryParams.city_id = resolvedCityId

  if (effectiveHasPhoto !== null && effectiveHasPhoto !== undefined) {
    queryParams.has_photo = effectiveHasPhoto
    queryParams.has_photos = effectiveHasPhoto
  }

  if (effectiveInStock !== null && effectiveInStock !== undefined) {
    queryParams.in_stock = effectiveInStock
  }

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null) return

    if (key === 'attribute') {
      if (Array.isArray(value)) {
        value.forEach(val => searchParams.append('attribute', String(val)))
      } else {
        searchParams.append('attribute', String(value))
      }
    } else {
      searchParams.append(key, String(value))
    }
  })

  return getCatalogPage('/catalog/products/search', searchParams, cityUnavailable)
}

export const useSearchCatalogProducts = (params: SearchCatalogProductsParams, enabled: boolean = true) => {
  const resolvedCityId = resolveCurrentCityId(params.city_id)
  const effectiveParams = { ...params, city_id: resolvedCityId }

  return useQuery({
    queryKey: ['searchCatalogProducts', effectiveParams],
    queryFn: () => searchCatalogProducts(effectiveParams),
    enabled: Boolean(effectiveParams.query && effectiveParams.query.trim().length >= 2 && enabled)
  })
}

export const useInfiniteSearchCatalogProducts = (params: Omit<SearchCatalogProductsParams, 'cursor'>, enabled: boolean = true) => {
  const resolvedCityId = resolveCurrentCityId(params.city_id)
  const effectiveParams = { ...params, city_id: resolvedCityId }

  return useInfiniteQuery({
    queryKey: ['searchCatalogProducts', 'infinite', effectiveParams],
    queryFn: ({ pageParam }) => {
      const pageSize = effectiveParams.page_size || 24
      return searchCatalogProducts({
        sort: 'relevance',
        ...effectiveParams,
        page_size: pageSize,
        cursor: pageParam.cursor
      }, pageParam.cityUnavailable)
    },
    initialPageParam: { cursor: null as string | null, cityUnavailable: false },
    getNextPageParam: (lastPage) => {
      const cursor = extractCursor(lastPage.next)
      return cursor ? { cursor, cityUnavailable: Boolean(lastPage.cityUnavailable) } : undefined
    },
    getPreviousPageParam: (firstPage) => {
      const cursor = extractCursor(firstPage.previous)
      return cursor ? { cursor, cityUnavailable: Boolean(firstPage.cityUnavailable) } : undefined
    },
    enabled: Boolean(effectiveParams.query && effectiveParams.query.trim().length >= 2 && enabled)
  })
}

export interface CatalogSuggestItem {
  id: number
  name: string
  slug: string
}

export interface CatalogSuggestProduct {
  id: number
  name: string
  slug: string
  sku?: string
  brand_name?: string
  brand?: string | { name?: string }
  oem?: string
  article?: string
}

export interface CatalogSuggestPartType {
  id: number
  name: string
  slug: string
  category?: {
    id: number
    name: string
    slug: string
  }
}

export interface CatalogSuggestBrand {
  id: number
  name: string
  slug: string
  logo?: string
  image?: string
}

export interface CatalogSuggestResponse {
  suggestions: string[]
  products: CatalogSuggestProduct[]
  categories: CatalogSuggestItem[]
  part_types: CatalogSuggestPartType[]
  brands: CatalogSuggestBrand[]
}

export interface CatalogSuggestParams {
  query: string
  seller_id?: number | null
}

export const getCatalogSuggest = async (params: CatalogSuggestParams): Promise<CatalogSuggestResponse> => {
  const searchParams = new URLSearchParams()
  searchParams.append('query', params.query)
  if (params.seller_id !== undefined && params.seller_id !== null) {
    searchParams.append('seller_id', String(params.seller_id))
  }

  const { data } = await api.get<CatalogSuggestResponse>('/catalog/products/suggest', {
    params: searchParams
  })
  return data
}

export const useCatalogSuggest = (params: CatalogSuggestParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['catalogSuggest', params.query, params.seller_id],
    queryFn: () => getCatalogSuggest(params),
    enabled: Boolean(params.query && params.query.trim().length >= 1 && enabled),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
  })
}

export interface ProductCollectionsResponse {
  may_need: CatalogProduct[]
  more_options: CatalogProduct[]
  you_bought: CatalogProduct[]
}

export const getProductCollections = async (
  productId: number | string,
  params?: { city_id?: number | null; quantity?: number | null }
): Promise<ProductCollectionsResponse> => {
  const { data } = await api.get<ProductCollectionsResponse>(`/catalog/products/${productId}/collections`, {
    params: params && Object.keys(params).length > 0 ? params : undefined
  })
  return data
}

export const useGetProductCollections = (
  productId?: number | string | null,
  params?: { city_id?: number | null; quantity?: number | null } | boolean,
  enabled: boolean = true
) => {
  const actualParams = typeof params === 'object' && params !== null ? params : undefined
  const isEnabled = typeof params === 'boolean' ? params : enabled
  return useQuery({
    queryKey: ['productCollections', productId, actualParams],
    queryFn: () => getProductCollections(productId!, actualParams),
    enabled: Boolean(productId && productId !== 0 && isEnabled),
    staleTime: 60000,
  })
}


export interface ProductStockOffer {
  stock_item_id: number
  warehouse_id: number
  warehouse_name: string
  seller_id: number
  seller_name?: string
  supplier_code?: string
  warehouse_type?: string
  price: number
  old_price?: number | null
  available_qty: number
  available_quantity?: number
  distance_km?: number | null
  created_at?: string
  updated_at?: string
  delivery_days?: number | null
  delivery_price?: number | null
  delivery_date?: string | null
}

export interface GetProductStocksParams {
  city_id?: number | null
  quantity?: number | null
  offset?: number | null
  limit?: number | null
}

export const getProductStocks = async (
  productId: number | string,
  params: GetProductStocksParams = {}
): Promise<ProductStockOffer[]> => {
  const { data } = await api.get<ProductStockOffer[]>(`/catalog/products/${productId}/stocks`, {
    params,
  })
  return data
}

export const useGetProductStocks = (
  productId?: number | string | null,
  params?: GetProductStocksParams,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['productStocks', productId, params],
    queryFn: () => getProductStocks(productId!, params),
    enabled: Boolean(productId && productId !== 0 && enabled),
    staleTime: 30000,
  })
}



