'use client'
import React, { useMemo } from 'react'
import styles from '../MobileModal.module.css'
import { useGetBrands, useSearchBrands, Brand } from '@/app/api/used_parts/brands'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface BrandFilterModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  highlightMatch: (text: string, query: string) => React.ReactNode
  capitalizeFirstLetter: (string: string) => string
}

const BrandFilterModal = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  highlightMatch,
  capitalizeFirstLetter
}: BrandFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()

  const { data: brandsDataRaw, isFetching } = useGetBrands(
    { part_type_id: stagedFilters.partTypeId },
    isOpen && !debouncedSearch
  )
  const { data: searchedBrands, isFetching: isSearchFetching } = useSearchBrands(
    { query: debouncedSearch, part_type_id: stagedFilters.partTypeId },
    isOpen && !!debouncedSearch
  )

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isFetching || isSearchFetching || isTyping
  const showSpinner = useDelayedLoading(isFetching || isSearchFetching, 500, isTyping)

  const currentData = useMemo(() => {
    const list = (debouncedSearch ? (searchedBrands || []) : (brandsDataRaw || [])).map(item => ({
      ...item,
      name: item.name ? capitalizeFirstLetter(item.name) : ''
    }))

    if (!debouncedSearch) return list

    const query = debouncedSearch.toLowerCase()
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
  }, [debouncedSearch, brandsDataRaw, searchedBrands, capitalizeFirstLetter])

  const handleItemClick = (item: Brand) => {
    setStagedFilter('brandId', item.id)
    setStagedFilter('brandSlug', slugify(item.name))
    setStagedFilter('brandName', item.name)
    setStagedFilter('modelId', undefined)
    setStagedFilter('modelSlug', undefined)
    setStagedFilter('modelName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodySlug', undefined)
    setStagedFilter('bodyName', undefined)
    onClose()
  }

  return (
    <>
      <div className={styles.title}>Выберите марку</div>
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
              className={`${styles.listItem} ${stagedFilters.brandId === item.id ? styles.selected : ''}`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Марка не найдена
          </div>
        ) : null}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} style={{ background: '#F9FAFB', color: '#374151' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </>
  )
}

export default BrandFilterModal
