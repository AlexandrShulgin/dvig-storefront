'use client'
import React, { useMemo, useEffect, useRef } from 'react'
import styles from '../MobileModal.module.css'
import { useGetBodies, useInfiniteSearchBodies, Body } from '@/app/api/used_parts/bodies'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface BodyFilterModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  highlightMatch: (text: string, query: string) => React.ReactNode
}

const BodyFilterModal = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  highlightMatch
}: BodyFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const sentinelRef = useRef<HTMLDivElement>(null)

  const { data: bodiesDataRaw, isFetching } = useGetBodies(
    {
      brand_id: stagedFilters.brandId,
      model_id: stagedFilters.modelId,
      part_type_id: stagedFilters.partTypeId,
      page_size: 100
    },
    isOpen && !debouncedSearch
  )

  const {
    data: infiniteBodiesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching: isSearchFetching
  } = useInfiniteSearchBodies(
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
  const isActuallyLoading = isFetching || isSearchFetching || isTyping
  const showSpinner = useDelayedLoading(isFetching || isSearchFetching, 500, isTyping)

  const currentData = useMemo(() => {
    const items = debouncedSearch.length > 0
      ? (infiniteBodiesData?.pages.flatMap(page => page.items) || [])
      : (bodiesDataRaw?.items || [])
    
    return items.map(b => ({
      ...b,
      name: b.code?.toUpperCase() || ''
    }))
  }, [debouncedSearch, bodiesDataRaw, infiniteBodiesData])

  useEffect(() => {
    if (!debouncedSearch || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [debouncedSearch, hasNextPage, isFetchingNextPage, fetchNextPage])

  const handleItemClick = (item: Body) => {
    setStagedFilter('bodyId', item.id)
    setStagedFilter('bodySlug', slugify(item.code || 'body'))
    setStagedFilter('bodyName', item.code?.toUpperCase())
    onClose()
  }

  return (
    <>
      <div className={styles.title}>Выберите кузов</div>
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
              className={`${styles.listItem} ${stagedFilters.bodyId === item.id ? styles.selected : ''}`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Кузов не найден
          </div>
        ) : null}
        {debouncedSearch && hasNextPage && (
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

export default BodyFilterModal
