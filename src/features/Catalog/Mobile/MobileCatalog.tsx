'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './MobileCatalog.module.css'
import CatalogJsonLd, { type CatalogSeo } from '../CatalogJsonLd'
import { useCatalogLogic } from '@/hooks/useCatalogLogic'
import { useAppStore } from '@/store/appStore'
import { useFilterStore } from '@/store/filterStore'
import { Category } from '@/app/api/catalog/categories'
import { useLocation } from '@/hooks/useLocation'
import { getCityInLocation } from '@/utils/cityDeclension'
import { buildCatalogPath } from '@/utils/navigation'

import {
  useInfiniteSearchCatalogProducts,
  useGetCatalogProducts,
  getFacetFilterAvailability,
} from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts, sortSearchCatalogProducts, isLocalProduct } from '@/utils/productSorting'
import { useGetSellers, type SellerDetail } from '@/app/api/seller'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'

import MobileCatalogBreadcrumbs from './Components/MobileCatalogBreadcrumbs/MobileCatalogBreadcrumbs'
import MobileCatalogTitle from './Components/MobileCatalogTitle/MobileCatalogTitle'
import MobileCatalogCarBanner from './Components/MobileCatalogCarBanner/MobileCatalogCarBanner'
import MobileCatalogFilters from './Components/MobileCatalogFilters/MobileCatalogFilters'
import MobileCatalogCard, { type MobileCatalogPart } from './Components/MobileCatalogCard/MobileCatalogCard'
import MobileCatalogCardSkeleton from './Components/MobileCatalogCard/MobileCatalogCardSkeleton'
import MobileCatalogPageSkeleton from './Components/MobileCatalogPageSkeleton/MobileCatalogPageSkeleton'
import SortModal from './Components/SortModal/SortModal'
import DeliveryModal from './Components/DeliveryModal/DeliveryModal'
import PriceModal from './Components/PriceModal/PriceModal'
import ConditionModal from './Components/ConditionModal/ConditionModal'
import OriginModal from './Components/OriginModal/OriginModal'
import SideModal from './Components/SideModal/SideModal'
import MobileFilterSheet, { FilterSheetType } from '@/ui/Mobile/MobileFilters/MobileFilterSheet'
import catt1 from '@/ui/IconsV3/catt1.png'
import catt2 from '@/ui/IconsV3/catt2.png'
import catt3 from '@/ui/IconsV3/catt3.png'
import catt4 from '@/ui/IconsV3/catt4.png'
import placeholderImg from '@/ui/IconsV3/placeholder.png'

type CategoryPageItem = { id: string | number; name: string; icon: string; targetUrl?: string }

const categoryPages: CategoryPageItem[][] = [
  [
    { id: 'electrical', name: 'Электрика', icon: catt4.src },
    { id: 'brakes', name: 'Тормозная система', icon: catt3.src },
    { id: 'exhaust', name: 'Выхлопная система', icon: catt1.src },
    { id: 'suspension', name: 'Подвеска', icon: catt2.src },
  ],
  [
    { id: 'engine', name: 'Двигатель', icon: catt4.src },
    { id: 'transmission', name: 'Трансмиссия', icon: catt3.src },
    { id: 'body', name: 'Кузовные детали', icon: catt1.src },
    { id: 'optics', name: 'Оптика и свет', icon: catt2.src },
  ],
  [
    { id: 'steering', name: 'Рулевое управление', icon: catt4.src },
    { id: 'fuel', name: 'Топливная система', icon: catt3.src },
    { id: 'cooling', name: 'Система охлаждения', icon: catt1.src },
    { id: 'climate', name: 'Кондиционирование', icon: catt2.src },
  ],
  [
    { id: 'filters', name: 'Фильтры', icon: catt4.src },
    { id: 'oils', name: 'Масла и жидкости', icon: catt3.src },
    { id: 'accessories', name: 'Аксессуары', icon: catt1.src },
    { id: 'chemicals', name: 'Автохимия', icon: catt2.src },
  ]
]

type CatalogListPart = MobileCatalogPart & {
  slug: string
  layout: 'wide' | 'split'
  oldPrice?: number
  specs?: string
  discountVariant?: 'red' | 'green'
  requires_transfer?: boolean
  distance_km?: number | null
  pictures: { id: number; image: string; absolute_url?: string | null }[]
  offers?: { price: number; countText: string; label: string; rating: string; reviewsCount?: number }
}

const mockParts: CatalogListPart[] = [
  {
    id: 1,
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
    price: 19993,
    slug: 'luzar-lac-0701',
    layout: 'wide',
    specs: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
    brand: { name: 'LUZAR' },
    marking: 'LAC 0701',
    pictures: [
      { id: 1, image: placeholderImg.src },
      { id: 2, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Autojapan',
      rating: '4.9',
      reviews_count: 2229,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 2,
    name: 'Щетка для зачистки клемм аккумулятора',
    price: 243,
    slug: 'arnezi-a0103017',
    layout: 'split',
    specs: 'Щетка для зачистки клемм аккумулятора',
    brand: { name: 'ARNEZI' },
    marking: 'A0103017',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 3,
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    price: 495000,
    slug: 'mitsubishi-motor-8dc9',
    layout: 'wide',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    brand: { name: 'MITSUBISHI' },
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Меркурий',
      rating: '3.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 4,
    name: 'Фильтр масляный',
    price: 559,
    slug: 'mann-filter-h1017n',
    layout: 'split',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    brand: { name: 'MANN-FILTER' },
    marking: 'H1017N',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'DIZEL',
      rating: '',
      reviews_count: 0,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 5,
    name: 'Редуктор задний Lexus RX450H GYL25 2GR',
    price: 10000,
    oldPrice: 11000,
    slug: 'lexus-reduktor-zadniy',
    layout: 'wide',
    specs: 'Редуктор задний Lexus RX450H GYL25 2GR',
    brand: { name: 'LEXUS' },
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 6,
    name: 'Крыша Nissan Leaf ZE1',
    price: 15000,
    oldPrice: 17000,
    slug: 'nissan-krysha-leaf',
    layout: 'split',
    specs: 'Крыша Nissan Leaf ZE1',
    brand: { name: 'NISSAN' },
    pictures: [],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 7,
    name: 'LUZAR › LAC 0701',
    price: 19993,
    slug: 'luzar-lac-0701-2',
    layout: 'wide',
    specs: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 8,
    name: 'ARNEZI › A0103017',
    price: 243,
    slug: 'arnezi-a0103017-2',
    layout: 'split',
    specs: 'Щетка для зачистки клемм аккумулятора',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 9,
    name: 'MITSUBISHI Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    price: 495000,
    slug: 'mitsubishi-motor-8dc9-2',
    layout: 'wide',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  },
  {
    id: 10,
    name: 'MANN-FILTER › H1017N',
    price: 559,
    slug: 'mann-filter-h1017n-2',
    layout: 'split',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: '3 года на сайте'
    }
  }
]

import Link from 'next/link'

interface Props {
  seoText?: string
  h1?: string
  initialCategories?: Category[]
  seo?: CatalogSeo
}

const MobileCatalog = ({ seoText, h1, initialCategories, seo }: Props) => {
  const {
    rawProducts,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    observerTarget,
    urlParams,
    category,
    parentCategory,
    currentPartName,
    loadedPageCount,
    facetsData,
    isFacetsLoading
  } = useCatalogLogic({ initialCategories })

  const router = useRouter()
  const setHeaderType = useAppStore((state) => state.setHeaderType)
  const openMobileFilters = useAppStore((state) => state.openMobileFilters)
  const openModal = useAppStore((state) => state.openModal)
  const openLocationModal = useAppStore((state) => state.openLocationModal)
  const isCarSelectModalOpen = useAppStore((state) => state.isCarSelectModalOpen)
  const openCarSelectModal = useAppStore((state) => state.openCarSelectModal)
  const closeCarSelectModal = useAppStore((state) => state.closeCarSelectModal)
  const appliedFilters = useFilterStore((state) => state.appliedFilters)
  const { selectedCity } = useLocation()

  const searchParams = useSearchParams()
  const searchQuery = searchParams?.get('search') || ''
  const isSearchMode = Boolean(searchQuery && searchQuery.trim().length >= 2)

  const {
    data: searchProductsData,
    isLoading: isSearchLoading,
    isError: isSearchError,
    refetch: refetchSearch,
    hasNextPage: hasSearchNextPage,
    fetchNextPage: fetchSearchNextPage,
    isFetchingNextPage: isFetchingSearchNextPage
  } = useInfiniteSearchCatalogProducts(
    {
      query: searchQuery.trim(),
      city_id: selectedCity?.id,
      quantity: 1,
      page_size: 24,
      price_min: urlParams.minPrice,
      price_max: urlParams.maxPrice,
      is_used: urlParams.isUsed,
      is_original: urlParams.isOriginal,
      has_photo: urlParams.hasPhotos,
      has_photos: urlParams.hasPhotos,
      in_stock: urlParams.inStock,
      sort: urlParams.orderBy || 'relevance'
    },
    isSearchMode
  )

  const activeRawProducts = useMemo(() => {
    if (isSearchMode) {
      const searchItems = searchProductsData?.pages.flatMap((p) => p.results) || []
      return sortSearchCatalogProducts(searchItems, {
        selectedCity,
        orderBy: urlParams.orderBy
      })
    }
    return filterAndSortCatalogProducts(rawProducts, {
      selectedCity,
      orderBy: urlParams.orderBy
    })
  }, [isSearchMode, searchProductsData, rawProducts, selectedCity, urlParams.orderBy])

  const isProductsLoading = isSearchMode ? isSearchLoading : isLoading
  const hasProductsNextPage = isSearchMode ? hasSearchNextPage : hasNextPage
  const isFetchingProductsNextPage = isSearchMode ? isFetchingSearchNextPage : isFetchingNextPage
  const fetchProductsNextPage = isSearchMode ? fetchSearchNextPage : fetchNextPage

  const [isSortModalOpen, setIsSortModalOpen] = useState(false)
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false)
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false)
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false)
  const [isOriginModalOpen, setIsOriginModalOpen] = useState(false)
  const [isSideModalOpen, setIsSideModalOpen] = useState(false)
  const [carSheetType, setCarSheetType] = useState<FilterSheetType | null>(null)
  const [carSelectMode, setCarSelectMode] = useState<'generation' | 'body'>('generation')
  const [activeCatPage, setActiveCatPage] = useState(0)
  const categoriesScrollRef = useRef<HTMLDivElement>(null)
  const [searchObserverEl, setSearchObserverEl] = useState<HTMLDivElement | null>(null)
  const searchObserverTarget = useRef<HTMLDivElement | null>(null)
  const setSearchObserverRef = (el: HTMLDivElement | null) => {
    searchObserverTarget.current = el
    setSearchObserverEl(el)
  }

  useEffect(() => {
    if (!isSearchMode) return
    const el = searchObserverEl
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (hasSearchNextPage && !isFetchingSearchNextPage) {
            fetchSearchNextPage()
          }
        }
      },
      { threshold: 0.1, rootMargin: '400px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [isSearchMode, searchObserverEl, hasSearchNextPage, isFetchingSearchNextPage, fetchSearchNextPage])

  const { data: sellersList } = useGetSellers()
  const sellersMap = useMemo(() => {
    const map = new Map<number, SellerDetail>()
    if (sellersList && Array.isArray(sellersList)) {
      sellersList.forEach((s) => map.set(s.id, s))
    }
    return map
  }, [sellersList])

  const mappedParts = useMemo<CatalogListPart[]>(() => {
    if (activeRawProducts.length > 0) {
      return activeRawProducts.map((prod, idx) => {
        const offer = prod.selected_offer
        const stockItem = prod.stock_items?.[0]
        const warehouse = stockItem?.warehouse
        const originCity = offer?.city || warehouse?.city || prod.seller?.city
        const isLocal = isLocalProduct(prod, selectedCity)
        const sellerId = prod.seller?.id || 1
        const sellerDetail = sellersMap.get(sellerId)
        const sellerRating = sellerDetail?.rating ?? prod.seller?.rating ?? (sellerDetail ? null : 5.0)
        const sellerReviewsCount = sellerDetail?.reviews_count ?? prod.seller?.reviews_count ?? (sellerDetail ? 0 : 74)

        return {
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          price: offer?.price ?? prod.min_price ?? stockItem?.price ?? 0,
          oldPrice: offer?.old_price ?? stockItem?.old_price ?? undefined,
          marking: prod.sku || prod.oem || undefined,
          layout: idx % 3 === 0 ? 'wide' : 'split',
          pictures: (prod.images || []).map((imgUrl, i) => ({ id: i + 1, image: imgUrl, absolute_url: imgUrl })),
          seller: prod.seller,
          stock_items: prod.stock_items,
          selected_offer: offer,
          requires_transfer: offer?.requires_transfer,
          distance_km: offer?.distance_km,
          supplier: {
            id: sellerId,
            name: prod.seller?.name || sellerDetail?.name || 'Двиг.ру',
            rating: sellerRating != null ? String(sellerRating) : null,
            reviews_count: sellerReviewsCount,
            city: originCity ? { id: originCity.id, name: originCity.name } : undefined,
            cityStatus: isLocal ? 'local' : 'delivery'
          },
          brand: prod.brand ? { name: prod.brand.name } : undefined
        }
      })
    }
    if (isSearchMode && !isProductsLoading) {
      return []
    }
    return filterAndSortCatalogProducts(mockParts, {
      selectedCity,
      orderBy: urlParams.orderBy
    })
  }, [activeRawProducts, isSearchMode, isProductsLoading, sellersMap, selectedCity, urlParams.orderBy])

  const isInitialPageLoading = isSearchMode
    ? (isSearchLoading || !searchProductsData) && !isSearchError
    : isLoading && rawProducts.length === 0

  const isEmptySearch = Boolean(
    isSearchMode && !isInitialPageLoading && !isSearchError && searchProductsData && mappedParts.length === 0
  )

  const { data: recProductsData, isLoading: isRecLoading } = useGetCatalogProducts(
    { page_size: 6, has_photos: process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' ? undefined : true, in_stock: true },
    isEmptySearch
  )

  const recItems = useMemo(() => {
    if (recProductsData?.results && recProductsData.results.length > 0) {
      return filterAndSortCatalogProducts(recProductsData.results, {
        selectedCity,
        orderBy: urlParams.orderBy
      })
    }
    return []
  }, [recProductsData, selectedCity, urlParams.orderBy])

  const catalogTitle = useMemo(() => {
    if (isSearchMode) {
      const trimmed = searchQuery.trim()
      if (trimmed) {
        const isAllCaps = trimmed === trimmed.toUpperCase() && /[A-ZА-ЯЁ]/.test(trimmed)
        const text = isAllCaps ? trimmed.toLowerCase() : trimmed
        return text.charAt(0).toUpperCase() + text.slice(1)
      }
    }

    return h1 || currentPartName || category?.name || 'Автозапчасти'
  }, [isSearchMode, searchQuery, h1, currentPartName, category?.name])

  const displayCategoryPages = useMemo(() => {
    if (initialCategories && initialCategories.length > 0) {
      const pages: CategoryPageItem[][] = []
      const icons = [catt4.src, catt3.src, catt1.src, catt2.src]
      const pageSize = 4
      for (let i = 0; i < initialCategories.length; i += pageSize) {
        pages.push(
          initialCategories.slice(i, i + pageSize).map((cat, idx) => ({
            id: cat.id,
            name: cat.name,
            icon: icons[idx % icons.length],
            targetUrl: cat.targetUrl || `/catalog/${cat.slug}-${cat.id}c`
          }))
        )
      }
      return pages
    }
    return categoryPages
  }, [initialCategories])

  const handleCategoriesScroll = () => {
    if (!categoriesScrollRef.current) return
    const { scrollLeft, clientWidth } = categoriesScrollRef.current
    if (clientWidth > 0) {
      const pageIndex = Math.min(
        displayCategoryPages.length - 1,
        Math.max(0, Math.round(scrollLeft / clientWidth))
      )
      setActiveCatPage(pageIndex)
    }
  }

  const handleDotClick = (pageIndex: number) => {
    if (!categoriesScrollRef.current) return
    const clientWidth = categoriesScrollRef.current.clientWidth
    categoriesScrollRef.current.scrollTo({
      left: clientWidth * pageIndex,
      behavior: 'smooth'
    })
  }

  useEffect(() => {
    setHeaderType('catalog')
    return () => {
      setHeaderType('default')
    }
  }, [setHeaderType])

  const breadcrumbs = useMemo(() => {
    const items: Array<{ label: string; path?: string }> = [
      { label: 'Двиг', path: '/used' }
    ]

    if (parentCategory) {
      items.push({
        label: parentCategory.name,
        path: buildCatalogPath(urlParams, null, { categorySlug: parentCategory.slug, categoryId: parentCategory.id, partTypeId: null, engineId: null })
      })
    }

    if (category) {
      items.push({
        label: category.name,
        path: buildCatalogPath(urlParams, null, { categorySlug: category.slug, categoryId: category.id, partTypeId: null, engineId: null })
      })
    }

    return items
  }, [category, parentCategory, urlParams])

  const hasSelectedCar = Boolean(
    appliedFilters.brandId ||
    appliedFilters.brandSlug ||
    appliedFilters.brandName ||
    urlParams.brandSlug
  )

  const deepestSelectedStep = useMemo<FilterSheetType | null>(() => {
    if (!hasSelectedCar) return null
    if (appliedFilters.engineId || appliedFilters.engineName) return 'engine'
    if (appliedFilters.generationId || appliedFilters.generationName) return 'generation'
    if (appliedFilters.bodyId || appliedFilters.bodyName) return 'body'
    if (appliedFilters.modelId || appliedFilters.modelSlug || urlParams.modelSlug) return 'model'
    if (appliedFilters.brandId || appliedFilters.brandSlug || urlParams.brandSlug) return 'brand'
    return null
  }, [hasSelectedCar, appliedFilters, urlParams])

  const handleCarSelectClick = () => {
    useFilterStore.getState().initStagedFilters()

    const currentBrandSlug = appliedFilters.brandSlug || urlParams.brandSlug
    const currentBrandName =
      appliedFilters.brandName ||
      (currentBrandSlug ? currentBrandSlug.charAt(0).toUpperCase() + currentBrandSlug.slice(1) : undefined)
    const currentModelSlug = appliedFilters.modelSlug || urlParams.modelSlug
    const currentModelName =
      appliedFilters.modelName ||
      (currentModelSlug
        ? currentModelSlug.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
        : undefined)

    if (currentBrandSlug && !useFilterStore.getState().stagedFilters.brandSlug) {
      useFilterStore.getState().setStagedFilter('brandSlug', currentBrandSlug)
      useFilterStore.getState().setStagedFilter('brandName', currentBrandName)
    }
    if (currentModelSlug && !useFilterStore.getState().stagedFilters.modelSlug) {
      useFilterStore.getState().setStagedFilter('modelSlug', currentModelSlug)
      useFilterStore.getState().setStagedFilter('modelName', currentModelName)
    }

    const currentEngine = appliedFilters.engineId || appliedFilters.engineName
    const currentGen = appliedFilters.generationId || appliedFilters.generationName
    const currentBody = appliedFilters.bodyId || appliedFilters.bodyName
    const currentModel = appliedFilters.modelId || appliedFilters.modelSlug || urlParams.modelSlug
    const currentBrand = appliedFilters.brandId || appliedFilters.brandSlug || urlParams.brandSlug

    if (currentEngine) {
      if (appliedFilters.bodyId || appliedFilters.bodyName) {
        setCarSelectMode('body')
      } else {
        setCarSelectMode('generation')
      }
      setCarSheetType('engine')
    } else if (currentGen) {
      setCarSelectMode('generation')
      setCarSheetType('generation')
    } else if (currentBody) {
      setCarSelectMode('body')
      setCarSheetType('body')
    } else if (currentModel) {
      setCarSheetType('model')
    } else if (currentBrand) {
      setCarSheetType('brand')
    } else {
      setCarSheetType('brand')
  }
  }

  useEffect(() => {
    if (isCarSelectModalOpen) {
      handleCarSelectClick()
      closeCarSelectModal()
    }
  }, [isCarSelectModalOpen, closeCarSelectModal, handleCarSelectClick])

  const handleCarSelected = (car: {
    brandId?: number
    brandSlug?: string
    brandName?: string
    modelId?: number
    modelSlug?: string
    modelName?: string
    generationId?: number
    generationSlug?: string
    generationName?: string
    modificationId?: number
    modificationSlug?: string
    modificationName?: string
    bodyId?: number
    bodySlug?: string
    bodyName?: string
    engineId?: number
    engineSlug?: string
    engineName?: string
  }) => {
    useFilterStore.getState().setAppliedFilters({
      ...appliedFilters,
      brandId: car.brandId,
      brandName: car.brandName,
      brandSlug: car.brandSlug,
      modelId: car.modelId,
      modelName: car.modelName,
      modelSlug: car.modelSlug,
      generationId: car.generationId,
      generationSlug: car.generationSlug,
      generationName: car.generationName,
      modificationId: car.modificationId,
      modificationSlug: car.modificationSlug,
      modificationName: car.modificationName,
      bodyId: car.bodyId,
      bodySlug: car.bodySlug,
      bodyName: car.bodyName,
      engineId: car.engineId,
      engineSlug: car.engineSlug,
      engineName: car.engineName,
    })
    const newPath = buildCatalogPath(
      urlParams,
      new URLSearchParams(window.location.search),
      {
        brandId: car.brandId,
        brandSlug: car.brandSlug,
        modelId: car.modelId,
        modelSlug: car.modelSlug,
        generationId: car.generationId,
        generationSlug: car.generationSlug,
        modificationId: car.modificationId,
        modificationSlug: car.modificationSlug,
        bodyId: car.bodyId,
        bodySlug: car.bodySlug,
        engineId: car.engineId,
        engineSlug: car.engineSlug,
      }
    )
    router.push(newPath)
  }

  const handleClearCar = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    useFilterStore.getState().setAppliedFilters({
      ...appliedFilters,
      brandId: undefined,
      brandName: undefined,
      brandSlug: undefined,
      modelId: undefined,
      modelName: undefined,
      modelSlug: undefined,
      generationId: undefined,
      generationName: undefined,
      bodyId: undefined,
      bodySlug: undefined,
      bodyName: undefined,
      engineId: undefined,
      engineSlug: undefined,
      engineName: undefined,
    })
    useFilterStore.getState().setStagedFilter('brandId', undefined)
    useFilterStore.getState().setStagedFilter('brandName', undefined)
    useFilterStore.getState().setStagedFilter('brandSlug', undefined)
    useFilterStore.getState().setStagedFilter('modelId', undefined)
    useFilterStore.getState().setStagedFilter('modelName', undefined)
    useFilterStore.getState().setStagedFilter('modelSlug', undefined)
    useFilterStore.getState().setStagedFilter('generationId', undefined)
    useFilterStore.getState().setStagedFilter('generationName', undefined)
    useFilterStore.getState().setStagedFilter('bodyId', undefined)
    useFilterStore.getState().setStagedFilter('bodySlug', undefined)
    useFilterStore.getState().setStagedFilter('bodyName', undefined)
    useFilterStore.getState().setStagedFilter('engineId', undefined)
    useFilterStore.getState().setStagedFilter('engineName', undefined)

    const newPath = buildCatalogPath(
      urlParams,
      new URLSearchParams(window.location.search),
      {
        brandId: null,
        brandSlug: null,
        modelId: null,
        modelSlug: null,
        bodyId: null,
        bodySlug: null,
        engineId: null,
      }
    )
    router.push(newPath)
  }

  const selectedCarName = useMemo(() => {
    const parts = [
      appliedFilters.brandName || urlParams.brandSlug,
      appliedFilters.modelName || urlParams.modelSlug,
      appliedFilters.generationName || appliedFilters.bodyName
    ].filter(Boolean)
    return parts.length > 0 ? parts.join(' ') : undefined
  }, [appliedFilters, urlParams])

  const handleSortSelect = (value: string | null) => {
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set('order_by', value)
    } else {
      params.delete('order_by')
    }
    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const handleDeliverySelect = (value: string | null) => {
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set('delivery', value)
    } else {
      params.delete('delivery')
    }
    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const handlePriceApply = (min?: number, max?: number) => {
    const params = new URLSearchParams(window.location.search)
    params.delete('min-price')
    params.delete('max-price')
    if (min !== undefined) {
      params.set('price_min', String(min))
    } else {
      params.delete('price_min')
    }
    if (max !== undefined) {
      params.set('price_max', String(max))
    } else {
      params.delete('price_max')
    }
    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const handleConditionSelect = (value: string | null) => {
    const params = new URLSearchParams(window.location.search)
    params.delete('is_used')
    if (value) {
      params.set('condition', value)
    } else {
      params.delete('condition')
    }
    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const handleOriginSelect = (value: string | null) => {
    const params = new URLSearchParams(window.location.search)
    params.delete('is_original')
    if (value) {
      params.set('origin', value)
    } else {
      params.delete('origin')
    }
    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const facetAvailability = useMemo(
    () => getFacetFilterAvailability(facetsData, isFacetsLoading),
    [facetsData, isFacetsLoading]
  )

  const handleSideApply = (sideFr: string | null, sideRl: string | null) => {
    const params = new URLSearchParams(window.location.search)
    params.delete('side-fr')
    params.delete('side-rl')

    const sideAttrPrefixes = facetAvailability.sideAttrIds.map((id) => `${id}:`)
    const keptAttrs = params.getAll('attribute').filter((a) => !sideAttrPrefixes.some((p) => a.startsWith(p)))
    params.delete('attribute')
    keptAttrs.forEach((a) => params.append('attribute', a))

    if (sideFr === 'F') {
      params.set('side-fr', 'F')
      const m = facetAvailability.sideOptions.find((o) => o.label === 'Передняя')
      if (m) params.append('attribute', m.attrParam)
    } else if (sideFr === 'R') {
      params.set('side-fr', 'R')
      const m = facetAvailability.sideOptions.find((o) => o.label === 'Задняя')
      if (m) params.append('attribute', m.attrParam)
    }

    if (sideRl === 'L') {
      params.set('side-rl', 'L')
      const m = facetAvailability.sideOptions.find((o) => o.label === 'Левая')
      if (m) params.append('attribute', m.attrParam)
    } else if (sideRl === 'R') {
      params.set('side-rl', 'R')
      const m = facetAvailability.sideOptions.find((o) => o.label === 'Правая')
      if (m) params.append('attribute', m.attrParam)
    }

    router.push(`${window.location.pathname}?${params.toString()}`)
  }

  const effectiveSideFr = useMemo(() => {
    if (urlParams.sideFr) return urlParams.sideFr
    const attrs = urlParams.attributes || []
    const front = facetAvailability.sideOptions.find((o) => o.label === 'Передняя')
    const back = facetAvailability.sideOptions.find((o) => o.label === 'Задняя')
    if (front && attrs.includes(front.attrParam)) return 'F'
    if (back && attrs.includes(back.attrParam)) return 'R'
    return null
  }, [urlParams.sideFr, urlParams.attributes, facetAvailability.sideOptions])

  const effectiveSideRl = useMemo(() => {
    if (urlParams.sideRl) return urlParams.sideRl
    const attrs = urlParams.attributes || []
    const left = facetAvailability.sideOptions.find((o) => o.label === 'Левая')
    const right = facetAvailability.sideOptions.find((o) => o.label === 'Правая')
    if (left && attrs.includes(left.attrParam)) return 'L'
    if (right && attrs.includes(right.attrParam)) return 'R'
    return null
  }, [urlParams.sideRl, urlParams.attributes, facetAvailability.sideOptions])

  const sideLabel = useMemo(() => {
    const parts: string[] = []
    if (effectiveSideFr === 'F') parts.push('Передняя')
    else if (effectiveSideFr === 'R') parts.push('Задняя')

    if (effectiveSideRl === 'L') parts.push('Левая')
    else if (effectiveSideRl === 'R') parts.push('Правая')

    if (parts.length === 0) return 'Сторона установки'
    return parts.join(', ')
  }, [effectiveSideFr, effectiveSideRl])

  const isSideActive = Boolean(effectiveSideFr || effectiveSideRl)

  const currentDelivery = useMemo(() => {
    const d = searchParams?.get('delivery')
    if (d) return d
    if (urlParams.inStock) return 'today'
    return null
  }, [searchParams, urlParams.inStock])

  const currentCondition = useMemo(() => {
    const c = searchParams?.get('condition')
    if (c) return c
    if (urlParams.isUsed === true) return 'used'
    if (urlParams.isUsed === false) return 'new'
    return null
  }, [searchParams, urlParams.isUsed])

  const currentOrigin = useMemo(() => {
    const o = searchParams?.get('origin')
    if (o) return o
    if (urlParams.isOriginal === true) return 'original'
    if (urlParams.isOriginal === false) return 'analog'
    return null
  }, [searchParams, urlParams.isOriginal])

  const deliveryLabel = useMemo(() => {
    if (!currentDelivery) return 'Срок получения'
    if (currentDelivery === 'today') return 'Сегодня'
    if (currentDelivery === 'today_tomorrow' || currentDelivery === 'tomorrow') return 'Сегодня или завтра'
    if (currentDelivery === '10') return 'До 10 дней'
    if (currentDelivery === '5') return 'До 5 дней'
    return 'Срок получения'
  }, [currentDelivery])

  const conditionLabel = useMemo(() => {
    if (!currentCondition) return 'Состояние'
    if (currentCondition === 'new') return 'Новые'
    if (currentCondition === 'used') return 'С пробегом'
    return 'Состояние'
  }, [currentCondition])

  const originLabel = useMemo(() => {
    if (!currentOrigin) return 'Происхождение'
    if (currentOrigin === 'original') return 'Оригинал'
    if (currentOrigin === 'analog') return 'Аналог'
    return 'Происхождение'
  }, [currentOrigin])

  const priceLabel = useMemo(() => {
    if (urlParams.minPrice != null && urlParams.maxPrice != null) {
      return `${Number(urlParams.minPrice).toLocaleString('ru-RU')} - ${Number(urlParams.maxPrice).toLocaleString('ru-RU')} ₽`
    }
    if (urlParams.minPrice != null) {
      return `от ${Number(urlParams.minPrice).toLocaleString('ru-RU')} ₽`
    }
    if (urlParams.maxPrice != null) {
      return `до ${Number(urlParams.maxPrice).toLocaleString('ru-RU')} ₽`
    }
    return 'Цена'
  }, [urlParams.minPrice, urlParams.maxPrice])

  const manufacturers = useMemo(() => {
    const fromUrl = searchParams?.getAll('manufacturer') || []
    if (fromUrl.length > 0) return fromUrl
    return urlParams.selectedManufacturers || []
  }, [searchParams, urlParams.selectedManufacturers])

  const isManufacturerActive = manufacturers.length > 0

  const manufacturerLabel = useMemo(() => {
    if (manufacturers.length === 0) return 'Производитель'
    if (manufacturers.length === 1) return manufacturers[0]
    return `Производитель (${manufacturers.length})`
  }, [manufacturers])

  const isFilterActive = useMemo(() => {
    return Boolean(
      urlParams.partTypeId ||
      urlParams.brandId ||
      urlParams.modelId ||
      urlParams.generationId ||
      urlParams.modificationId ||
      urlParams.bodyId ||
      urlParams.engineId ||
      (urlParams.minPrice != null || urlParams.maxPrice != null) ||
      currentCondition ||
      currentOrigin ||
      currentDelivery ||
      urlParams.hasPhotos ||
      isManufacturerActive ||
      isSideActive
    )
  }, [
    urlParams.partTypeId,
    urlParams.brandId,
    urlParams.modelId,
    urlParams.generationId,
    urlParams.modificationId,
    urlParams.bodyId,
    urlParams.engineId,
    urlParams.minPrice,
    urlParams.maxPrice,
    currentCondition,
    currentOrigin,
    currentDelivery,
    urlParams.hasPhotos,
    isManufacturerActive,
    isSideActive
  ])

  const availableConditions = facetAvailability.hasFacetsLoaded
    ? facetAvailability.conditionValues
    : undefined

  const filtersProps = {
    onFiltersClick: openMobileFilters,
    onSortClick: () => setIsSortModalOpen(true),
    onPriceClick: () => setIsPriceModalOpen(true),
    onSideClick: () => setIsSideModalOpen(true),
    onConditionClick: () => setIsConditionModalOpen(true),
    onOriginClick: () => setIsOriginModalOpen(true),
    onManufacturerClick: () => setCarSheetType('manufacturer'),
    onCheapClick: () => handleSortSelect(urlParams.orderBy === 'price' ? null : 'price'),
    onDeliveryClick: () => setIsDeliveryModalOpen(true),
    showSortButton: !facetAvailability.isEmpty,
    showFiltersButton: !facetAvailability.isEmpty,
    showCatalogChips: !facetAvailability.isEmpty,
    showPriceChip: facetAvailability.hasFacetsLoaded ? facetAvailability.hasPrice : true,
    showSideChip: facetAvailability.hasFacetsLoaded ? facetAvailability.hasSide : false,
    showConditionChip: facetAvailability.hasFacetsLoaded ? facetAvailability.hasCondition : false,
    showOriginChip: !facetAvailability.isEmpty,
    isSortActive: Boolean(urlParams.orderBy && urlParams.orderBy !== 'new'),
    isFilterActive,
    isPriceActive: Boolean(urlParams.minPrice != null || urlParams.maxPrice != null),
    isSideActive,
    isConditionActive: Boolean(currentCondition),
    isOriginActive: Boolean(currentOrigin),
    isManufacturerActive,
    isDeliveryActive: Boolean(currentDelivery || urlParams.inStock),
    isCheapActive: urlParams.orderBy === 'price' || urlParams.orderBy === 'price_asc',
    priceLabel,
    sideLabel,
    conditionLabel,
    originLabel,
    deliveryLabel,
    manufacturerLabel,
    hasPhotosActive: Boolean(urlParams.hasPhotos),
    onHasPhotosClick: () => {
      const params = new URLSearchParams(window.location.search)
      if (urlParams.hasPhotos) {
        params.delete('has_photos')
      } else {
        params.set('has_photos', 'true')
      }
      router.push(`${window.location.pathname}?${params.toString()}`)
    }
  }

  return (
    <div className={`${styles.catalog} ${isEmptySearch ? styles.catalogEmptySearch : ''}`}>
      <CatalogJsonLd seo={seo} parts={isInitialPageLoading || isProductsLoading ? [] : mappedParts} />
      {isSearchMode && searchProductsData?.pages.some((page) => page.cityUnavailable) && (
        <div role="status">
          <p>Сохранённый город недоступен. Показываем товары без учёта города.</p>
          <button type="button" onClick={() => openLocationModal()}>Выбрать город</button>
        </div>
      )}
      {isSearchMode && isSearchError && (
        <div role="alert">
          <p>Не удалось загрузить результаты поиска.</p>
          <button type="button" onClick={() => void refetchSearch()}>Повторить поиск</button>
        </div>
      )}
      {isInitialPageLoading ? (
        <MobileCatalogPageSkeleton />
      ) : isEmptySearch ? (
        <>
          <div className={styles.emptySearchTopCard}>
            <h2 className={styles.emptyTitle}>Ничего не нашлось</h2>
            <p className={styles.emptySubtitle}>
              Возможно, запрос слишком сложный или<br />такого товара у нас нет
            </p>
          </div>

          <section className={styles.recommendedSection}>
            <h2 className={styles.recommendedTitle}>Может быть интересно</h2>
            <div className={styles.recommendedGrid}>
              {isRecLoading || !recProductsData ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <MainCardMSkeleton key={`rec-skel-${idx}`} />
                ))
              ) : (
                recItems.slice(0, 6).map((item) => (
                  <MainCardM key={`rec-${item.id}`} product={item} type="part" />
                ))
              )}
            </div>
          </section>
        </>
      ) : (
        <>
          <div className={styles.topSection}>
            <div className={styles.titleSection}>
              <MobileCatalogTitle
                title={catalogTitle}
                locationText=""
              />
              {!isSearchMode && (
                <>

                  <div className={styles.categoriesCarouselWrapper}>
                    <div 
                      className={styles.categoriesScroll} 
                      ref={categoriesScrollRef}
                      onScroll={handleCategoriesScroll}
                    >
                      {displayCategoryPages.map((page, pageIdx) => (
                        <div key={pageIdx} className={styles.categoryPage}>
                          {page.map((item) => (
                            <div
                              key={item.id}
                              className={styles.categoryCircleItem}
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                if (item.targetUrl) {
                                  router.push(item.targetUrl)
                                }
                              }}
                            >
                              <div className={styles.categoryCircle}>
                                <img 
                                  src={item.icon} 
                                  alt={item.name} 
                                  className={styles.categoryImg} 
                                />
                              </div>
                              <span className={styles.categoryCircleLabel}>{item.name}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className={styles.categoriesDots}>
                      {displayCategoryPages.map((_, idx) => (
                        <span
                          key={idx}
                          onClick={() => handleDotClick(idx)}
                          className={`${styles.catDot} ${activeCatPage === idx ? styles.catDotActive : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <MobileCatalogFilters {...filtersProps} />
              </div>
            </div>
          </div>

          <div className={styles.productList}>
            {isProductsLoading ? (
              Array.from({ length: 10 }).map((_, index) => (
                <MobileCatalogCardSkeleton key={`skeleton-${index}`} />
              ))
            ) : (
              mappedParts.map((part) => (
                <MobileCatalogCard
                  key={part.id}
                  href={'/product/' + part.slug + '-' + part.id}
                  part={part}
                  layout={part.layout}
                  offers={part.offers}
                  oldPrice={part.oldPrice}
                  discountVariant={part.discountVariant || (part.id % 2 === 1 ? 'red' : 'green')}
                  specs={part.specs}
                  onClick={() => router.push(`/product/${part.slug}-${part.id}`)}
                />
              ))
            )}
          </div>

          <div ref={isSearchMode ? setSearchObserverRef : observerTarget} style={{ height: 20, width: '100%' }} />

          {hasProductsNextPage && (
            <div className={styles.showButtonWrapper}>
              <button
                type="button"
                className={styles.showButton}
                onClick={(e) => {
                  e.preventDefault()
                  if (!isFetchingProductsNextPage) {
                    fetchProductsNextPage()
                  }
                }}
              >
                <span>Показать ещё 24</span>
                <span className={`${styles.dotsWrapper} ${isFetchingProductsNextPage ? styles.dotsAnimated : ''}`}>
                  <svg width="25" height="8" viewBox="0 0 25 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle className={styles.dot1} cx="2.5" cy="4" r="2.5" fill="white" />
                    <circle className={styles.dot2} cx="12.5" cy="4" r="2.5" fill="white" />
                    <circle className={styles.dot3} cx="22.5" cy="4" r="2.5" fill="white" />
                  </svg>
                </span>
              </button>
            </div>
          )}
        </>
      )}

      {seoText && (
        <div
          className={styles.seoText}
          dangerouslySetInnerHTML={{ __html: seoText }}
        />
      )}

      <SortModal
        isOpen={isSortModalOpen}
        onClose={() => setIsSortModalOpen(false)}
        onSelect={handleSortSelect}
        currentValue={urlParams.orderBy || null}
      />

      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        onSelect={handleDeliverySelect}
        currentValue={currentDelivery}
      />

      <PriceModal
        isOpen={isPriceModalOpen}
        onClose={() => setIsPriceModalOpen(false)}
        onApply={handlePriceApply}
        currentMinPrice={urlParams.minPrice}
        currentMaxPrice={urlParams.maxPrice}
      />

      <ConditionModal
        isOpen={isConditionModalOpen}
        onClose={() => setIsConditionModalOpen(false)}
        onSelect={handleConditionSelect}
        currentValue={currentCondition}
        availableConditions={availableConditions}
      />

      <SideModal
        isOpen={isSideModalOpen}
        onClose={() => setIsSideModalOpen(false)}
        onApply={handleSideApply}
        currentSideFr={effectiveSideFr}
        currentSideRl={effectiveSideRl}
        availableSides={facetAvailability.hasFacetsLoaded ? facetAvailability.sideOptions.map((o) => o.label) : undefined}
      />

      <OriginModal
        isOpen={isOriginModalOpen}
        onClose={() => setIsOriginModalOpen(false)}
        onSelect={handleOriginSelect}
        currentValue={currentOrigin}
      />

      <MobileFilterSheet
        type={carSheetType}
        carSelectMode={carSelectMode}
        onToggleCarSelectMode={() => setCarSelectMode((prev) => (prev === 'generation' ? 'body' : 'generation'))}
        onClose={() => setCarSheetType(null)}
        onNavigateTo={(next) => setCarSheetType(next)}
        onCarSelected={handleCarSelected}
        isEditMode={hasSelectedCar}
        deepestSelectedStep={deepestSelectedStep}
        onResetCarFilters={handleClearCar}
        selectedManufacturers={manufacturers}
        facetBrands={facetsData?.brands}
        facetPartTypes={facetsData?.part_types}
        onApplyManufacturers={(selected) => {
          const params = new URLSearchParams(window.location.search)
          params.delete('manufacturer')
          selected.forEach((x) => params.append('manufacturer', x))
          router.push(`${window.location.pathname}?${params.toString()}`)
        }}
        onSelectManufacturer={(mfg) => {
          const params = new URLSearchParams(window.location.search)
          const current = params.getAll('manufacturer')
          params.delete('manufacturer')
          let updated: string[] = []
          if (current.includes(mfg)) {
            updated = current.filter((x) => x !== mfg)
          } else {
            updated = [...current, mfg]
          }
          updated.forEach((x) => params.append('manufacturer', x))
          router.push(`${window.location.pathname}?${params.toString()}`)
        }}
      />
    </div>
  )
}

export default MobileCatalog
