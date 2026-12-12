'use client'

import React, { useMemo, useEffect, useRef } from 'react'
import styles from '../MobileModal.module.css'
import { useGetEngines, useInfiniteSearchEngines, Engine } from '@/app/api/used_parts/engines'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface EngineFilterModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  highlightMatch: (text: string, query: string) => React.ReactNode
}

const EngineFilterModal = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  highlightMatch
}: EngineFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()

  useEffect(() => {
  }, [isOpen])
  const sentinelRef = useRef<HTMLDivElement>(null)



  const { data: enginesDataRaw, isFetching: isEnginesFetching } = useGetEngines(
    {
      brand_id: stagedFilters.brandId,
      model_id: stagedFilters.modelId,
      part_type_id: stagedFilters.partTypeId,
      page_size: 100
    },
    isOpen && !debouncedSearch
  )

  const {
    data: infiniteEnginesData,
    fetchNextPage: fetchNextEngines,
    hasNextPage: hasNextEngines,
    isFetchingNextPage: isFetchingMoreEngines,
    isFetching: isEnginesSearchFetching
  } = useInfiniteSearchEngines(
    {
      query: debouncedSearch,
      brand_id: stagedFilters.brandId,
      model_id: stagedFilters.modelId,
      part_type_id: stagedFilters.partTypeId,
      page_size: 100
    },
    isOpen && debouncedSearch.length > 0
  )

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isEnginesFetching || isEnginesSearchFetching || isTyping
  const showSpinner = useDelayedLoading(isEnginesFetching || isEnginesSearchFetching, 500, isTyping)

  const currentData = useMemo(() => {
    const query = debouncedSearch.toLowerCase()
    const items = debouncedSearch.length > 0
      ? (infiniteEnginesData?.pages.flatMap(page => page.items) || [])
      : (enginesDataRaw?.items || [])
    const list = items.map(e => ({ ...e, name: e.code?.toUpperCase() || '' }))

    if (!debouncedSearch) {
      return list
    }

    return list
      .sort((a, b) => {
        const aName = a.name.toLowerCase()
        const bName = b.name.toLowerCase()
        const aStarts = aName.startsWith(query)
        const bStarts = bName.startsWith(query)
        if (aStarts && !bStarts) return -1
        if (!aStarts && bStarts) return 1
        return aName.localeCompare(bName, 'ru')
      })
  }, [debouncedSearch, enginesDataRaw, infiniteEnginesData])

  const handleItemClick = (item: Engine) => {
    setStagedFilter('engineId', item.id)
    setStagedFilter('engineSlug', slugify(item.code))
    setStagedFilter('engineName', item.code)
    onClose()
  }

  useEffect(() => {
    if (!debouncedSearch || !hasNextEngines || isFetchingMoreEngines) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextEngines()
        }
      },
      { threshold: 0.1 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [debouncedSearch, hasNextEngines, isFetchingMoreEngines, fetchNextEngines])

  return (
    <>
      <div className={styles.title}>Выберите двигатель</div>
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

      <div className={styles.list}>
        {isActuallyLoading && currentData.length === 0 ? (
          Array.from({ length: 8 }).map((_, idx) => (
            <div key={`skel-${idx}`} className={styles.listItem}>
              <div
                className={`${styles.listItemSkeleton} ${styles.shimmer}`}
                style={{ width: `${100 + (idx % 4) * 35}px` }}
              />
            </div>
          ))
        ) : currentData.length > 0 ? (
          currentData.map((item, index) => (
            <div
              key={index}
              className={`${styles.listItem} ${stagedFilters.engineId === item.id ? styles.selected : ''}`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Ничего не найдено
          </div>
        ) : null}
        {debouncedSearch && hasNextEngines && (
          <div ref={sentinelRef} className={styles.spinnerWrapper}>
            <Spinner size={20} />
          </div>
        )}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} style={{ background: '#F9FAFB', color: '#374151' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </>
  )
}

export default EngineFilterModal
