'use client'

import React, { useRef, useEffect, useState, useMemo } from 'react'
import Image from 'next/image'
import styles from './HeaderSearch.module.css'
import HeaderSearchIcon from '../IconsV2/Desktop/HeaderSearchIcon'
import HeaderFilterHorizontalIcon from '../IconsV2/Desktop/HeaderFilterHorizontalIcon'
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon'
import { useAppStore, SearchHistoryItem } from '@/store/appStore'
import { useViewedProductsStore } from '@/store/viewedProductsStore'
import { useDebounce } from '@/hooks/useDebounce'
import {
  useCatalogSuggest,
  useGetCatalogFacets,
  useGetCatalogProducts,
  GetCatalogFacetsParams,
  GetCatalogProductsParams,
  CatalogSuggestBrand,
  CatalogSuggestProduct,
  CatalogSuggestPartType,
  CatalogSuggestItem,
  getFacetFilterAvailability,
} from '@/app/api/catalog/products'
import { useFilterStore } from '@/store/filterStore'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { buildCatalogPath } from '@/utils/navigation'
import { CatalogUrlParams, useUrlParams } from '@/hooks/useUrlParams'
import TypingDots from '@/ui/TypingDots'

import ToyotaIcon from '@/ui/IconsV2/Desktop/CarBrands/Toyota'
import NissanIcon from '@/ui/IconsV2/Desktop/CarBrands/Nissan'
import BmwIcon from '@/ui/IconsV2/Desktop/CarBrands/Bmw'
import MercedesBenzIcon from '@/ui/IconsV2/Desktop/CarBrands/MercedesBenz'
import AudiIcon from '@/ui/IconsV2/Desktop/CarBrands/Audi'
import HyundaiIcon from '@/ui/IconsV2/Desktop/CarBrands/Hyundai'
import KiaIcon from '@/ui/IconsV2/Desktop/CarBrands/Kia'
import HondaIcon from '@/ui/IconsV2/Desktop/CarBrands/Honda'
import FordIcon from '@/ui/IconsV2/Desktop/CarBrands/Ford'
import VolkswagenIcon from '@/ui/IconsV2/Desktop/CarBrands/Volkswagen'
import LexusIcon from '@/ui/IconsV2/Desktop/CarBrands/Lexus'
import MazdaIcon from '@/ui/IconsV2/Desktop/CarBrands/Mazda'
import MitsubishiIcon from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi'
import SubaruIcon from '@/ui/IconsV2/Desktop/CarBrands/Subaru'

const BRAND_ICONS_MAP: Record<string, React.FC> = {
  toyota: ToyotaIcon,
  nissan: NissanIcon,
  bmw: BmwIcon,
  'mercedes-benz': MercedesBenzIcon,
  mercedes: MercedesBenzIcon,
  audi: AudiIcon,
  hyundai: HyundaiIcon,
  kia: KiaIcon,
  honda: HondaIcon,
  ford: FordIcon,
  volkswagen: VolkswagenIcon,
  vw: VolkswagenIcon,
  lexus: LexusIcon,
  mazda: MazdaIcon,
  mitsubishi: MitsubishiIcon,
  subaru: SubaruIcon,
}

interface HeaderSearchProps {
  onFilterClick?: () => void
}

export interface SearchSuggestionItem {
  id: string | number
  rawId?: number
  name: string
  type: 'category' | 'part_type' | 'product' | 'suggestion' | 'history'
  slug?: string
  sku?: string
  brandName?: string
  categoryId?: number | string
  categorySlug?: string
}

export const formatProductName = (p: {
  name?: string
  sku?: string
  oem?: string
  article?: string
  brand_name?: string
  brand?: { name?: string } | string
}) => {
  const parts: string[] = []
  const lowerName = (p.name || '').toLowerCase()
  const brandName = typeof p.brand === 'string' ? p.brand : (p.brand_name || p.brand?.name || '')
  const article = p.sku || p.oem || p.article || ''

  if (brandName && !lowerName.includes(brandName.toLowerCase())) {
    parts.push(brandName)
  }
  if (article && !lowerName.includes(article.toLowerCase())) {
    parts.push(article)
  }
  if (p.name) {
    parts.push(p.name)
  }
  return parts.join(' ')
}

const POPULAR_SEARCH_QUERIES = [
  'бампер',
  'TOYOTA купить',
  'амортизатор тойота корона',
  'сайлентблок задней балки nissan almera 15',
  'Тормозная система',
  'бампер',
  'амортизатор тойота корона',
  'сайлентблок задней балки nissan almera 15',
  'TOYOTA купить',
  'Тормозная система',
]

const DEFAULT_POPULAR_BRANDS = [
  {
    name: 'Stellox',
    logo: '/images/search/stellox.png',
  },
  {
    name: 'Mann-Filter',
    logo: '/images/search/mann-filter.png',
  },
]

const DELIVERY_OPTIONS = ['Сегодня', 'Завтра', 'До 5 дней', 'До 10 дней']

const CONDITION_OPTIONS = [
  { id: 'all', label: 'Любое' },
  { id: 'new', label: 'Новые' },
  { id: 'used', label: 'С пробегом' },
]

const ORIGIN_OPTIONS = [
  { id: 'all', label: 'Все' },
  { id: 'original', label: 'Оригинал' },
  { id: 'analog', label: 'Аналог' },
]

const EXTRA_OPTIONS = ['Топ магазины', 'Рейтинг от 4.5', 'Есть возврат', 'С фото']

const HeaderSearch = ({ onFilterClick }: HeaderSearchProps) => {
  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen)
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const closeSearchModal = useAppStore((state) => state.closeSearchModal)
  const searchQuery = useAppStore((state) => state.searchQuery)
  const setSearchQuery = useAppStore((state) => state.setSearchQuery)
  const searchHistory = useAppStore((state) => state.searchHistory)
  const loadHistory = useAppStore((state) => state.loadHistory)
  const addToHistory = useAppStore((state) => state.addToHistory)
  const removeFromHistory = useAppStore((state) => state.removeFromHistory)
  const setIsSearchLoading = useAppStore((state) => state.setIsSearchLoading)
  const setHasSearchResults = useAppStore((state) => state.setHasSearchResults)

  const viewedProducts = useViewedProductsStore((state) => state.items)

  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const urlParams = useUrlParams()
  const inputRef = useRef<HTMLInputElement>(null)
  const chipsScrollRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)
  const hasMovedRef = useRef(false)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  const [searchMode, setSearchMode] = useState<'search' | 'filters'>('search')
  const isFiltersMode = searchMode === 'filters'

  const { stagedFilters, setStagedFilter, initStagedFilters, commitStagedFilters, setFilter } = useFilterStore()
  const [selectedDelivery, setSelectedDelivery] = useState<string | null>(null)
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [selectedManufacturers, setSelectedManufacturers] = useState<string[]>([])
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [selectedCondition, setSelectedCondition] = useState<string>('all')
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all')
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])

  useEffect(() => {
    if (isSearchModalOpen && isFiltersMode) {
      initStagedFilters()
      if (searchParams) {
        const isUsedParam = searchParams.get('is_used')
        const conditionParam = searchParams.get('condition')
        if (isUsedParam === 'false' || conditionParam === 'new') setSelectedCondition('new')
        else if (isUsedParam === 'true' || conditionParam === 'used') setSelectedCondition('used')
        else setSelectedCondition('all')

        const isOrigParam = searchParams.get('is_original')
        const originParam = searchParams.get('origin')
        if (isOrigParam === 'true' || originParam === 'original') setSelectedOrigin('original')
        else if (isOrigParam === 'false' || originParam === 'analog') setSelectedOrigin('analog')
        else setSelectedOrigin('all')

        const hasPhotosUrl = searchParams.get('has_photos')
        const photosParam = hasPhotosUrl === 'true'
        const topShopsParam = searchParams.get('top_shops') === 'true'
        const ratingParam = searchParams.get('rating_min') === '4.5'
        const returnParam = searchParams.get('has_return') === 'true'
        const extras: string[] = []
        if (photosParam) extras.push('С фото')
        if (topShopsParam) extras.push('Топ магазины')
        if (ratingParam) extras.push('Рейтинг от 4.5')
        if (returnParam) extras.push('Есть возврат')
        setSelectedExtras(extras)

        const inStockParam = searchParams.get('in_stock') === 'true'
        const deliveryParam = searchParams.get('delivery')
        if (inStockParam || deliveryParam === 'today') setSelectedDelivery('Сегодня')
        else if (deliveryParam === 'tomorrow' || deliveryParam === 'today_tomorrow') setSelectedDelivery('Завтра')
        else if (deliveryParam === '5') setSelectedDelivery('До 5 дней')
        else if (deliveryParam === '10') setSelectedDelivery('До 10 дней')
        else setSelectedDelivery(null)

        const minPriceParam = searchParams.get('price_min') || searchParams.get('min-price')
        if (minPriceParam) setMinPrice(Number(minPriceParam).toLocaleString('ru-RU'))

        const maxPriceParam = searchParams.get('price_max') || searchParams.get('max-price')
        if (maxPriceParam) setMaxPrice(Number(maxPriceParam).toLocaleString('ru-RU'))

        const mfgParams = searchParams.getAll('manufacturer')
        if (mfgParams.length > 0) setSelectedManufacturers(mfgParams)
      }
    }
  }, [isSearchModalOpen, isFiltersMode, searchParams, initStagedFilters])

  const debouncedSearchValue = useDebounce(searchQuery, 250)
  const isQueryActive = debouncedSearchValue.trim().length >= 1

  const { data: suggestData, isLoading, isFetching } = useCatalogSuggest(
    { query: debouncedSearchValue.trim() },
    isQueryActive && isSearchModalOpen
  )

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const loading = isLoading || isFetching
      setIsSearchLoading(loading)
      if (!loading && suggestData) {
        const hasAny =
          (suggestData.products && suggestData.products.length > 0) ||
          (suggestData.part_types && suggestData.part_types.length > 0) ||
          (suggestData.brands && suggestData.brands.length > 0) ||
          (suggestData.suggestions && suggestData.suggestions.length > 0)
        setHasSearchResults(Boolean(hasAny))
      }
    } else {
      setHasSearchResults(true)
      setIsSearchLoading(false)
    }
  }, [suggestData, searchQuery, isLoading, isFetching, setHasSearchResults, setIsSearchLoading])

  useEffect(() => {
    if (isSearchModalOpen) {
      loadHistory()
      if (inputRef.current) {
        inputRef.current.focus()
      }
    } else {
      setSelectedTag(null)
      setSearchMode('search')
    }
  }, [isSearchModalOpen, loadHistory])

  useEffect(() => {
    const handleKeyDownGlobal = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchModalOpen) {
        closeSearchModal()
        setSearchMode('search')
      }
    }
    window.addEventListener('keydown', handleKeyDownGlobal)
    return () => window.removeEventListener('keydown', handleKeyDownGlobal)
  }, [isSearchModalOpen, closeSearchModal])

  const handleInputClick = (e: React.MouseEvent) => {
    if (!isSearchModalOpen) {
      e.stopPropagation()
      openSearchModal()
      setSearchMode('search')
    }
  }

  const handleFilterTriggerClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isSearchModalOpen) {
      openSearchModal()
      setSearchMode('filters')
      initStagedFilters()
      if (inputRef.current) inputRef.current.focus()
    } else {
      setSearchMode((prev) => {
        const next = prev === 'filters' ? 'search' : 'filters'
        if (next === 'filters') initStagedFilters()
        if (inputRef.current) inputRef.current.focus()
        return next
      })
    }
  }

  const handleSwitchToSearch = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSearchMode('search')
    if (inputRef.current) inputRef.current.focus()
  }

  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    const numeric = value.replace(/\D/g, '')
    const formatted = numeric ? Number(numeric).toLocaleString('ru-RU') : ''
    if (type === 'min') {
      setMinPrice(formatted)
      setStagedFilter('minPrice', numeric ? Number(numeric) : undefined)
    } else {
      setMaxPrice(formatted)
      setStagedFilter('maxPrice', numeric ? Number(numeric) : undefined)
    }
  }

  const handleToggleBrand = (brandName: string) => {
    setSelectedManufacturers((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    )
  }

  const handleToggleExtra = (extra: string) => {
    setSelectedExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]
    )
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setSelectedTag(null)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSearchQuery('')
    setSelectedTag(null)
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  const saveToHistory = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    addToHistory({ id: Date.now(), name: trimmed })
    try {
      const stored = localStorage.getItem('mobileSearchHistory')
      const current: string[] = stored ? JSON.parse(stored) : []
      const updated = [trimmed, ...current.filter((s) => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 10)
      localStorage.setItem('mobileSearchHistory', JSON.stringify(updated))
    } catch { }
  }

  const handleSelectQuery = (text: string) => {
    const trimmed = text.trim()
    saveToHistory(trimmed)
    setFilter('query', trimmed)

    const matchedPartType = suggestData?.part_types?.find(
      (pt) => pt.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (matchedPartType) {
      setFilter('partTypeId', matchedPartType.id)
      setFilter('partTypeName', matchedPartType.name)
      setFilter('partTypeSlug', matchedPartType.slug)
      const cId = matchedPartType.category?.id ? Number(matchedPartType.category.id) : undefined
      if (cId) setFilter('categoryId', cId)
      if (matchedPartType.category?.slug) setFilter('categorySlug', matchedPartType.category.slug)
      router.push(
        buildCatalogPath(urlParams, null, {
          categoryId: cId,
          categorySlug: matchedPartType.category?.slug,
          partTypeId: matchedPartType.id,
        })
      )
      closeSearchModal()
      return
    }

    const matchedMark = suggestData?.brands?.find(
      (b) => b.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (matchedMark) {
      setFilter('markId', matchedMark.id)
      setFilter('markSlug', matchedMark.slug)
      setFilter('markName', matchedMark.name)
      router.push(
        buildCatalogPath(urlParams, null, {
          markId: matchedMark.id,
          markSlug: matchedMark.slug,
        })
      )
      closeSearchModal()
      return
    }

    setFilter('partTypeName', trimmed)
    router.push(`/catalog?query=${encodeURIComponent(trimmed)}`)
    closeSearchModal()
  }

  const handleSelectBrand = (brandName: string) => {
    saveToHistory(brandName)
    const matchedMark = suggestData?.brands?.find(
      (b) => b.name.toLowerCase() === brandName.toLowerCase()
    )
    if (matchedMark) {
      setFilter('markId', matchedMark.id)
      setFilter('markSlug', matchedMark.slug)
      setFilter('markName', matchedMark.name)
      router.push(
        buildCatalogPath(urlParams, null, {
          markId: matchedMark.id,
          markSlug: matchedMark.slug,
        })
      )
    } else {
      setFilter('brandName', brandName)
      router.push(`/catalog?brand=${encodeURIComponent(brandName)}`)
    }
    closeSearchModal()
  }

  const handleSelectSuggestion = (item: SearchSuggestionItem) => {
    saveToHistory(item.name)
    if (item.type === 'category' && item.slug) {
      setFilter('categoryId', item.rawId ? Number(item.rawId) : undefined)
      setFilter('categorySlug', item.slug)
      router.push(
        buildCatalogPath(urlParams, null, {
          categoryId: item.rawId ? Number(item.rawId) : undefined,
          categorySlug: item.slug,
        })
      )
    } else if (item.type === 'part_type') {
      const pId = item.rawId ? Number(item.rawId) : undefined
      setFilter('partTypeId', pId)
      setFilter('partTypeName', item.name)
      setFilter('partTypeSlug', item.slug)
      const cId = item.categoryId ? Number(item.categoryId) : undefined
      if (cId) setFilter('categoryId', cId)
      if (item.categorySlug) setFilter('categorySlug', item.categorySlug)
      router.push(
        buildCatalogPath(urlParams, null, {
          categoryId: cId,
          categorySlug: item.categorySlug,
          partTypeId: pId,
        })
      )
    } else if (item.type === 'product') {
      const targetSlug = item.slug ? `${item.slug}-${item.rawId || item.id}` : String(item.rawId || item.id)
      router.push(`/product/${targetSlug}`)
    } else {
      handleSelectQuery(item.name)
    }
    closeSearchModal()
  }

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag)
    setSearchQuery(tag)
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  const handleSearch = () => {
    const trimmed = searchQuery.trim()
    if (trimmed.length > 0) {
      if (finalSuggestions.length > 0) {
        handleSelectSuggestion(finalSuggestions[0])
      } else {
        handleSelectQuery(trimmed)
      }
    }
  }

  const handleApplyFilters = () => {
    commitStagedFilters()

    const categoryId = stagedFilters.categoryId
    const categorySlug = stagedFilters.categorySlug

    const path = buildCatalogPath(
      stagedFilters as unknown as CatalogUrlParams,
      null,
      {
        categoryId,
        categorySlug,
        partTypeId: stagedFilters.partTypeId,
        generationId: stagedFilters.generationId,
        generationSlug: stagedFilters.generationSlug,
        modificationId: stagedFilters.modificationId,
        modificationSlug: stagedFilters.modificationSlug,
        engineId: stagedFilters.engineId,
        engineSlug: stagedFilters.engineSlug,
        brandId: stagedFilters.brandId,
        brandSlug: stagedFilters.brandSlug,
        modelId: stagedFilters.modelId,
        modelSlug: stagedFilters.modelSlug,
        bodyId: stagedFilters.bodyId,
        bodySlug: stagedFilters.bodySlug,
      }
    )

    const finalUrl = new URL(path, window.location.origin)
    const trimmed = searchQuery.trim()
    if (trimmed) {
      finalUrl.searchParams.set('search', trimmed)
      saveToHistory(trimmed)
    }

    if (stagedFilters.partTypeId) {
      finalUrl.searchParams.set('part_type_id', String(stagedFilters.partTypeId))
    }

    if (stagedFilters.orderBy) {
      finalUrl.searchParams.set('sort', stagedFilters.orderBy)
    }

    finalUrl.searchParams.delete('is_used')
    finalUrl.searchParams.delete('is_original')
    finalUrl.searchParams.delete('min-price')
    finalUrl.searchParams.delete('max-price')

    if (minPrice) {
      const num = minPrice.replace(/\s+/g, '')
      if (num) finalUrl.searchParams.set('price_min', num)
    }

    if (maxPrice) {
      const num = maxPrice.replace(/\s+/g, '')
      if (num) finalUrl.searchParams.set('price_max', num)
    }

    if (selectedCondition === 'new') {
      finalUrl.searchParams.set('condition', 'new')
    } else if (selectedCondition === 'used') {
      finalUrl.searchParams.set('condition', 'used')
    } else {
      finalUrl.searchParams.delete('condition')
    }

    if (selectedOrigin === 'original') {
      finalUrl.searchParams.set('origin', 'original')
    } else if (selectedOrigin === 'analog') {
      finalUrl.searchParams.set('origin', 'analog')
    } else {
      finalUrl.searchParams.delete('origin')
    }

    if (selectedDelivery === 'Сегодня') {
      finalUrl.searchParams.set('in_stock', 'true')
    } else if (selectedDelivery === 'Завтра') {
      finalUrl.searchParams.set('delivery', 'tomorrow')
    } else if (selectedDelivery === 'До 5 дней') {
      finalUrl.searchParams.set('delivery', '5')
    } else if (selectedDelivery === 'До 10 дней') {
      finalUrl.searchParams.set('delivery', '10')
    }

    if (selectedExtras.includes('С фото')) {
      finalUrl.searchParams.set('has_photos', 'true')
    }
    if (selectedExtras.includes('Топ магазины')) {
      finalUrl.searchParams.set('top_shops', 'true')
    }
    if (selectedExtras.includes('Рейтинг от 4.5')) {
      finalUrl.searchParams.set('rating_min', '4.5')
    }
    if (selectedExtras.includes('Есть возврат')) {
      finalUrl.searchParams.set('has_return', 'true')
    }

    selectedManufacturers.forEach((m) => finalUrl.searchParams.append('manufacturer', m))

    router.push(finalUrl.pathname + finalUrl.search)
    closeSearchModal()
    setSearchMode('search')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (isFiltersMode) {
        handleApplyFilters()
      } else {
        handleSearch()
      }
    }
  }

  const catalogFacetsParams: GetCatalogFacetsParams = useMemo(() => {
    let is_used: boolean | undefined = undefined
    if (selectedCondition === 'new') is_used = false
    else if (selectedCondition === 'used') is_used = true

    let is_original: boolean | undefined = undefined
    if (selectedOrigin === 'original') is_original = true
    else if (selectedOrigin === 'analog') is_original = false

    const has_photos = selectedExtras.includes('С фото') ? true : undefined
    const in_stock =
      selectedDelivery === 'Сегодня'
        ? true
        : selectedDelivery
          ? undefined
          : true

    const pMin = minPrice ? Number(minPrice.replace(/\s+/g, '')) : undefined
    const pMax = maxPrice ? Number(maxPrice.replace(/\s+/g, '')) : undefined

    return {
      category_id: stagedFilters.categoryId,
      part_type_id: stagedFilters.partTypeId,
      mark_id: stagedFilters.markId,
      model_id: stagedFilters.modelId,
      brand_id: stagedFilters.brandId,
      generation_id: stagedFilters.generationId,
      body_id: stagedFilters.bodyId,
      engine_id: stagedFilters.engineId,
      query: debouncedSearchValue.trim() || undefined,
      price_min: pMin,
      price_max: pMax,
      is_used,
      is_original,
      has_photos,
      in_stock,
      quantity: 1,
    }
  }, [
    debouncedSearchValue,
    minPrice,
    maxPrice,
    selectedCondition,
    selectedOrigin,
    selectedExtras,
    selectedDelivery,
    stagedFilters,
  ])

  const { data: facetsData, isLoading: isFacetsLoading } = useGetCatalogFacets(
    catalogFacetsParams,
    isSearchModalOpen && isFiltersMode
  )

  const facetAvailability = useMemo(
    () => getFacetFilterAvailability(facetsData, isFacetsLoading),
    [facetsData, isFacetsLoading]
  )

  const availableConditionOptions = useMemo(() => {
    if (!facetAvailability.hasFacetsLoaded) return CONDITION_OPTIONS
    if (!facetAvailability.hasCondition) return []
    return CONDITION_OPTIONS.filter(
      (opt) => opt.id === 'all' || facetAvailability.conditionValues.includes(opt.id as 'new' | 'used')
    )
  }, [facetAvailability])

  const displayedBrands = useMemo(() => {
    const facetNames = (facetsData?.brands || [])
      .map((b) => b.name)
      .filter((n) => n && n !== 'служебное' && n !== 'service')
    const combined = Array.from(new Set([...selectedManufacturers, ...facetNames]))
    return showAllBrands ? combined.slice(0, 30) : combined.slice(0, 10)
  }, [showAllBrands, facetsData?.brands, selectedManufacturers])

  const facetsParams: GetCatalogProductsParams = useMemo(() => {
    let is_used: boolean | undefined = undefined
    if (selectedCondition === 'new') is_used = false
    else if (selectedCondition === 'used') is_used = true

    let is_original: boolean | undefined = undefined
    if (selectedOrigin === 'original') is_original = true
    else if (selectedOrigin === 'analog') is_original = false

    const has_photos = selectedExtras.includes('С фото') ? true : undefined
    const in_stock =
      selectedDelivery === 'Сегодня'
        ? true
        : selectedDelivery
          ? undefined
          : true

    const pMin = minPrice ? Number(minPrice.replace(/\s+/g, '')) : undefined
    const pMax = maxPrice ? Number(maxPrice.replace(/\s+/g, '')) : undefined

    return {
      category_id: stagedFilters.categoryId,
      part_type_id: stagedFilters.partTypeId,
      mark_id: stagedFilters.markId,
      model_id: stagedFilters.modelId,
      brand_id: stagedFilters.brandId,
      generation_id: stagedFilters.generationId,
      body_id: stagedFilters.bodyId,
      engine_id: stagedFilters.engineId,
      search: debouncedSearchValue.trim() || undefined,
      price_min: pMin,
      price_max: pMax,
      is_used,
      is_original,
      has_photos,
      in_stock,
      quantity: 1,
      page_size: 1,
    }
  }, [
    debouncedSearchValue,
    minPrice,
    maxPrice,
    selectedCondition,
    selectedOrigin,
    selectedExtras,
    selectedDelivery,
    stagedFilters,
  ])

  const { data: productsCountData, isLoading: isCountLoading } = useGetCatalogProducts(
    { ...facetsParams, include_count: true },
    isSearchModalOpen && isFiltersMode
  )

  const currentTotal = productsCountData?.count
  const lastKnownCountRef = useRef<number | null>(null)
  if (currentTotal != null) {
    lastKnownCountRef.current = currentTotal
  }
  const offersCount = currentTotal != null ? currentTotal : (lastKnownCountRef.current ?? 1489209)

  const [animatedCount, setAnimatedCount] = useState<number | null>(offersCount ?? null)
  const currentCountRef = useRef<number | null>(offersCount ?? null)
  const prevOffersCountRef = useRef<number | null | undefined>(undefined)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isFiltersMode) {
      prevOffersCountRef.current = undefined
      return
    }
    if (offersCount == null) return

    if (prevOffersCountRef.current === undefined || currentCountRef.current == null) {
      prevOffersCountRef.current = offersCount
      currentCountRef.current = offersCount
      setAnimatedCount(offersCount)
      return
    }

    if (prevOffersCountRef.current === offersCount && currentCountRef.current === offersCount) {
      return
    }

    const startVal = currentCountRef.current
    const endVal = offersCount
    prevOffersCountRef.current = offersCount

    if (startVal === endVal) {
      setAnimatedCount(endVal)
      return
    }

    const startTime = performance.now()
    const duration = 400

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }

    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const ease = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startVal + (endVal - startVal) * ease)

      currentCountRef.current = current
      setAnimatedCount(current)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        currentCountRef.current = endVal
        setAnimatedCount(endVal)
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [offersCount, isFiltersMode])

  const getOffersButtonText = (): React.ReactNode => {
    const displayCount = animatedCount ?? offersCount
    if (isCountLoading && displayCount == null) {
      return <TypingDots />
    }
    if (displayCount === 0 && offersCount === 0) {
      return 'Нет предложений'
    }
    if (typeof displayCount === 'number' && !isNaN(displayCount)) {
      const mod10 = displayCount % 10
      const mod100 = displayCount % 100
      let word = 'предложений'
      if (mod100 < 11 || mod100 > 19) {
        if (mod10 === 1) word = 'предложение'
        else if (mod10 >= 2 && mod10 <= 4) word = 'предложения'
      }
      return `Показать ${displayCount.toLocaleString('ru-RU')} ${word}`
    }
    return 'Показать предложения'
  }

  const highlightMatch = (text: string, query: string) => {
    if (!text || !query.trim()) return text
    const lowerText = text.toLowerCase()
    const lowerQuery = query.toLowerCase()
    const index = lowerText.indexOf(lowerQuery)
    if (index === -1) return text
    const before = text.substring(0, index)
    const match = text.substring(index, index + query.length)
    const after = text.substring(index + query.length)
    return <>{before}<strong>{match}</strong>{after}</>
  }

  const historyList = useMemo(() => {
    const combined: Array<{ id: string | number; name: string; isHistory: boolean }> = []
    const seenNames = new Set<string>()

    if (searchHistory && searchHistory.length > 0) {
      searchHistory.forEach((item) => {
        if (item.name && !seenNames.has(item.name.toLowerCase())) {
          seenNames.add(item.name.toLowerCase())
          combined.push({
            id: item.id,
            name: item.name,
            isHistory: true,
          })
        }
      })
    }

    if (viewedProducts && viewedProducts.length > 0) {
      viewedProducts.forEach((p) => {
        const name = p.name || (p).title || (p).part_type?.name
        if (name && !seenNames.has(name.toLowerCase())) {
          seenNames.add(name.toLowerCase())
          combined.push({
            id: `viewed-${p.id}`,
            name: name,
            isHistory: true,
          })
        }
      })
    }

    return combined.slice(0, 10)
  }, [searchHistory, viewedProducts])

  const suggestionTags = useMemo(() => {
    if (!suggestData) return []
    const tags: string[] = []
    const seen = new Set<string>()
    const currentSearch = searchQuery.trim().toLowerCase()

    suggestData.suggestions?.forEach((s) => {
      const trimmed = s?.trim()
      if (!trimmed) return
      const lower = trimmed.toLowerCase()
      if (lower === 'служебное' || lower === 'service' || seen.has(lower) || lower === currentSearch) return
      seen.add(lower)
      tags.push(trimmed)
    })

    return tags.slice(0, 8)
  }, [suggestData, searchQuery])

  const textSuggestions = useMemo(() => {
    if (!suggestData) return []
    const items: SearchSuggestionItem[] = []
    const seenNames = new Set<string>()

    const isService = (name?: string, slug?: string) => {
      const lower = name?.toLowerCase() || ''
      const lowerSlug = slug?.toLowerCase() || ''
      return lower === 'служебное' || lowerSlug === 'service'
    }

    const addItem = (name: string, item: Omit<SearchSuggestionItem, 'name'>) => {
      const trimmed = name.trim()
      const lower = trimmed.toLowerCase()
      if (!lower || seenNames.has(lower)) return
      seenNames.add(lower)
      items.push({ name: trimmed, ...item })
    }

    suggestData.products
      ?.filter((p) => p.name && !isService(p.name, p.slug))
      .forEach((p) => {
        const fullName = formatProductName(p)
        const brandName = typeof p.brand === 'string' ? p.brand : (p.brand_name || p.brand?.name || '')
        const article = p.sku || p.oem || p.article || ''
        addItem(fullName, {
          id: `prod-${p.id}`,
          rawId: p.id,
          type: 'product',
          slug: p.slug,
          sku: article,
          brandName: brandName,
        })
      })

    suggestData.part_types
      ?.filter((pt) => !isService(pt.name, pt.slug))
      .forEach((pt) => {
        addItem(pt.name, {
          id: `pt-${pt.id}`,
          rawId: pt.id,
          type: 'part_type',
          slug: pt.slug,
          categoryId: pt.category?.id,
          categorySlug: pt.category?.slug,
        })
      })

    suggestData.categories
      ?.filter((cat) => !isService(cat.name, cat.slug))
      .forEach((cat) => {
        addItem(cat.name, {
          id: `cat-${cat.id}`,
          rawId: cat.id,
          type: 'category',
          slug: cat.slug,
        })
      })

    const q = debouncedSearchValue.trim().toLowerCase()
    const getScore = (item: SearchSuggestionItem) => {
      const lower = item.name.toLowerCase()
      const lowerSku = (item.sku || '').toLowerCase()
      const lowerBrand = (item.brandName || '').toLowerCase()
      if (lower === q || lowerSku === q || lowerBrand === q) return 0
      if (lower.startsWith(q) || lowerSku.startsWith(q) || lowerBrand.startsWith(q)) return 1
      const words = lower.split(/[\s-]+/)
      if (words.some((w) => w.startsWith(q))) return 2
      if (lower.includes(q) || lowerSku.includes(q) || lowerBrand.includes(q)) return 3
      return 4
    }

    items.sort((a, b) => {
      const scoreA = getScore(a)
      const scoreB = getScore(b)
      if (scoreA !== scoreB) return scoreA - scoreB
      if (a.name.length !== b.name.length) return a.name.length - b.name.length
      return a.name.localeCompare(b.name, 'ru')
    })

    return items.slice(0, 10)
  }, [suggestData, debouncedSearchValue])

  const brandResults = useMemo(() => {
    if (!suggestData?.brands || suggestData.brands.length === 0) return []
    const q = debouncedSearchValue.trim().toLowerCase()

    const validBrands = suggestData.brands.filter(
      (b) => b.name && b.name.toLowerCase() !== 'служебное' && b.slug !== 'service' && b.id !== 1
    )
    if (validBrands.length === 0) return []

    const getScore = (name: string) => {
      const lower = name.toLowerCase()
      if (lower === q) return 0
      if (lower.startsWith(q)) return 1
      const words = lower.split(/[\s-]+/)
      if (words.some((w) => w.startsWith(q))) return 2
      if (lower.includes(q)) return 3
      return 10
    }

    const sorted: (Omit<CatalogSuggestBrand, 'id' | 'slug'> & { id: number | string; slug?: string })[] = [...validBrands].sort((a, b) => {
      const scoreA = getScore(a.name)
      const scoreB = getScore(b.name)
      if (scoreA !== scoreB) return scoreA - scoreB
      return a.name.localeCompare(b.name, 'ru')
    })

    if (sorted.length === 1) {
      const fallback = DEFAULT_POPULAR_BRANDS.find(
        (b) => b.name.toLowerCase() !== sorted[0].name.toLowerCase()
      )
      if (fallback) {
        sorted.push({
          id: `fallback-${fallback.name}`,
          name: fallback.name,
          logo: fallback.logo,
        })
      }
    }

    return sorted.slice(0, 2)
  }, [suggestData, debouncedSearchValue])

  const isQueryEntered = searchQuery.trim().length > 0
  const hasChips = isQueryEntered && suggestionTags.length > 0

  const matchingHistory = useMemo(() => {
    if (!isQueryEntered) return []
    const q = searchQuery.trim().toLowerCase()
    return historyList.filter((item) => item.name.toLowerCase().includes(q))
  }, [isQueryEntered, searchQuery, historyList])

  const finalSuggestions = useMemo(() => {
    if (!isQueryEntered) return []
    const items: SearchSuggestionItem[] = []
    const seenNames = new Set<string>()

    matchingHistory.forEach((hist) => {
      const lower = hist.name.toLowerCase()
      if (!seenNames.has(lower)) {
        seenNames.add(lower)
        items.push({
          id: hist.id,
          name: hist.name,
          type: 'history',
        })
      }
    })

    textSuggestions.forEach((sugg) => {
      const lower = sugg.name.toLowerCase()
      if (!seenNames.has(lower)) {
        seenNames.add(lower)
        items.push(sugg)
      }
    })

    return items.slice(0, 10)
  }, [isQueryEntered, matchingHistory, textSuggestions])

  const hasDropdownContent = isQueryEntered
    ? (finalSuggestions.length > 0 || brandResults.length > 0)
    : (historyList.length > 0 || POPULAR_SEARCH_QUERIES.length > 0 || DEFAULT_POPULAR_BRANDS.length > 0)

  useEffect(() => {
    const el = chipsScrollRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0 && el.scrollWidth > el.clientWidth) {
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [suggestionTags, hasChips])

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true
    hasMovedRef.current = false
    startXRef.current = e.pageX
    scrollLeftRef.current = chipsScrollRef.current?.scrollLeft || 0
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !chipsScrollRef.current) return
    const diff = Math.abs(e.pageX - startXRef.current)
    if (diff > 4) {
      hasMovedRef.current = true
    }
    const walk = (e.pageX - startXRef.current) * 1.3
    chipsScrollRef.current.scrollLeft = scrollLeftRef.current - walk
  }

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false
  }

  const handleChipClick = (chip: string) => {
    if (hasMovedRef.current) return
    handleTagClick(chip)
  }

  return (
    <>
      {isSearchModalOpen && (
        <div
          className={styles.searchBackdrop}
          onClick={(e) => {
            e.stopPropagation()
            closeSearchModal()
            setSearchMode('search')
          }}
        />
      )}

      <div
        className={`${styles.headerSearchContainer} ${isSearchModalOpen ? styles.headerSearchContainerActive : ''} ${isFiltersMode ? styles.headerSearchContainerFiltersMode : ''}`}
        onClick={handleInputClick}
      >
        <div
          className={`${styles.inputContainer} ${isSearchModalOpen ? styles.inputContainerActive : ''} ${isFiltersMode ? styles.inputContainerFiltersMode : ''} ${hasChips ? styles.inputContainerWithChips : ''}`}
        >
          <div className={styles.inputWrapper}>
            <div
              className={`${styles.breadcrumbsGroup} ${isFiltersMode ? styles.breadcrumbsGroupActive : ''}`}
              onClick={isFiltersMode ? handleSwitchToSearch : undefined}
              title={isFiltersMode ? 'Вернуться к поиску' : undefined}
            >
              <div
                className={styles.searchIconLeft}
                onClick={(e) => {
                  if (isFiltersMode) {
                    handleSwitchToSearch(e)
                  } else if (isSearchModalOpen) {
                    e.stopPropagation()
                    handleSearch()
                  }
                }}
                style={{ cursor: isSearchModalOpen ? 'pointer' : 'default' }}
              >
                <HeaderSearchIcon color="#7A8580" size={20} />
              </div>

              <div className={styles.breadcrumbChevron}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M6.75 4.5L11.25 9L6.75 13.5"
                    stroke="#7A8580"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className={styles.breadcrumbDivider} />
            </div>

            <input
              ref={inputRef}
              className={`${styles.headerSearchInput} ${isFiltersMode ? styles.headerSearchInputFiltersMode : ''} ${searchQuery.length > 0 ? styles.headerSearchInputWithClear : ''}`}
              placeholder={isFiltersMode ? 'Найти товар' : 'Найти на Двиге'}
              value={searchQuery}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              readOnly={!isSearchModalOpen}
              autoComplete="off"
            />

            {searchQuery.length > 0 && (
              <button
                type="button"
                className={`${styles.clearButton} ${isFiltersMode ? styles.clearButtonFiltersMode : ''}`}
                onClick={handleClear}
                aria-label="Очистить поиск"
              >
                <CancelCircleIcon size={18} />
              </button>
            )}

            <button
              type="button"
              className={`${styles.filterTrigger} ${isFiltersMode ? styles.filterTriggerFiltersMode : ''} ${!isFiltersMode && searchQuery.length > 0 ? styles.filterTriggerHidden : ''}`}
              onClick={handleFilterTriggerClick}
              aria-label={isFiltersMode ? 'Вернуться к поиску' : 'Фильтры поиска'}
              title={isFiltersMode ? 'Вернуться к поиску' : 'Фильтры'}
            >
              <HeaderFilterHorizontalIcon color={isFiltersMode ? '#161C19' : '#515552'} size={20} />
            </button>
          </div>

          {hasChips && (
            <div className={styles.chipsBar}>
              <div
                ref={chipsScrollRef}
                className={styles.chipsScroll}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
              >
                {suggestionTags.map((chip, index) => {
                  const isActive = selectedTag === chip || index === 0
                  return (
                    <button
                      key={`chip-${index}`}
                      type="button"
                      className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleChipClick(chip)
                      }}
                    >
                      {chip}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {isSearchModalOpen && isFiltersMode && (
          <div className={styles.filtersDropdown}>
            <div className={styles.filtersContent}>
              {!facetAvailability.isEmpty && (
                <>
                  <div className={styles.filterSection}>
                    <div className={styles.filterSectionTitle}>Срок получения</div>
                    <div className={styles.filterChipsRow}>
                      {DELIVERY_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`${styles.filterChip} ${selectedDelivery === opt ? styles.filterChipSelected : ''}`}
                          onClick={() => setSelectedDelivery(selectedDelivery === opt ? null : opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(facetAvailability.hasPrice || !facetAvailability.hasFacetsLoaded) && (
                    <div className={styles.filterSection}>
                      <div className={styles.filterSectionTitle}>Цена</div>
                      <div className={styles.priceInputsRow}>
                        <div className={styles.priceInputBox}>
                          <span className={styles.priceInputPrefix}>от</span>
                          <input
                            type="text"
                            className={styles.priceInputField}
                            value={minPrice}
                            onChange={(e) => handlePriceChange('min', e.target.value)}
                            placeholder={facetsData?.price?.min != null ? String(facetsData.price.min) : ''}
                          />
                        </div>
                        <div className={styles.priceInputBox}>
                          <span className={styles.priceInputPrefix}>до</span>
                          <input
                            type="text"
                            className={styles.priceInputField}
                            value={maxPrice}
                            onChange={(e) => handlePriceChange('max', e.target.value)}
                            placeholder={
                              facetsData?.price?.max != null && typeof facetsData.price.max === 'number'
                                ? facetsData.price.max.toLocaleString('ru-RU')
                                : ''
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {(facetAvailability.hasBrands || !facetAvailability.hasFacetsLoaded) && displayedBrands.length > 0 && (
                    <div className={styles.filterSection}>
                      <div className={styles.filterSectionHeaderWithAction}>
                        <div className={styles.filterSectionTitle}>Производитель</div>
                        {(facetsData?.brands?.length || 0) > 10 && (
                          <button
                            type="button"
                            className={styles.filterAllButton}
                            onClick={() => setShowAllBrands((prev) => !prev)}
                          >
                            <span>{showAllBrands ? 'Свернуть' : 'Все'}</span>
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              style={{
                                transform: showAllBrands ? 'rotate(-90deg)' : 'none',
                                transition: 'transform 0.2s ease',
                              }}
                            >
                              <path d="M5.25 3.5L8.75 7L5.25 10.5" stroke="#161C19" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        )}
                      </div>
                      <div className={styles.filterChipsRow}>
                        {displayedBrands.map((brandName) => {
                          const isSelected = selectedManufacturers.includes(brandName)
                          return (
                            <button
                              key={brandName}
                              type="button"
                              className={`${styles.filterChip} ${isSelected ? styles.filterChipSelected : ''}`}
                              onClick={() => handleToggleBrand(brandName)}
                            >
                              {brandName}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {(facetAvailability.hasCondition || !facetAvailability.hasFacetsLoaded) && (
                    <div className={styles.filterSection}>
                      <div className={styles.filterSectionTitle}>Состояние</div>
                      <div className={styles.filterChipsRow}>
                        {availableConditionOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`${styles.filterChip} ${selectedCondition === opt.id ? styles.filterChipSelected : ''}`}
                            onClick={() => setSelectedCondition(opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className={styles.filterSection}>
                    <div className={styles.filterSectionTitle}>Происхождение</div>
                    <div className={styles.filterChipsRow}>
                      {ORIGIN_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`${styles.filterChip} ${selectedOrigin === opt.id ? styles.filterChipSelected : ''}`}
                          onClick={() => setSelectedOrigin(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.filterSection}>
                    <div className={styles.filterSectionTitle}>Дополнительно</div>
                    <div className={styles.filterChipsRow}>
                      {EXTRA_OPTIONS.map((opt) => {
                        const isSelected = selectedExtras.includes(opt)
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={`${styles.filterChip} ${isSelected ? styles.filterChipSelected : ''}`}
                            onClick={() => handleToggleExtra(opt)}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}

              <button
                type="button"
                className={styles.filtersSubmitButton}
                onClick={offersCount === 0 ? undefined : handleApplyFilters}
                disabled={offersCount === 0}
              >
                {getOffersButtonText()}
              </button>
            </div>
          </div>
        )}

        {isSearchModalOpen && !isFiltersMode && hasDropdownContent && (
          <div className={styles.searchResultsDropdown}>
            <div className={styles.queriesList}>
              {!isQueryEntered ? (
                historyList.length > 0 ? (
                  historyList.map((item, index: number) => (
                    <div
                      key={`history-${index}`}
                      className={styles.queryItem}
                      onClick={() => handleSelectQuery(item.name)}
                    >
                      <span className={styles.queryText}>{item.name}</span>
                      <button
                        type="button"
                        className={styles.removeHistoryButton}
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFromHistory(item.id)
                        }}
                        aria-label="Удалить из истории"
                      >
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  ))
                ) : (
                  POPULAR_SEARCH_QUERIES.map((text: string, index: number) => (
                    <div
                      key={`popular-${index}`}
                      className={styles.queryItem}
                      onClick={() => handleSelectQuery(text)}
                    >
                      <span className={styles.queryText}>{text}</span>
                    </div>
                  ))
                )
              ) : (
                finalSuggestions.map((item: SearchSuggestionItem, index: number) => (
                  <div
                    key={`result-${index}`}
                    className={styles.queryItem}
                    onClick={() => handleSelectSuggestion(item)}
                  >
                    <span className={styles.queryText}>{highlightMatch(item.name, searchQuery)}</span>
                    {item.type === 'history' && (
                      <button
                        type="button"
                        className={styles.removeHistoryButton}
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFromHistory(item.id)
                        }}
                        aria-label="Удалить из истории"
                      >
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {!isQueryEntered ? (
              <div className={styles.brandsList}>
                {DEFAULT_POPULAR_BRANDS.map((brand, index: number) => (
                  <div
                    key={`default-brand-${index}`}
                    className={styles.brandItem}
                    onClick={() => handleSelectBrand(brand.name)}
                  >
                    <div className={styles.brandLogoContainer}>
                      <Image
                        src={brand.logo}
                        alt={brand.name}
                        width={38}
                        height={38}
                        className={styles.brandLogo}
                        unoptimized
                      />
                    </div>
                    <div className={styles.brandTextColumn}>
                      <span className={styles.brandName}>{brand.name}</span>
                      <span className={styles.brandLabel}>Бренд</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : brandResults.length > 0 ? (
              <div className={styles.brandsList}>
                {brandResults.map((brand, index: number) => {
                  const BrandIconComponent = BRAND_ICONS_MAP[brand.name.toLowerCase()]
                  const brandImg = brand.logo || brand.image
                  return (
                    <div
                      key={`brand-${brand.id || index}`}
                      className={styles.brandItem}
                      onClick={() => handleSelectBrand(brand.name)}
                    >
                      <div className={styles.brandLogoContainer}>
                        {brandImg ? (
                          <img
                            src={brandImg}
                            alt={brand.name}
                            className={styles.brandLogo}
                          />
                        ) : BrandIconComponent ? (
                          <BrandIconComponent />
                        ) : (
                          <div className={styles.brandLogoPlaceholder}>{brand.name[0]}</div>
                        )}
                      </div>
                      <div className={styles.brandTextColumn}>
                        <span className={styles.brandName}>{brand.name}</span>
                        <span className={styles.brandLabel}>Бренд</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </>
  )
}

export default HeaderSearch
