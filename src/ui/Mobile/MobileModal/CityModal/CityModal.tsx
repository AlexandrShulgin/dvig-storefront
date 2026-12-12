'use client'

import React from 'react'
import styles from '../MobileModal.module.css'
import { City, useSearchCities, useGetCities, useSearchExternalLocations, useCreateLocation, ExternalLocation } from '@/app/api/geo/cities'
import Spinner from '@/ui/Spinner/Spinner'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'
import { useLocation } from '@/hooks/useLocation'

interface CityModalProps {
  isOpen: boolean
  onClose: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  debouncedSearch: string
  highlightMatch: (text: string, query: string) => React.ReactNode
  onSelectCity?: (city: City) => void
}



const CityModal = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  debouncedSearch,
  highlightMatch,
  onSelectCity
}: CityModalProps) => {
  const { data: allCitiesData, isFetching: isCitiesInitialFetching } = useGetCities({ page_size: 100 }, isOpen && !debouncedSearch)
  const { data: searchResultsCities, isFetching: isCitiesSearchFetching } = useSearchCities(
    { query: debouncedSearch },
    isOpen && !!debouncedSearch
  )

  const showExternalSearch = isOpen && !!debouncedSearch && !isCitiesSearchFetching && (!searchResultsCities || searchResultsCities.length === 0)
  const { data: externalResults, isFetching: isExternalSearchLoading } = useSearchExternalLocations(debouncedSearch, showExternalSearch)

  const createLocationMutation = useCreateLocation()
  const { changeCity } = useLocation()

  const isTyping = searchQuery !== debouncedSearch
  const isActuallyLoading = isCitiesInitialFetching ||
    isCitiesSearchFetching ||
    (showExternalSearch && isExternalSearchLoading) ||
    createLocationMutation.isPending ||
    isTyping

  const showSpinner = useDelayedLoading(
    isCitiesInitialFetching ||
    isCitiesSearchFetching ||
    (showExternalSearch && isExternalSearchLoading) ||
    createLocationMutation.isPending,
    500,
    isTyping
  )

  const currentData = React.useMemo(() => {
    if (debouncedSearch) {
      if (searchResultsCities && searchResultsCities.length > 0) {
        const query = debouncedSearch.toLowerCase()
        return [...searchResultsCities].sort((a, b) => {
          const aName = a.name.toLowerCase()
          const bName = b.name.toLowerCase()
          const aStarts = aName.startsWith(query)
          const bStarts = bName.startsWith(query)
          if (aStarts && !bStarts) return -1
          if (!aStarts && bStarts) return 1
          return aName.localeCompare(bName, 'ru')
        })
      }

      if (externalResults && externalResults.length > 0) {
        return externalResults
      }

      return []
    }
    const items = allCitiesData?.items || []
    return items.slice(0, 10)
  }, [debouncedSearch, allCitiesData, searchResultsCities, externalResults])

  const handleItemClick = async (item: City | ExternalLocation) => {
    if ('id' in item) {
      if (onSelectCity) {
        onSelectCity(item)
      } else {
        changeCity(item)
      }
    } else {
      try {
        const newCity = await createLocationMutation.mutateAsync({ data: item.data ?? item })
        if (onSelectCity) {
          onSelectCity(newCity)
        } else {
          changeCity(newCity)
        }
      } catch (e) {
        console.error('Failed to create location', e)
        return
      }
    }
    onClose()
  }

  return (
    <>
      <div className={styles.title}>Выберите город</div>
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
        {currentData.length > 0 ? (
          currentData.map((item, index) => {
            const name = 'id' in item ? item.name : item.value
            const key = 'id' in item ? item.id : `ext-${index}`
            return (
              <div
                key={key}
                className={styles.listItem}
                onClick={() => handleItemClick(item)}
              >
                {highlightMatch(name || '', searchQuery)}
              </div>
            )
          })
        ) : !isActuallyLoading && searchQuery.trim() !== '' && searchQuery === debouncedSearch ? (
          <div className={styles.listItem} style={{ borderBottom: '0.5px solid #D1D5DB' }}>
            Город не найден
          </div>
        ) : null}
      </div>

      <div className={styles.closeContainer}>
        <button className={styles.closeButton} onClick={onClose}>
          Закрыть
        </button>
      </div>
    </>
  )
}

export default CityModal
