'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import styles from '../MobileModal.module.css'
import { useGetPartTypes, useSearchPartTypes, PartType } from '@/app/api/used_parts/part_types'
import { useGetCategories, Category } from '@/app/api/used_parts/categories'
import { useGetBrands, useSearchBrands, Brand } from '@/app/api/used_parts/brands'
import { useGetModels, useSearchModels, Model } from '@/app/api/used_parts/models'
import { useGetBodies, useInfiniteSearchBodies } from '@/app/api/used_parts/bodies'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface PartModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  handleApply: () => void
  highlightMatch: (text: string, query: string) => React.ReactNode
  capitalizeFirstLetter: (string: string) => string
}

interface Body {
  id: number
  code?: string
  name?: string
}

interface PartModalItem {
  id: number
  name: string
  code?: string
  category?: { id: number; slug: string }
  brand_id?: number
  model_id?: number
}

type Step = 'part' | 'brand' | 'model' | 'body'

const PartModal = ({
  isOpen,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  handleApply,
  highlightMatch,
  capitalizeFirstLetter
}: PartModalProps) => {
  const [currentStep, setCurrentStep] = useState<Step>('part')
  const { setStagedFilter, stagedFilters, initStagedFilters } = useFilterStore()

  const [selectedPart, setSelectedPart] = useState<PartType | null>(null)
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null)
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)
  const [selectedBody, setSelectedBody] = useState<Body | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        initStagedFilters()
        setCurrentStep('part')
        setSelectedPart(null)
        setSelectedBrand(null)
        setSelectedModel(null)
        setSelectedBody(null)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isOpen, initStagedFilters])

  const { data: categories = [] } = useGetCategories()

  const categoryId = useMemo(() => {
    const targetSlug = stagedFilters.categorySlug
    if (!targetSlug || categories.length === 0) return undefined

    const findCategory = (items: Category[]): Category | null => {
      for (const item of items) {
        if (item.slug === targetSlug) return item
        if (item.children) {
          const found = findCategory(item.children)
          if (found) return found
        }
      }
      return null
    }

    const targetCategory = findCategory(categories)
    return targetCategory?.id
  }, [categories, stagedFilters.categorySlug])

  const { data: initialParts, isFetching: isPartTypesInitialFetching } = useGetPartTypes(
    { category_id: categoryId },
    isOpen && currentStep === 'part' && !debouncedSearch
  )
  const { data: searchedParts, isFetching: isPartTypesSearchFetching } = useSearchPartTypes(
    { query: debouncedSearch, category_id: categoryId },
    isOpen && currentStep === 'part' && debouncedSearch.length > 0
  )

  const { data: initialBrands, isFetching: isBrandsInitialFetching } = useGetBrands(
    { part_type_id: selectedPart?.id || stagedFilters.partTypeId },
    isOpen && currentStep === 'brand' && !debouncedSearch
  )
  const { data: searchedBrands, isFetching: isBrandsSearchFetching } = useSearchBrands(
    {
      query: debouncedSearch,
      part_type_id: selectedPart?.id || stagedFilters.partTypeId
    },
    isOpen && currentStep === 'brand' && debouncedSearch.length > 0
  )

  const { data: modelsDataRaw, isFetching: isModelsFetching } = useGetModels(
    {
      brand_id: selectedBrand?.id,
      part_type_id: selectedPart?.id || stagedFilters.partTypeId
    },
    isOpen && currentStep === 'model' && !!selectedBrand && !debouncedSearch
  )
  const { data: searchedModels, isFetching: isModelsSearchFetching } = useSearchModels(
    {
      query: debouncedSearch,
      brand_id: selectedBrand?.id,
      part_type_id: selectedPart?.id || stagedFilters.partTypeId
    },
    isOpen && currentStep === 'model' && !!selectedBrand && debouncedSearch.length > 0
  )

  const { data: bodiesDataRaw, isFetching: isBodiesFetching } = useGetBodies(
    {
      brand_id: selectedBrand?.id,
      model_id: selectedModel?.id,
      part_type_id: selectedPart?.id || stagedFilters.partTypeId,
      page_size: 1000
    },
    isOpen && currentStep === 'body' && !!selectedModel && !debouncedSearch
  )

  const {
    data: infiniteBodiesData,
    fetchNextPage: fetchNextBodies,
    hasNextPage: hasNextBodies,
    isFetchingNextPage: isFetchingMoreBodies,
    isFetching: isBodiesSearchFetching
  } = useInfiniteSearchBodies(
    {
      query: debouncedSearch,
      brand_id: selectedBrand?.id,
      model_id: selectedModel?.id,
      part_type_id: selectedPart?.id || stagedFilters.partTypeId,
      page_size: 100
    },
    isOpen && currentStep === 'body' && !!selectedModel && debouncedSearch.length > 0
  )

  const isFetchingAny = useMemo(() => {
    if (currentStep === 'part') return isPartTypesInitialFetching || isPartTypesSearchFetching
    if (currentStep === 'brand') return isBrandsInitialFetching || isBrandsSearchFetching
    if (currentStep === 'model') return isModelsFetching || isModelsSearchFetching
    if (currentStep === 'body') return isBodiesFetching || isBodiesSearchFetching
    return false
  }, [currentStep, isPartTypesInitialFetching, isPartTypesSearchFetching, isBrandsInitialFetching, isBrandsSearchFetching, isModelsFetching, isModelsSearchFetching, isBodiesFetching, isBodiesSearchFetching])

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isFetchingAny || isTyping
  const showSpinner = useDelayedLoading(isFetchingAny, 500, isTyping)

  const currentData = useMemo(() => {
    const query = debouncedSearch.toLowerCase()
    let list: PartModalItem[] = []
    if (currentStep === 'part') {
      list = (debouncedSearch.length > 0 ? (searchedParts || []) : (initialParts || [])) as PartModalItem[]
      if (debouncedSearch.length > 0 && categoryId) {
        list = list.filter(p => p.category?.id === categoryId)
      }
    } else if (currentStep === 'brand') {
      list = (debouncedSearch.length > 0 ? (searchedBrands || []) : (initialBrands || [])) as PartModalItem[]
    } else if (currentStep === 'model') {
      list = (debouncedSearch.length > 0 ? (searchedModels || []) : (modelsDataRaw || [])) as PartModalItem[]
    } else if (currentStep === 'body') {
      list = (debouncedSearch.length > 0 ? (infiniteBodiesData?.pages.flatMap(page => page.items) || []) : (bodiesDataRaw?.items || [])) as unknown as PartModalItem[]
      list = list.map(b => ({ ...b, name: b.code?.toUpperCase() || '' }))
    }

    const prepared = list.map(item => ({
      ...item,
      name: item.name ? capitalizeFirstLetter(item.name) : (item.code ? item.code.toUpperCase() : '')
    }))

    if (!debouncedSearch) {
      return prepared
    }

    return prepared
      .sort((a, b) => {
        const aName = a.name.toLowerCase()
        const bName = b.name.toLowerCase()
        const aStarts = aName.startsWith(query)
        const bStarts = bName.startsWith(query)
        if (aStarts && !bStarts) return -1
        if (!aStarts && bStarts) return 1
        return aName.localeCompare(bName, 'ru')
      })
  }, [currentStep, debouncedSearch, searchedParts, initialParts, searchedBrands, initialBrands, searchedModels, modelsDataRaw, infiniteBodiesData, bodiesDataRaw, capitalizeFirstLetter, categoryId])

  const handleItemClick = (item: PartModalItem) => {
    if (currentStep === 'part') {
      setSelectedPart(item as PartType)
      setStagedFilter('partTypeId', item.id)
      setStagedFilter('partTypeSlug', slugify(item.name))
      setStagedFilter('partTypeName', item.name)
      if (item.category) {
        setStagedFilter('categoryId', item.category.id)
        setStagedFilter('categorySlug', item.category.slug)
      }
      setCurrentStep('brand')
      setSearchQuery('')
    } else if (currentStep === 'brand') {
      setSelectedBrand(item as Brand)
      setStagedFilter('brandId', item.id)
      setStagedFilter('brandSlug', slugify(item.name))
      setStagedFilter('brandName', item.name)
      setStagedFilter('modelId', undefined)
      setStagedFilter('modelSlug', undefined)
      setStagedFilter('modelName', undefined)
      setStagedFilter('bodyId', undefined)
      setStagedFilter('bodySlug', undefined)
      setStagedFilter('bodyName', undefined)
      setSelectedModel(null)
      setSelectedBody(null)
      setCurrentStep('model')
      setSearchQuery('')
    } else if (currentStep === 'model') {
      setSelectedModel(item as Model)
      setStagedFilter('modelId', item.id)
      setStagedFilter('modelSlug', slugify(item.name))
      setStagedFilter('modelName', item.name)
      setStagedFilter('bodyId', undefined)
      setStagedFilter('bodySlug', undefined)
      setStagedFilter('bodyName', undefined)
      setSelectedBody(null)
      setCurrentStep('body')
      setSearchQuery('')
    } else if (currentStep === 'body') {
      setSelectedBody(item as Body)
      setStagedFilter('bodyId', item.id)
      setStagedFilter('bodySlug', slugify(item.code || item.name))
      setStagedFilter('bodyName', item.code || item.name)
    }
  }

  const handleBreadcrumbClick = (step: Step) => {
    setCurrentStep(step)
    setSearchQuery('')
    if (step === 'part') {
      setSelectedPart(null)
      setSelectedBrand(null)
      setSelectedModel(null)
      setSelectedBody(null)
    } else if (step === 'brand') {
      setSelectedBrand(null)
      setSelectedModel(null)
      setSelectedBody(null)
    } else if (step === 'model') {
      setSelectedModel(null)
      setSelectedBody(null)
    }
  }

  useEffect(() => {
    if (currentStep !== 'body' || !debouncedSearch || !hasNextBodies || isFetchingMoreBodies) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextBodies()
        }
      },
      { threshold: 0.1 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [currentStep, debouncedSearch, hasNextBodies, isFetchingMoreBodies, fetchNextBodies])

  const stepTitle = useMemo(() => {
    if (currentStep === 'part') return 'Название запчасти'
    if (currentStep === 'brand') return 'Выберите марку'
    if (currentStep === 'model') return 'Выберите модель'
    if (currentStep === 'body') return 'Выберите кузов'
    return ''
  }, [currentStep])

  return (
    <>
      <div className={styles.title}>{stepTitle}</div>
      <div className={styles.searchContainer}>
        <input
          type="text"
          placeholder={currentStep === 'part' ? 'Найти запчасти' : 'Поиск...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        {showSpinner && <Spinner size={16} />}
      </div>

      <div className={styles.breadcrumbs}>
        {selectedPart && (
          <div className={styles.breadcrumb} onClick={() => handleBreadcrumbClick('part')}>
            {selectedPart.name}
          </div>
        )}
        {selectedBrand && (
          <div className={styles.breadcrumbWrapper}>
            {selectedPart && <div className={styles.dlya}>для</div>}
            <div className={styles.breadcrumb} onClick={() => handleBreadcrumbClick('brand')}>
              {selectedBrand.name}
            </div>
          </div>
        )}
        {selectedModel && (
          <div className={styles.breadcrumb} onClick={() => handleBreadcrumbClick('model')}>
            {selectedModel.name}
          </div>
        )}
        {selectedBody && (
          <div className={styles.breadcrumb} onClick={() => handleBreadcrumbClick('body')}>
            {selectedBody.name}
          </div>
        )}
      </div>

      <div className={styles.list}>
        {currentData.length > 0 ? (
          currentData.map((item, index) => (
            <div
              key={index}
              className={`${styles.listItem} ${(currentStep === 'part' && selectedPart?.id === item.id) ||
                (currentStep === 'brand' && selectedBrand?.id === item.id) ||
                (currentStep === 'model' && selectedModel?.id === item.id) ||
                (currentStep === 'body' && selectedBody?.id === item.id) ? styles.selected : ''
                }`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            {currentStep === 'part' ? 'Запчасть не найдена' :
              currentStep === 'brand' ? 'Марка не найдена' :
                currentStep === 'model' ? 'Модель не найдена' :
                  currentStep === 'body' ? 'Кузов не найден' : 'Ничего не найдено'}
          </div>
        ) : null}
        {currentStep === 'body' && debouncedSearch && hasNextBodies && (
          <div ref={sentinelRef} className={styles.spinnerWrapper}>
            <Spinner size={20} />
          </div>
        )}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} style={{ background: 'var(--blue-1)', color: '#fff' }} onClick={handleApply}>
          Показать
        </button>
      </div>
    </>
  )
}

export default PartModal
