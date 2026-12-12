'use client'

import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import styles from './MobileFilters.module.css'
import { CatalogUrlParams } from '@/hooks/useUrlParams'
import { useFilterStore } from '@/store/filterStore'
import { buildCatalogPath } from '@/utils/navigation'
import MobileFilterSheet, { FilterSheetType } from './MobileFilterSheet'
import {
  useGetCatalogFacets,
  useGetCatalogProducts,
  GetCatalogFacetsParams,
  getFacetFilterAvailability,
} from '@/app/api/catalog/products'
import { useGetCatalogPartTypes, useGetCatalogPartTypeById } from '@/app/api/catalog/part_types'
import {
  useGetVehicleMarks,
  useGetVehicleModels,
  useGetVehicleGenerations,
  useGetVehicleBodies,
  useGetVehicleEngines,
} from '@/app/api/vehicle'
import TypingDots from '@/ui/TypingDots'

interface MobileFiltersProps {
  isOpen: boolean
  onClose: () => void
  totalOffers?: number
}

const CloseIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CancelCircleGreyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3334 10C18.3334 5.39761 14.6024 1.66666 10.0001 1.66666C5.39771 1.66666 1.66675 5.39761 1.66675 10C1.66675 14.6023 5.39771 18.3333 10.0001 18.3333C14.6024 18.3333 18.3334 14.6023 18.3334 10Z"
      fill="#7A8580"
    />
    <path
      d="M13 13L7 7M7 13L13 7"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CancelCircleWhiteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3334 10C18.3334 5.39761 14.6024 1.66666 10.0001 1.66666C5.39771 1.66666 1.66675 5.39761 1.66675 10C1.66675 14.6023 5.39771 18.3333 10.0001 18.3333C14.6024 18.3333 18.3334 14.6023 18.3334 10Z"
      fill="#FFFFFF"
    />
    <path
      d="M13 13L7 7M7 13L13 7"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronDownIcon = ({ disabled }: { disabled?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M15 7.5L10 12.5L5 7.5"
      stroke={disabled ? "#AEB8BC" : "#7A8580"}
      strokeWidth={disabled ? "1.5" : "1.75"}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ArrowLeftRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.6668 9.91667H2.3335" stroke="#161C19" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.91656 8.16667C9.91656 8.16667 11.6665 9.45555 11.6665 9.91667C11.6665 10.3779 9.9165 11.6667 9.9165 11.6667" stroke="#161C19" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.9165 4.08333H11.6665" stroke="#161C19" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.08348 2.33333C4.08348 2.33333 2.3335 3.62219 2.3335 4.08334C2.33349 4.5445 4.0835 5.83333 4.0835 5.83333" stroke="#161C19" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronRightSmallIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.25 3.5L8.75 7L5.25 10.5" stroke="#161C19" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const DELIVERY_OPTIONS = ['Сегодня', 'Завтра', 'До 5 дней', 'До 10 дней']
const CONDITION_OPTIONS = [
  { id: 'all', label: 'Любое' },
  { id: 'new', label: 'Новые' },
  { id: 'used', label: 'С пробегом' }
]
const ORIGIN_OPTIONS = [
  { id: 'all', label: 'Все' },
  { id: 'original', label: 'Оригинал' },
  { id: 'analog', label: 'Аналог' }
]
const EXTRA_OPTIONS = ['Топ магазины', 'Рейтинг от 4.5', 'Есть возврат', 'С фото']

const MobileFilters = ({ isOpen, onClose, totalOffers }: MobileFiltersProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { stagedFilters, setStagedFilter, initStagedFilters, commitStagedFilters, resetFilters } = useFilterStore()

  const [selectedDelivery, setSelectedDelivery] = useState<string | null>(null)
  const [selectedManufacturers, setSelectedManufacturers] = useState<string[]>([])
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all')
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])

  const [carSelectMode, setCarSelectMode] = useState<'generation' | 'body'>('generation')

  const [activeFilterSheet, setActiveFilterSheet] = useState<FilterSheetType | null>(null)

  const facetsParams: GetCatalogFacetsParams = useMemo(() => {
    let is_used: boolean | undefined = undefined
    if (stagedFilters.condition === 'new') is_used = false
    else if (stagedFilters.condition === 'used') is_used = true

    let is_original: boolean | undefined = undefined
    if (selectedOrigin === 'original') is_original = true
    else if (selectedOrigin === 'analog') is_original = false

    const has_photos = selectedExtras.includes('С фото') ? true : undefined
    const inStockUrl = searchParams?.get('in_stock')
    const in_stock =
      selectedDelivery === 'Сегодня'
        ? true
        : selectedDelivery
          ? undefined
          : inStockUrl === 'false'
            ? undefined
            : true
    const searchQuery = searchParams?.get('query') || searchParams?.get('search') || undefined

    return {
      category_id: stagedFilters.categoryId,
      part_type_id: stagedFilters.partTypeId,
      mark_id: stagedFilters.markId,
      model_id: stagedFilters.modelId,
      brand_id: stagedFilters.brandId,
      generation_id: stagedFilters.generationId,
      body_id: stagedFilters.bodyId,
      engine_id: stagedFilters.engineId,
      quantity: 1,
      price_min: stagedFilters.minPrice,
      price_max: stagedFilters.maxPrice,
      is_used,
      is_original,
      has_photos,
      in_stock,
      query: searchQuery,
    }
  }, [stagedFilters, selectedOrigin, selectedExtras, selectedDelivery, searchParams])

  const { data: allPartTypes = [] } = useGetCatalogPartTypes(undefined, isOpen)
  const { data: partTypeById } = useGetCatalogPartTypeById(
    stagedFilters.partTypeId as number,
    !!stagedFilters.partTypeId
  )
  const { data: marksData = [] } = useGetVehicleMarks(undefined, isOpen)
  const { data: modelsData = [] } = useGetVehicleModels(
    stagedFilters.brandId,
    isOpen && !!stagedFilters.brandId
  )
  const { data: generationsData = [] } = useGetVehicleGenerations(
    stagedFilters.modelId,
    isOpen && !!stagedFilters.modelId
  )
  const { data: bodiesData = [] } = useGetVehicleBodies(
    stagedFilters.generationId,
    isOpen && !!stagedFilters.generationId
  )
  const { data: enginesData = [] } = useGetVehicleEngines(
    stagedFilters.generationId,
    stagedFilters.bodyId,
    isOpen && !!stagedFilters.generationId
  )

  const { data: facetsData, isLoading: isFacetsLoading } = useGetCatalogFacets(facetsParams, isOpen)
  const { data: productsCountData, isLoading: isCountLoading } = useGetCatalogProducts(
    { ...facetsParams, page_size: 1, include_count: true },
    isOpen
  )

  const currentTotal = totalOffers != null ? totalOffers : productsCountData?.count
  const lastKnownCountRef = useRef<number | null>(null)
  if (currentTotal != null) {
    lastKnownCountRef.current = currentTotal
  }
  const offersCount = currentTotal != null ? currentTotal : lastKnownCountRef.current

  const [animatedCount, setAnimatedCount] = useState<number | null>(offersCount ?? null)
  const currentCountRef = useRef<number | null>(offersCount ?? null)
  const prevOffersCountRef = useRef<number | null | undefined>(undefined)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isOpen) {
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
  }, [offersCount, isOpen])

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

  useEffect(() => {
    if (isOpen) {
      initStagedFilters()
      if (searchParams) {
        const isUsedParam = searchParams.get('is_used')
        const conditionParam = searchParams.get('condition')
        if (isUsedParam === 'false' || conditionParam === 'new') {
          setStagedFilter('condition', 'new')
        } else if (isUsedParam === 'true' || conditionParam === 'used') {
          setStagedFilter('condition', 'used')
        }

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
        if (minPriceParam) setStagedFilter('minPrice', Number(minPriceParam))

        const maxPriceParam = searchParams.get('price_max') || searchParams.get('max-price')
        if (maxPriceParam) setStagedFilter('maxPrice', Number(maxPriceParam))

        const modParam = searchParams.get('modification_id')
        if (modParam) setStagedFilter('modificationId', Number(modParam))

        const markIdParam = searchParams.get('mark_id')
        if (markIdParam) setStagedFilter('markId', Number(markIdParam))

        const markParam = searchParams.get('mark')
        if (markParam && !stagedFilters.markSlug) setStagedFilter('markSlug', markParam)

        const qParam = searchParams.get('query') || searchParams.get('search')
        if (qParam && !stagedFilters.partTypeName) setStagedFilter('partTypeName', qParam)

        const mfgParams = searchParams.getAll('manufacturer')
        if (mfgParams.length > 0) setSelectedManufacturers(mfgParams)
      }
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen, initStagedFilters, searchParams, setStagedFilter])

  useEffect(() => {
    if (stagedFilters.partTypeId) {
      const pt =
        allPartTypes.find((p) => p.id === stagedFilters.partTypeId) ||
        (partTypeById?.id === stagedFilters.partTypeId ? partTypeById : null)
      if (pt) {
        if (!stagedFilters.partTypeName) {
          setStagedFilter('partTypeName', pt.name)
        }
        if (!stagedFilters.categoryId && pt.category) {
          setStagedFilter('categoryId', pt.category.id)
          setStagedFilter('categorySlug', pt.category.slug)
        }
      }
    } else if (!stagedFilters.partTypeName) {
      const q = searchParams?.get('query') || searchParams?.get('search')
      if (q) {
        setStagedFilter('partTypeName', q)
      }
    }
  }, [stagedFilters.partTypeId, stagedFilters.partTypeName, stagedFilters.categoryId, allPartTypes, partTypeById, searchParams, setStagedFilter])

  useEffect(() => {
    const targetId = stagedFilters.markId || stagedFilters.brandId
    const targetSlug = stagedFilters.markSlug || stagedFilters.brandSlug
    if ((targetId || targetSlug) && marksData.length > 0) {
      const mk = marksData.find((m) =>
        (targetId && m.id === targetId) ||
        (targetSlug && m.slug?.toLowerCase() === targetSlug.toLowerCase())
      )
      if (mk) {
        if (!stagedFilters.brandName) setStagedFilter('brandName', mk.name || mk.label)
        if (!stagedFilters.markName) setStagedFilter('markName', mk.name || mk.label)
        if (!stagedFilters.markId) setStagedFilter('markId', mk.id)
        if (!stagedFilters.markSlug) setStagedFilter('markSlug', mk.slug)
        if (!stagedFilters.brandId) setStagedFilter('brandId', mk.id)
        if (!stagedFilters.brandSlug) setStagedFilter('brandSlug', mk.slug)
      }
    }
  }, [stagedFilters.markId, stagedFilters.markSlug, stagedFilters.brandId, stagedFilters.brandSlug, stagedFilters.brandName, stagedFilters.markName, marksData, setStagedFilter])

  useEffect(() => {
    if ((stagedFilters.modelId || stagedFilters.modelSlug) && !stagedFilters.modelName && modelsData.length > 0) {
      const md = modelsData.find((m) =>
        (stagedFilters.modelId && m.id === stagedFilters.modelId) ||
        (stagedFilters.modelSlug && m.slug?.toLowerCase() === stagedFilters.modelSlug.toLowerCase())
      )
      if (md) {
        setStagedFilter('modelName', md.name || md.label)
        setStagedFilter('modelId', md.id)
        setStagedFilter('modelSlug', md.slug)
      }
    }
  }, [stagedFilters.modelId, stagedFilters.modelSlug, stagedFilters.modelName, modelsData, setStagedFilter])

  useEffect(() => {
    if (stagedFilters.generationId && !stagedFilters.generationName && generationsData.length > 0) {
      const gn = generationsData.find((g) => g.id === stagedFilters.generationId)
      if (gn) {
        setStagedFilter('generationName', gn.label || gn.name)
      }
    }
  }, [stagedFilters.generationId, stagedFilters.generationName, generationsData, setStagedFilter])

  useEffect(() => {
    if (stagedFilters.bodyId && !stagedFilters.bodyName && bodiesData.length > 0) {
      const bd = bodiesData.find((b) => b.id === stagedFilters.bodyId)
      if (bd) {
        setStagedFilter('bodyName', bd.code || bd.label)
      }
    }
  }, [stagedFilters.bodyId, stagedFilters.bodyName, bodiesData, setStagedFilter])

  const handleApply = () => {
    commitStagedFilters()

    let categoryId = stagedFilters.categoryId
    let categorySlug = stagedFilters.categorySlug
    if ((!categoryId || !categorySlug) && stagedFilters.partTypeId) {
      const pt = allPartTypes.find((p) => p.id === stagedFilters.partTypeId)
      if (pt?.category) {
        categoryId = pt.category.id
        categorySlug = pt.category.slug
        setStagedFilter('categoryId', categoryId)
        setStagedFilter('categorySlug', categorySlug)
      }
    }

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

    const qParam = searchParams?.get('query') || searchParams?.get('search')
    if (qParam && !stagedFilters.partTypeId) {
      finalUrl.searchParams.set('query', qParam)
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

    if (stagedFilters.minPrice) {
      finalUrl.searchParams.set('price_min', String(stagedFilters.minPrice))
    } else {
      finalUrl.searchParams.delete('price_min')
    }

    if (stagedFilters.maxPrice) {
      finalUrl.searchParams.set('price_max', String(stagedFilters.maxPrice))
    } else {
      finalUrl.searchParams.delete('price_max')
    }

    if (stagedFilters.condition === 'new') {
      finalUrl.searchParams.set('condition', 'new')
    } else if (stagedFilters.condition === 'used') {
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

    if (selectedExtras.includes('С фото')) {
      finalUrl.searchParams.set('has_photos', 'true')
    } else if (pathname === '/') {
      finalUrl.searchParams.set('has_photos', 'false')
    } else {
      finalUrl.searchParams.delete('has_photos')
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

    if (selectedDelivery === 'Сегодня') {
      finalUrl.searchParams.set('in_stock', 'true')
      finalUrl.searchParams.set('delivery', 'today')
    } else if (selectedDelivery === 'Завтра') {
      finalUrl.searchParams.set('delivery', 'tomorrow')
    } else if (selectedDelivery === 'До 5 дней') {
      finalUrl.searchParams.set('delivery', '5')
    } else if (selectedDelivery === 'До 10 дней') {
      finalUrl.searchParams.set('delivery', '10')
    }

    if (stagedFilters.generationId) {
      finalUrl.searchParams.set('generation_id', String(stagedFilters.generationId))
    }

    if (stagedFilters.modificationId) {
      finalUrl.searchParams.set('modification_id', String(stagedFilters.modificationId))
    }

    if (stagedFilters.engineId) {
      finalUrl.searchParams.set('engine_id', String(stagedFilters.engineId))
    }

    selectedManufacturers.forEach((mfg) => {
      finalUrl.searchParams.append('manufacturer', mfg)
    })

    router.push(finalUrl.pathname + finalUrl.search)
    onClose()
  }

  const toggleManufacturer = (brand: string) => {
    setSelectedManufacturers((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    )
  }

  const toggleExtra = (item: string) => {
    setSelectedExtras((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
  }

  const handleClearPart = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('partTypeId', undefined)
    setStagedFilter('partTypeSlug', undefined)
    setStagedFilter('partTypeName', undefined)
    setStagedFilter('categoryId', undefined)
    setStagedFilter('categorySlug', undefined)
  }

  const handleClearBrand = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('brandId', undefined)
    setStagedFilter('brandSlug', undefined)
    setStagedFilter('brandName', undefined)
    setStagedFilter('modelId', undefined)
    setStagedFilter('modelSlug', undefined)
    setStagedFilter('modelName', undefined)
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodySlug', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)
  }

  const handleClearModel = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('modelId', undefined)
    setStagedFilter('modelSlug', undefined)
    setStagedFilter('modelName', undefined)
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodySlug', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)
  }

  const handleClearGeneration = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)
  }

  const handleClearBody = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodySlug', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)
  }

  const handleClearEngine = (e: React.MouseEvent) => {
    e.stopPropagation()
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)
  }

  const handleResetAll = () => {
    resetFilters()
    setSelectedDelivery(null)
    setSelectedManufacturers([])
    setSelectedOrigin('all')
    setSelectedExtras([])
  }

  const facetAvailability = useMemo(
    () => getFacetFilterAvailability(facetsData, isFacetsLoading),
    [facetsData, isFacetsLoading]
  )
  const facetBrands = facetsData?.brands ?? []
  const availableConditionOptions = useMemo(() => {
    if (!facetAvailability.hasFacetsLoaded) return CONDITION_OPTIONS
    if (!facetAvailability.hasCondition) return []
    return CONDITION_OPTIONS.filter(
      (opt) => opt.id === 'all' || facetAvailability.conditionValues.includes(opt.id as 'new' | 'used')
    )
  }, [facetAvailability])

  if (!isOpen) return null

  const isBrandSelected = !!stagedFilters.brandId
  const isModelSelected = !!stagedFilters.modelId
  const isGenerationSelected = !!stagedFilters.generationId
  const isBodySelected = !!stagedFilters.bodyId || !!stagedFilters.bodyName
  const isFourthFieldEnabled = carSelectMode === 'generation' ? isGenerationSelected : isBodySelected

  const currentCondition = stagedFilters.condition || 'all'

  const hasActiveFilters =
    !!stagedFilters.partTypeName ||
    !!stagedFilters.brandName ||
    !!stagedFilters.modelName ||
    !!stagedFilters.generationName ||
    !!stagedFilters.bodyName ||
    !!stagedFilters.engineName ||
    stagedFilters.minPrice !== undefined ||
    stagedFilters.maxPrice !== undefined ||
    (!!stagedFilters.condition && stagedFilters.condition !== 'all') ||
    selectedDelivery !== null ||
    selectedManufacturers.length > 0 ||
    selectedOrigin !== 'all' ||
    selectedExtras.length > 0

  const activeTags: { id: string; label: string; onRemove: () => void }[] = []

  if (selectedDelivery) {
    activeTags.push({
      id: 'delivery',
      label: selectedDelivery,
      onRemove: () => setSelectedDelivery(null)
    })
  }

  selectedExtras.forEach((extra) => {
    activeTags.push({
      id: `extra-${extra}`,
      label: extra,
      onRemove: () => toggleExtra(extra)
    })
  })

  selectedManufacturers.forEach((mfg) => {
    activeTags.push({
      id: `mfg-${mfg}`,
      label: mfg,
      onRemove: () => toggleManufacturer(mfg)
    })
  })

  if (stagedFilters.minPrice !== undefined || stagedFilters.maxPrice !== undefined) {
    activeTags.push({
      id: 'price',
      label: 'Цена',
      onRemove: () => {
        setStagedFilter('minPrice', undefined)
        setStagedFilter('maxPrice', undefined)
      }
    })
  }

  if (stagedFilters.condition && stagedFilters.condition !== 'all') {
    const condLabel =
      CONDITION_OPTIONS.find((c) => c.id === stagedFilters.condition)?.label || stagedFilters.condition
    activeTags.push({
      id: 'condition',
      label: condLabel,
      onRemove: () => setStagedFilter('condition', undefined)
    })
  }

  if (selectedOrigin && selectedOrigin !== 'all') {
    const origLabel =
      ORIGIN_OPTIONS.find((o) => o.id === selectedOrigin)?.label || selectedOrigin
    activeTags.push({
      id: 'origin',
      label: origLabel,
      onRemove: () => setSelectedOrigin('all')
    })
  }

  if (!isOpen) return null

  return (
    <div className={styles.overlay}>
      <main className={styles.scrollContent}>
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <div className={`${styles.headerSideCol} ${styles.headerSideColLeft}`}>
              <button className={styles.closeButton} onClick={onClose} aria-label="Закрыть фильтры">
                <CloseIcon />
              </button>
            </div>
            <h2 className={styles.title}>Фильтры</h2>
            <div className={`${styles.headerSideCol} ${styles.headerSideColRight}`}>
              {hasActiveFilters && (
                <button
                  type="button"
                  className={styles.resetButton}
                  onClick={handleResetAll}
                >
                  сбросить всё
                </button>
              )}
            </div>
          </div>
        </header>

        {activeTags.length > 0 && (
          <div className={styles.activeTagsRow}>
            {activeTags.map((tag) => (
              <button
                type="button"
                key={tag.id}
                className={styles.activeTag}
                onClick={tag.onRemove}
              >
                <span className={styles.activeTagText}>{tag.label}</span>
                <span className={styles.activeTagClose}>
                  <CancelCircleWhiteIcon />
                </span>
              </button>
            ))}
          </div>
        )}

        {!facetAvailability.isEmpty && (
          <>
            {(facetAvailability.hasPartTypes || !facetAvailability.hasFacetsLoaded) && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Тип запчасти</h3>
                <button
                  type="button"
                  className={styles.fieldRow}
                  onClick={() => setActiveFilterSheet('part')}
                >
                  <span
                    className={`${styles.fieldLabel} ${
                      stagedFilters.partTypeName ? styles.fieldSelected : ''
                    }`}
                  >
                    {stagedFilters.partTypeName || 'Название запчасти'}
                  </span>
                  {stagedFilters.partTypeName ? (
                    <div
                      className={styles.fieldClearButton}
                      onClick={handleClearPart}
                      role="button"
                      tabIndex={0}
                      aria-label="Очистить тип запчасти"
                    >
                      <CancelCircleGreyIcon />
                    </div>
                  ) : (
                    <div className={styles.chevronIcon}>
                      <ChevronDownIcon />
                    </div>
                  )}
                </button>
              </section>
            )}

        <section className={styles.section}>
          <div className={styles.sectionHeaderRow}>
            <h3 className={styles.sectionTitle}>Автомобиль</h3>
            <button
              type="button"
              className={styles.vinButton}
              onClick={() => setCarSelectMode((prev) => (prev === 'generation' ? 'body' : 'generation'))}
            >
              <ArrowLeftRightIcon />
              <span>{carSelectMode === 'generation' ? 'По номеру кузова' : 'По поколению'}</span>
            </button>
          </div>

          <div className={styles.autoFieldsStack}>
            <button
              type="button"
              className={styles.fieldRow}
              onClick={() => setActiveFilterSheet('brand')}
            >
              <span
                className={`${styles.fieldLabel} ${
                  stagedFilters.brandName ? styles.fieldSelected : ''
                }`}
              >
                {stagedFilters.brandName || 'Марка'}
              </span>
              {stagedFilters.brandName ? (
                <div
                  className={styles.fieldClearButton}
                  onClick={handleClearBrand}
                  role="button"
                  tabIndex={0}
                  aria-label="Очистить марку"
                >
                  <CancelCircleGreyIcon />
                </div>
              ) : (
                <div className={styles.chevronIcon}>
                  <ChevronDownIcon />
                </div>
              )}
            </button>

            <button
              type="button"
              className={`${styles.fieldRow} ${!isBrandSelected ? styles.fieldDisabled : ''}`}
              onClick={() => isBrandSelected && setActiveFilterSheet('model')}
              disabled={!isBrandSelected}
            >
              <span
                className={`${styles.fieldLabel} ${
                  stagedFilters.modelName ? styles.fieldSelected : ''
                } ${!isBrandSelected ? styles.fieldDisabled : ''}`}
              >
                {stagedFilters.modelName || 'Модель'}
              </span>
              {stagedFilters.modelName ? (
                <div
                  className={styles.fieldClearButton}
                  onClick={handleClearModel}
                  role="button"
                  tabIndex={0}
                  aria-label="Очистить модель"
                >
                  <CancelCircleGreyIcon />
                </div>
              ) : (
                <div className={styles.chevronIcon}>
                  <ChevronDownIcon disabled={!isBrandSelected} />
                </div>
              )}
            </button>

            <div className={styles.twoColsRow}>
              <button
                type="button"
                className={`${styles.fieldRow} ${!isModelSelected ? styles.fieldDisabled : ''}`}
                onClick={() =>
                  isModelSelected &&
                  setActiveFilterSheet(carSelectMode === 'generation' ? 'generation' : 'body')
                }
                disabled={!isModelSelected}
              >
                <span
                  className={`${styles.fieldLabel} ${
                    (carSelectMode === 'generation' ? stagedFilters.generationName : stagedFilters.bodyName)
                      ? styles.fieldSelected
                      : ''
                  } ${!isModelSelected ? styles.fieldDisabled : ''}`}
                >
                  {carSelectMode === 'generation'
                    ? stagedFilters.generationName || 'Поколение'
                    : stagedFilters.bodyName || 'Номер кузова'}
                </span>
                {(carSelectMode === 'generation' ? stagedFilters.generationName : stagedFilters.bodyName) ? (
                  <div
                    className={styles.fieldClearButton}
                    onClick={carSelectMode === 'generation' ? handleClearGeneration : handleClearBody}
                    role="button"
                    tabIndex={0}
                    aria-label={carSelectMode === 'generation' ? 'Очистить поколение' : 'Очистить номер кузова'}
                  >
                    <CancelCircleGreyIcon />
                  </div>
                ) : (
                  <div className={styles.chevronIcon}>
                    <ChevronDownIcon disabled={!isModelSelected} />
                  </div>
                )}
              </button>

              <button
                type="button"
                className={`${styles.fieldRow} ${!isFourthFieldEnabled ? styles.fieldDisabled : ''}`}
                onClick={() => isFourthFieldEnabled && setActiveFilterSheet('engine')}
                disabled={!isFourthFieldEnabled}
              >
                <span
                  className={`${styles.fieldLabel} ${
                    stagedFilters.engineName ? styles.fieldSelected : ''
                  } ${!isFourthFieldEnabled ? styles.fieldDisabled : ''}`}
                >
                  {stagedFilters.engineName || (carSelectMode === 'generation' ? 'Модификация' : 'Двигатель')}
                </span>
                {stagedFilters.engineName ? (
                  <div
                    className={styles.fieldClearButton}
                    onClick={handleClearEngine}
                    role="button"
                    tabIndex={0}
                    aria-label={carSelectMode === 'generation' ? 'Очистить модификацию' : 'Очистить двигатель'}
                  >
                    <CancelCircleGreyIcon />
                  </div>
                ) : (
                  <div className={styles.chevronIcon}>
                    <ChevronDownIcon disabled={!isFourthFieldEnabled} />
                  </div>
                )}
              </button>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Срок получения</h3>
          <div className={styles.chipsRow}>
            {DELIVERY_OPTIONS.map((opt) => {
              const active = selectedDelivery === opt
              return (
                <button
                  type="button"
                  key={opt}
                  className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                  onClick={() => setSelectedDelivery(active ? null : opt)}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </section>

            {(facetAvailability.hasPrice || !facetAvailability.hasFacetsLoaded) && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Цена</h3>
                <div className={styles.priceInputsRow}>
                  <div className={styles.priceInputWrapper}>
                    <span className={styles.pricePrefix}>от</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      className={styles.priceInput}
                      placeholder={facetsData?.price?.min != null ? String(facetsData.price.min) : ''}
                      value={stagedFilters.minPrice ?? ''}
                      onChange={(e) =>
                        setStagedFilter('minPrice', e.target.value ? Number(e.target.value) : undefined)
                      }
                    />
                  </div>
                  <div className={styles.priceInputWrapper}>
                    <span className={styles.pricePrefix}>до</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      className={styles.priceInput}
                      placeholder={
                        facetsData?.price?.max != null && typeof facetsData.price.max === 'number'
                          ? facetsData.price.max.toLocaleString('ru-RU')
                          : ''
                      }
                      value={stagedFilters.maxPrice ?? ''}
                      onChange={(e) =>
                        setStagedFilter('maxPrice', e.target.value ? Number(e.target.value) : undefined)
                      }
                    />
                  </div>
                </div>
              </section>
            )}

            {(facetAvailability.hasBrands || !facetAvailability.hasFacetsLoaded) && (
              <section className={styles.section}>
                <div className={styles.sectionHeaderRow}>
                  <h3 className={styles.sectionTitle}>Производитель</h3>
                  {facetBrands.length > 10 && (
                    <button
                      type="button"
                      className={styles.allManufacturersLink}
                      onClick={() => setActiveFilterSheet('manufacturer')}
                    >
                      <span>Все</span>
                      <ChevronRightSmallIcon />
                    </button>
                  )}
                </div>
                <div className={styles.chipsRow}>
                  {isFacetsLoading && facetBrands.length === 0 && selectedManufacturers.length === 0 ? (
                    [84, 110, 95, 76, 120].map((width, idx) => (
                      <div
                        key={idx}
                        className={`${styles.chipSkeleton} ${styles.shimmer}`}
                        style={{ width: `${width}px` }}
                      />
                    ))
                  ) : (
                    (() => {
                      const base = facetBrands.map((b) => b.name)
                      const combined = [...selectedManufacturers]
                      base.forEach((b) => {
                        if (!combined.includes(b)) combined.push(b)
                      })
                      return combined.slice(0, 10)
                    })().map((mfg) => {
                      const active = selectedManufacturers.includes(mfg)
                      return (
                        <button
                          type="button"
                          key={mfg}
                          className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                          onClick={() => toggleManufacturer(mfg)}
                        >
                          {mfg}
                        </button>
                      )
                    })
                  )}
                </div>
              </section>
            )}

            {(facetAvailability.hasCondition || !facetAvailability.hasFacetsLoaded) && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Состояние</h3>
                <div className={styles.chipsRow}>
                  {availableConditionOptions.map((cond) => {
                    const active = currentCondition === cond.id
                    return (
                      <button
                        type="button"
                        key={cond.id}
                        className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                        onClick={() => setStagedFilter('condition', cond.id === 'all' ? undefined : cond.id)}
                      >
                        {cond.label}
                      </button>
                    )
                  })}
                </div>
              </section>
            )}

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Происхождение</h3>
              <div className={styles.chipsRow}>
                {ORIGIN_OPTIONS.map((orig) => {
                  const active = selectedOrigin === orig.id
                  return (
                    <button
                      type="button"
                      key={orig.id}
                      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                      onClick={() => setSelectedOrigin(orig.id)}
                    >
                      {orig.label}
                    </button>
                  )
                })}
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Дополнительно</h3>
              <div className={styles.chipsRow}>
                {EXTRA_OPTIONS.map((extra) => {
                  const active = selectedExtras.includes(extra)
                  return (
                    <button
                      type="button"
                      key={extra}
                      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                      onClick={() => toggleExtra(extra)}
                    >
                      {extra}
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className={styles.footer}>
        <button
          type="button"
          className={`${styles.applyButton} ${offersCount === 0 ? styles.applyButtonDisabled : ''}`}
          onClick={offersCount === 0 ? undefined : handleApply}
          disabled={offersCount === 0}
        >
          {getOffersButtonText()}
        </button>
      </footer>

      <MobileFilterSheet
        type={activeFilterSheet}
        carSelectMode={carSelectMode}
        onToggleCarSelectMode={() =>
          setCarSelectMode((prev) => (prev === 'generation' ? 'body' : 'generation'))
        }
        selectedManufacturers={selectedManufacturers}
        onApplyManufacturers={(selected) => {
          setSelectedManufacturers(selected)
        }}
        onSelectManufacturer={(mfg) => {
          setSelectedManufacturers((prev) =>
            prev.includes(mfg) ? prev : [...prev, mfg]
          )
        }}
        onClose={() => setActiveFilterSheet(null)}
        onNavigateTo={(next) => setActiveFilterSheet(next)}
        facetBrands={facetsData?.brands}
        facetPartTypes={facetsData?.part_types}
      />
    </div>
  )
}

export default MobileFilters
