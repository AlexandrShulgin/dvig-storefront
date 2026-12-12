'use client'

import React, { useMemo } from 'react'
import styles from '../MobileModal.module.css'
import { useGetModels, Model } from '@/app/api/used_parts/models'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface ModelFilterModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  highlightMatch: (text: string, query: string) => React.ReactNode
  capitalizeFirstLetter: (string: string) => string
}

const ModelFilterModal = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  highlightMatch,
  capitalizeFirstLetter
}: ModelFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()



  const { data: modelsDataRaw, isFetching } = useGetModels(
    { brand_id: stagedFilters.brandId, part_type_id: stagedFilters.partTypeId },
    isOpen && !!stagedFilters.brandId
  )

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isFetching || isTyping
  const showSpinner = useDelayedLoading(isFetching, 500, isTyping)

  const currentData = useMemo(() => {
    const list = (modelsDataRaw || []).map(item => ({
      ...item,
      name: item.name ? capitalizeFirstLetter(item.name) : ''
    }))

    if (!debouncedSearch) {
      return list
    }

    const query = debouncedSearch.toLowerCase()
    return list
      .filter(item => item.name.toLowerCase().includes(query))
      .sort((a, b) => {
        const aName = a.name.toLowerCase()
        const bName = b.name.toLowerCase()
        const aStarts = aName.startsWith(query)
        const bStarts = bName.startsWith(query)
        if (aStarts && !bStarts) return -1
        if (!aStarts && bStarts) return 1
        return aName.localeCompare(bName, 'ru')
      })
  }, [debouncedSearch, modelsDataRaw, capitalizeFirstLetter])

  const handleItemClick = (item: Model) => {
    setStagedFilter('modelId', item.id)
    setStagedFilter('modelSlug', slugify(item.name))
    setStagedFilter('modelName', item.name)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodySlug', undefined)
    setStagedFilter('bodyName', undefined)
    onClose()
  }

  return (
    <>
      <div className={styles.title}>Выберите модель</div>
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
              className={`${styles.listItem} ${stagedFilters.modelId === item.id ? styles.selected : ''}`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Модель не найдена
          </div>
        ) : null}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} style={{ background: 'var(--blue-1)', color: '#fff' }} onClick={onClose}>
          Выбрать
        </button>
      </div>
    </>
  )
}

export default ModelFilterModal
