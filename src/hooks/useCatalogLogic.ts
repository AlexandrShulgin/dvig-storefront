'use client'

import { useEffect, useRef, useMemo, useState } from 'react'
import { useUrlParams } from './useUrlParams'
import { useLocation } from './useLocation'
import {
  useInfiniteCatalogProducts,
  CatalogProduct,
  useGetCatalogFacets,
  GetCatalogFacetsParams,
  CatalogFacetsResponse
} from '@/app/api/catalog/products'
import { useGetCatalogCategories, Category } from '@/app/api/catalog/categories'
import { useGetCatalogPartTypeById } from '@/app/api/catalog/part_types'
import {
  useGetVehicleMarks,
  useGetVehicleEngines,
  useGetVehicleEnginesByModel,
  useGetVehicleGenerations,
  useGetVehicleBodies,
} from '@/app/api/vehicle'
import { useFilterStore } from '@/store/filterStore'
import { Part } from '@/app/api/used_parts/parts'
import { filterAndSortCatalogProducts, isLocalProduct } from '@/utils/productSorting'
import { useGetSellers, SellerDetail } from '@/app/api/seller'

export const useCatalogLogic = ({
  initialCategories,
  initialPartName,
  initialPartTypeId
}: {
  initialCategories?: Category[]
  initialPartName?: string
  initialPartTypeId?: number
} = {}) => {
  const urlParams = useUrlParams()
  const { selectedCity } = useLocation()
  const { appliedFilters, setFilter } = useFilterStore()
  const observerTarget = useRef<HTMLDivElement>(null)

  const { data: categoriesData } = useGetCatalogCategories(initialCategories)

  const { categoryId, category, parentCategory } = useMemo<{
    categoryId: number | undefined
    category: Category | null
    parentCategory: Category | null
  }>(() => {
    const targetSlug = urlParams.categorySlug
    const targetId = urlParams.categoryId
    if ((!targetSlug && !targetId) || !categoriesData) {
      return { categoryId: undefined, category: null, parentCategory: null }
    }

    const findCategory = (
      items: Category[],
      parent: Category | null = null
    ): { category: Category | null; parent: Category | null } => {
      for (const item of items) {
        const isMatch = targetId ? item.id === targetId : item.slug === targetSlug
        if (isMatch) {
          return { category: item, parent }
        }
        if (item.children) {
          const res = findCategory(item.children, item)
          if (res.category) return res
        }
      }
      return { category: null, parent: null }
    }

    const { category: foundCategory, parent: foundParent } = findCategory(categoriesData || [])
    return {
      categoryId: foundCategory?.id,
      category: foundCategory,
      parentCategory: foundParent
    }
  }, [categoriesData, urlParams.categorySlug, urlParams.categoryId])

  const activePartTypeId = urlParams.partTypeId || initialPartTypeId
  const { data: currentPartTypeData } = useGetCatalogPartTypeById(
    activePartTypeId as number,
    !!activePartTypeId
  )

  const { data: vehicleMarksData = [] } = useGetVehicleMarks()
  const foundMark = useMemo(() => {
    if (!urlParams.markId && !urlParams.markSlug) return null
    return vehicleMarksData.find((m) =>
      urlParams.markId ? m.id === urlParams.markId : m.slug?.toLowerCase() === urlParams.markSlug?.toLowerCase()
    )
  }, [urlParams.markId, urlParams.markSlug, vehicleMarksData])

  const stableMarkName = useMemo(() => {
    if (foundMark?.name) {
      return foundMark.name
    }
    return urlParams.markSlug ? urlParams.markSlug.toUpperCase() : (urlParams.markId ? undefined : '')
  }, [foundMark, urlParams.markSlug, urlParams.markId])

  useEffect(() => {
    if (stableMarkName !== undefined && appliedFilters.markName !== stableMarkName) {
      setFilter('markName', stableMarkName || undefined)
    }
  }, [stableMarkName, appliedFilters.markName, setFilter])

  const currentMarkName = stableMarkName

  const { data: vehicleEnginesData } = useGetVehicleEngines(
    urlParams.generationId,
    urlParams.bodyId,
    !!urlParams.engineId && !!urlParams.generationId
  )
  const { data: vehicleEnginesByModelData } = useGetVehicleEnginesByModel(
    urlParams.modelId,
    urlParams.bodyId,
    !!urlParams.engineId && !urlParams.generationId && !!urlParams.modelId
  )

  const foundEngineDetail = useMemo(() => {
    if (!urlParams.engineId) return null
    const list = (vehicleEnginesData && vehicleEnginesData.length > 0)
      ? vehicleEnginesData
      : (vehicleEnginesByModelData || [])
    for (const group of list) {
      if (group.engines) {
        const match = group.engines.find((e) => e.id === urlParams.engineId)
        if (match) return match
      }
    }
    return null
  }, [urlParams.engineId, vehicleEnginesData, vehicleEnginesByModelData])

  const stableEngineName = useMemo(() => {
    if (foundEngineDetail?.code || foundEngineDetail?.label) {
      return foundEngineDetail.code || foundEngineDetail.label
    }
    return urlParams.engineId ? undefined : ''
  }, [foundEngineDetail, urlParams.engineId])

  useEffect(() => {
    if (stableEngineName !== undefined && appliedFilters.engineName !== stableEngineName) {
      setFilter('engineName', stableEngineName || undefined)
    }
  }, [stableEngineName, appliedFilters.engineName, setFilter])

  const currentEngineName = stableEngineName

  const { data: vehicleGenerationsData } = useGetVehicleGenerations(
    urlParams.modelId,
    !!urlParams.modelId && !!urlParams.generationId
  )
  const foundGeneration = useMemo(() => {
    if (!urlParams.generationId) return null
    return (vehicleGenerationsData || []).find((g) => g.id === urlParams.generationId)
  }, [urlParams.generationId, vehicleGenerationsData])

  const stableGenerationName = useMemo(() => {
    if (foundGeneration?.label || foundGeneration?.name) {
      return foundGeneration.label || foundGeneration.name
    }
    return urlParams.generationSlug
      ? urlParams.generationSlug.toUpperCase()
      : (urlParams.generationId ? undefined : '')
  }, [foundGeneration, urlParams.generationSlug, urlParams.generationId])

  useEffect(() => {
    if (stableGenerationName !== undefined && appliedFilters.generationName !== stableGenerationName) {
      setFilter('generationName', stableGenerationName || undefined)
    }
  }, [stableGenerationName, appliedFilters.generationName, setFilter])

  const { data: vehicleBodiesData } = useGetVehicleBodies(
    urlParams.generationId,
    !!urlParams.generationId && !!urlParams.bodyId
  )
  const foundBody = useMemo(() => {
    if (!urlParams.bodyId) return null
    return (vehicleBodiesData || []).find((b) => b.id === urlParams.bodyId)
  }, [urlParams.bodyId, vehicleBodiesData])

  const stableBodyName = useMemo(() => {
    if (foundBody?.code || foundBody?.label) {
      return foundBody.code || foundBody.label
    }
    return urlParams.bodySlug
      ? urlParams.bodySlug.toUpperCase()
      : (urlParams.bodyId ? undefined : '')
  }, [foundBody, urlParams.bodySlug, urlParams.bodyId])

  useEffect(() => {
    if (stableBodyName !== undefined && appliedFilters.bodyName !== stableBodyName) {
      setFilter('bodyName', stableBodyName || undefined)
    }
  }, [stableBodyName, appliedFilters.bodyName, setFilter])

  const initialPageNumber = useMemo(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      const p = Number(url.searchParams.get('page') || '1')
      return p > 1 ? p : 1
    }
    return 1
  }, [])

  const [maxVisiblePages, setMaxVisiblePages] = useState<number>(initialPageNumber)

  const fetchParams = useMemo(
    () => ({
      page_size: 24 * initialPageNumber,
      category_id: categoryId,
      city_id: selectedCity?.id,
      quantity: 1,
      part_type_id: urlParams.partTypeId,
      engine_id: urlParams.engineId,
      generation_id: urlParams.generationId,
      modification_id: urlParams.modificationId,
      body_id: urlParams.bodyId,
      mark_id: urlParams.markId,
      brand_id: urlParams.brandId,
      model_id: urlParams.modelId,
      price_min: urlParams.minPrice,
      price_max: urlParams.maxPrice,
      is_used: urlParams.isUsed,
      is_original: urlParams.isOriginal,
      has_photo: urlParams.hasPhotos,
      has_photos: urlParams.hasPhotos,
      in_stock: urlParams.inStock !== undefined ? urlParams.inStock : true,
      sort: urlParams.orderBy || 'new',
      query: urlParams.query,
      attribute: urlParams.attributes,
    }),
    [
      initialPageNumber,
      categoryId,
      selectedCity?.id,
      urlParams.partTypeId,
      urlParams.engineId,
      urlParams.generationId,
      urlParams.modificationId,
      urlParams.bodyId,
      urlParams.markId,
      urlParams.brandId,
      urlParams.modelId,
      urlParams.minPrice,
      urlParams.maxPrice,
      urlParams.isUsed,
      urlParams.isOriginal,
      urlParams.hasPhotos,
      urlParams.inStock,
      urlParams.orderBy,
      urlParams.query,
      urlParams.attributes,
    ]
  )

  const facetsParams: GetCatalogFacetsParams = useMemo(
    () => ({
      category_id: categoryId,
      part_type_id: urlParams.partTypeId,
      mark_id: urlParams.markId,
      brand_id: urlParams.brandId,
      engine_id: urlParams.engineId,
      generation_id: urlParams.generationId,
      modification_id: urlParams.modificationId,
      body_id: urlParams.bodyId,
      model_id: urlParams.modelId,
      city_id: selectedCity?.id,
      quantity: 1,
      price_min: urlParams.minPrice,
      price_max: urlParams.maxPrice,
      is_used: urlParams.isUsed,
      is_original: urlParams.isOriginal,
      has_photos: urlParams.hasPhotos,
      in_stock: urlParams.inStock !== undefined ? urlParams.inStock : true,
      query: urlParams.query,
      attribute: urlParams.attributes,
    }),
    [
      categoryId,
      urlParams.partTypeId,
      urlParams.markId,
      urlParams.brandId,
      urlParams.engineId,
      urlParams.generationId,
      urlParams.modificationId,
      urlParams.bodyId,
      urlParams.modelId,
      selectedCity?.id,
      urlParams.minPrice,
      urlParams.maxPrice,
      urlParams.isUsed,
      urlParams.isOriginal,
      urlParams.hasPhotos,
      urlParams.inStock,
      urlParams.query,
      urlParams.attributes,
    ]
  )

  const { data: facetsData, isLoading: isFacetsLoading } = useGetCatalogFacets(facetsParams)

  const facetMatchedPartType = useMemo(() => {
    if (!activePartTypeId || !facetsData?.part_types) return null
    return facetsData.part_types.find((p) => Number(p.id) === Number(activePartTypeId))
  }, [activePartTypeId, facetsData?.part_types])

  const stablePartName = useMemo(() => {
    const rawName = currentPartTypeData?.name || facetMatchedPartType?.name || initialPartName
    if (rawName) {
      return rawName.charAt(0).toUpperCase() + rawName.slice(1)
    }
    if (urlParams.query) return urlParams.query
    return ''
  }, [currentPartTypeData, facetMatchedPartType, initialPartName, urlParams.query])

  useEffect(() => {
    if (stablePartName && appliedFilters.partTypeName !== stablePartName) {
      setFilter('partTypeName', stablePartName)
    }
  }, [stablePartName, appliedFilters.partTypeName, setFilter])

  const currentPartName = stablePartName

  const {
    data,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage
  } = useInfiniteCatalogProducts(fetchParams)

  const { data: sellers } = useGetSellers()
  const sellersMap = useMemo(() => {
    const map = new Map<number, SellerDetail>()
    if (sellers && Array.isArray(sellers)) {
      sellers.forEach((s) => map.set(s.id, s))
    }
    return map
  }, [sellers])

  const rawProducts: CatalogProduct[] = useMemo(() => {
    return data?.pages.flatMap((page) => page.results) || []
  }, [data])

  const allDisplayedParts: Part[] = useMemo(() => {
    const validProducts = filterAndSortCatalogProducts(rawProducts, {
      selectedCity,
      orderBy: urlParams.orderBy
    })
    return validProducts.map((prod) => {
      const offer = prod.selected_offer
      const stockItem = prod.stock_items?.[0]
      const price = offer?.price ?? prod.min_price ?? stockItem?.price ?? 0
      const oldPrice = offer?.old_price ?? stockItem?.old_price ?? undefined
      const warehouse = stockItem?.warehouse
      const originCity = offer?.city || warehouse?.city || prod.seller?.city
      const receivingCity = offer?.receiving_city

      const isLocal = isLocalProduct(prod, selectedCity)

      const sellerId = prod.seller?.id || 1
      const sellerDetail = sellersMap.get(sellerId)
      const sellerRating = sellerDetail?.rating ?? (prod.seller)?.rating ?? (sellerDetail ? null : 5.0)
      const sellerReviewsCount = sellerDetail?.reviews_count ?? (prod.seller)?.reviews_count ?? (sellerDetail ? 0 : 74)

      return {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        price,
        old_price: oldPrice,
        marking: prod.sku || prod.oem || undefined,
        part_number: prod.oem || prod.sku || undefined,
        pictures: (prod.images || []).map((imgUrl, i) => ({ id: i + 1, image: imgUrl, absolute_url: imgUrl })),
        supplier: {
          id: sellerId,
          name: prod.seller?.name || sellerDetail?.name || 'Двиг.ру',
          slug: prod.seller?.slug || sellerDetail?.slug || 'dvig',
          logo: prod.seller?.logo || sellerDetail?.logo || null,
          rating: sellerRating != null ? String(sellerRating) : null,
          reviews_count: sellerReviewsCount,
          city: originCity ? { id: originCity.id, name: originCity.name, slug: (originCity).slug || '' } : { id: 1, name: 'Екатеринбург', slug: 'ekaterinburg' },
          cityStatus: isLocal ? 'local' : 'delivery'
        },
        brand: prod.brand ? { id: prod.brand.id, name: prod.brand.name, slug: prod.brand.slug } : undefined,
        selected_offer: offer,
        global_min_price: prod.global_min_price,
        stock_item_id: offer?.stock_item_id || stockItem?.id,
        requires_transfer: offer?.requires_transfer,
        distance_km: offer?.distance_km,
        receiving_city: receivingCity
      } as unknown as Part
    })
  }, [rawProducts, selectedCity, urlParams.orderBy, sellersMap])

  const loadedPageCount = Math.max(initialPageNumber, Math.ceil(rawProducts.length / 24))

  useEffect(() => {
    if (loadedPageCount > maxVisiblePages) {
      setMaxVisiblePages(loadedPageCount)
    }
  }, [loadedPageCount])

  const displayedParts = useMemo(() => {
    const limit = maxVisiblePages * 24
    return allDisplayedParts.slice(0, limit)
  }, [allDisplayedParts, maxVisiblePages])

  const priceRange = useMemo(() => {
    if (facetsData?.price?.min != null || facetsData?.price?.max != null) {
      return {
        min: facetsData.price.min != null ? facetsData.price.min : undefined,
        max: facetsData.price.max != null ? facetsData.price.max : undefined,
      }
    }
    if (displayedParts.length === 0) return { min: undefined, max: undefined }
    const prices = displayedParts.map((part) => part.price).filter((p) => p != null)
    if (prices.length === 0) return { min: undefined, max: undefined }
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    }
  }, [facetsData?.price, displayedParts])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    const currentUrlPage = Number(url.searchParams.get('page') || '1')
    if (currentUrlPage !== maxVisiblePages && maxVisiblePages >= 1) {
      url.searchParams.set('page', String(maxVisiblePages))
      window.history.pushState({ page: maxVisiblePages }, '', url.toString())
    }
  }, [maxVisiblePages])

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (typeof window === 'undefined') return
      const url = new URL(window.location.href)
      const targetPage = Number(url.searchParams.get('page') || '1')
      setMaxVisiblePages(targetPage > 0 ? targetPage : 1)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const currentTarget = observerTarget.current
    if (!currentTarget) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (maxVisiblePages < loadedPageCount) {
            setMaxVisiblePages((prev) => prev + 1)
          } else if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
          }
        }
      },
      { threshold: 0.1, rootMargin: '300px' }
    )

    observer.observe(currentTarget)
    return () => observer.disconnect()
  }, [maxVisiblePages, loadedPageCount, hasNextPage, isFetchingNextPage, fetchNextPage])

  const handleFetchNext = () => {
    if (maxVisiblePages < loadedPageCount) {
      setMaxVisiblePages((prev) => prev + 1)
    } else if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  return {
    rawProducts,
    displayedParts,
    priceRange,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage: handleFetchNext,
    isError,
    observerTarget,
    urlParams,
    currentPartName,
    currentMarkName,
    currentEngineName,
    categoriesData,
    category,
    parentCategory,
    facetsData,
    isFacetsLoading,
    loadedPageCount: maxVisiblePages,
    appliedFilters
  }
}
