'use client'

import React, { useMemo, useEffect } from 'react'
import styles from '../MobileModal.module.css'
import { useGetPartTypes, useSearchPartTypes, PartType } from '@/app/api/used_parts/part_types'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  handleApply: () => void
  highlightMatch: (text: string, query: string) => React.ReactNode
  capitalizeFirstLetter: (string: string) => string
}

const SearchModal = ({
  isOpen,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  handleApply,
  highlightMatch,
  capitalizeFirstLetter
}: SearchModalProps) => {
  const { stagedFilters, setStagedFilter, initStagedFilters } = useFilterStore()

  useEffect(() => {
    if (isOpen) {
      initStagedFilters()
    }
  }, [isOpen, initStagedFilters])



  const { data: initialParts, isFetching: isPartTypesInitialFetching } = useGetPartTypes({}, isOpen && !debouncedSearch)
  const { data: searchedParts, isFetching: isPartTypesSearchFetching } = useSearchPartTypes(
    { query: debouncedSearch },
    isOpen && debouncedSearch.length > 0
  )

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isPartTypesInitialFetching || isPartTypesSearchFetching || isTyping
  const showSpinner = useDelayedLoading(isPartTypesInitialFetching || isPartTypesSearchFetching, 500, isTyping)

  const currentData = useMemo(() => {
    const list = (debouncedSearch.length > 0 ? (searchedParts || []) : (initialParts || []))
      .map(item => ({
        ...item,
        name: item.name ? capitalizeFirstLetter(item.name) : ''
      }))

    if (!debouncedSearch) {
      return list
    }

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
  }, [debouncedSearch, searchedParts, initialParts, capitalizeFirstLetter])

  const handleItemClick = (item: PartType) => {
    setStagedFilter('partTypeId', item.id)
    setStagedFilter('partTypeSlug', slugify(item.name))
    setStagedFilter('partTypeName', item.name)
    if (item.category) {
      setStagedFilter('categoryId', item.category.id)
      setStagedFilter('categorySlug', item.category.slug)
    }
  }

  return (
    <>
      <div className={styles.title}>Поиск запчасти</div>
      <div className={styles.searchContainer}>
        <input
          type="text"
          placeholder="Найти запчасти"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        {showSpinner && <Spinner size={16} />}
      </div>

      <div className={styles.list}>
        {currentData.length > 0 ? (
          currentData.map((item, index) => (
            <div
              key={index}
              className={`${styles.listItem} ${stagedFilters.partTypeId === item.id ? styles.selected : ''}`}
              onClick={() => handleItemClick(item)}
            >
              {highlightMatch(item.name || '', searchQuery)}
            </div>
          ))
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Запчасть не найдена
          </div>
        ) : null}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} style={{ background: 'var(--blue-1)', color: '#fff' }} onClick={handleApply}>
          Показать
        </button>
      </div>
    </>
  )
}

export default SearchModal
