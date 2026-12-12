'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import styles from '../MobileModal.module.css'
import { useGetBrands, useSearchBrands, Brand } from '@/app/api/used_parts/brands'
import { useGetModels, useSearchModels, Model } from '@/app/api/used_parts/models'
import { useGetBodies, useInfiniteSearchBodies } from '@/app/api/used_parts/bodies'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface AutoModalProps {
  isOpen: boolean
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

interface AutoModalItem {
  id: number
  name: string
  code?: string
  brand_id?: number
  model_id?: number
}

type Step = 'brand' | 'model' | 'body'

const AutoModal = ({
  isOpen,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  handleApply,
  highlightMatch,
  capitalizeFirstLetter
}: AutoModalProps) => {
  const [currentStep, setCurrentStep] = useState<Step>('brand')
  const { setStagedFilter, stagedFilters, initStagedFilters } = useFilterStore()

  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null)
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)
  const [selectedBody, setSelectedBody] = useState<Body | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        initStagedFilters()
        setCurrentStep('brand')
        setSelectedBrand(null)
        setSelectedModel(null)
        setSelectedBody(null)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isOpen, initStagedFilters])

  const { data: initialBrands, isFetching: isBrandsInitialFetching } = useGetBrands(
    { part_type_id: stagedFilters.partTypeId },
    isOpen && currentStep === 'brand' && !debouncedSearch
  )
  const { data: searchedBrands, isFetching: isBrandsSearchFetching } = useSearchBrands(
    {
      query: debouncedSearch,
      part_type_id: stagedFilters.partTypeId
    },
    isOpen && currentStep === 'brand' && debouncedSearch.length > 0
  )

  const { data: modelsDataRaw, isFetching: isModelsFetching } = useGetModels(
    {
      brand_id: selectedBrand?.id,
      part_type_id: stagedFilters.partTypeId
    },
    isOpen && currentStep === 'model' && !!selectedBrand && !debouncedSearch
  )
  const { data: searchedModels, isFetching: isModelsSearchFetching } = useSearchModels(
    {
      query: debouncedSearch,
      brand_id: selectedBrand?.id,
      part_type_id: stagedFilters.partTypeId
    },
    isOpen && currentStep === 'model' && !!selectedBrand && debouncedSearch.length > 0
  )

  const { data: bodiesDataRaw, isFetching: isBodiesFetching } = useGetBodies(
    {
      brand_id: selectedBrand?.id,
      model_id: selectedModel?.id,
      part_type_id: stagedFilters.partTypeId,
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
      part_type_id: stagedFilters.partTypeId,
      page_size: 100
    },
    isOpen && currentStep === 'body' && !!selectedModel && debouncedSearch.length > 0
  )

  const isFetchingAny = useMemo(() => {
    if (currentStep === 'brand') return isBrandsInitialFetching || isBrandsSearchFetching
    if (currentStep === 'model') return isModelsFetching || isModelsSearchFetching
    if (currentStep === 'body') return isBodiesFetching || isBodiesSearchFetching
    return false
  }, [currentStep, isBrandsInitialFetching, isBrandsSearchFetching, isModelsFetching, isModelsSearchFetching, isBodiesFetching, isBodiesSearchFetching])

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isFetchingAny || isTyping
  const showSpinner = useDelayedLoading(isFetchingAny, 500, isTyping)

  const currentData = useMemo(() => {
    const query = debouncedSearch.toLowerCase()
    let list: AutoModalItem[] = []
    if (currentStep === 'brand') {
      list = (debouncedSearch.length > 0 ? (searchedBrands || []) : (initialBrands || [])) as AutoModalItem[]
    } else if (currentStep === 'model') {
      list = (debouncedSearch.length > 0 ? (searchedModels || []) : (modelsDataRaw || [])) as AutoModalItem[]
    } else if (currentStep === 'body') {
      list = (debouncedSearch.length > 0
        ? (infiniteBodiesData?.pages.flatMap(page => page.items) || [])
        : (bodiesDataRaw?.items || [])) as unknown as AutoModalItem[]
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
  }, [currentStep, debouncedSearch, searchedBrands, initialBrands, searchedModels, modelsDataRaw, infiniteBodiesData, bodiesDataRaw, capitalizeFirstLetter])

  const handleItemClick = (item: AutoModalItem) => {
    if (currentStep === 'brand') {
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
    if (step === 'brand') {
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
          placeholder="Поиск..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        {showSpinner && <Spinner size={16} />}
      </div>

      <div className={styles.breadcrumbs}>
        {selectedBrand && (
          <div className={styles.breadcrumb} onClick={() => handleBreadcrumbClick('brand')}>
            {selectedBrand.name}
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
              className={`${styles.listItem} ${(currentStep === 'brand' && selectedBrand?.id === item.id) ||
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
            {currentStep === 'brand' ? 'Марка не найдена' :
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

export default AutoModal
