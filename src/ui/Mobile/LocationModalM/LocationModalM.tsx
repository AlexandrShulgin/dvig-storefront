'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import styles from './LocationModal.module.css'
import { City, useGetCities, useSearchCities, useSearchExternalLocations, useCreateLocation, ExternalLocation, getLocationLabel, isLocalCity } from '@/app/api/geo/cities'
import { useDebounce } from '@/hooks/useDebounce'
import Spinner from '../../Spinner/Spinner'
import { CancelCircleIcon } from '@/ui/IconsV3/CancelCircleIcon'

interface LocationModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectCity: (city: City) => void
  selectedCity?: City | null
}

const highlightMatch = (text: string, query: string) => {
  if (!query.trim()) return text
  const trimmed = query.trim()
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  const parts = text.split(regex)

  return parts.map((part, index) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <span key={index} className={styles.highlightMatch}>
        {part}
      </span>
    ) : (
      part
    )
  )
}

const LocationModal = ({ isOpen, onClose, onSelectCity }: LocationModalProps) => {
  const [searchValue, setSearchValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [internalItems, setInternalItems] = useState<(City | ExternalLocation)[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedSearchValue = useDebounce(searchValue, 300)

  const { data: allCitiesData, isLoading: isCitiesInitialLoading } = useGetCities({ page_size: 100 }, isOpen && !debouncedSearchValue)
  const { data: searchResults, isFetching: isCitiesSearchLoading } = useSearchCities({ query: debouncedSearchValue }, isOpen && !!debouncedSearchValue)

  const showExternalSearch = isOpen && !!debouncedSearchValue && !isCitiesSearchLoading && (!searchResults || searchResults.length === 0)
  const { data: externalResults, isFetching: isExternalSearchLoading } = useSearchExternalLocations(debouncedSearchValue, showExternalSearch)

  const createLocationMutation = useCreateLocation()

  const isLoading = isCitiesInitialLoading || isCitiesSearchLoading || (showExternalSearch && isExternalSearchLoading) || createLocationMutation.isPending

  const popularCities = useMemo(() => {
    if (!allCitiesData?.items) return []
    return allCitiesData.items.slice(0, 20)
  }, [allCitiesData])

  const filteredItems = useMemo(() => {
    if (debouncedSearchValue.trim().length > 0) {
      if (searchResults && searchResults.length > 0) {
        return searchResults.slice(0, 20)
      } else if (externalResults && externalResults.length > 0) {
        return externalResults.slice(0, 20)
      } else {
        return []
      }
    } else {
      return popularCities
    }
  }, [debouncedSearchValue, popularCities, searchResults, externalResults])

  useEffect(() => {
    if (!isLoading || filteredItems.length > 0) {
      setTimeout(() => setInternalItems(filteredItems), 0)
    }
  }, [filteredItems, isLoading])

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setSearchValue(''), 0)
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleSelectItem = async (item: City | ExternalLocation) => {
    if (isLocalCity(item)) {
      onSelectCity(item)
    } else {
      try {
        const payloadData = item.data ?? item
        const newCity = await createLocationMutation.mutateAsync({ data: payloadData })
        onSelectCity(newCity)
      } catch (error) {
        console.error('Failed to create location:', error)
        return
      }
    }
    onClose()
  }

  if (!isOpen) return null

  const isSearching = searchValue.trim().length > 0

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <button 
            className={styles.backButton} 
            onClick={onClose}
            aria-label="Назад"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div 
            className={styles.searchWrapper}
            onClick={() => inputRef.current?.focus()}
          >
            <input
              ref={inputRef}
              type="text"
              className={styles.searchInput}
              placeholder="Найти город"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              autoFocus
            />
            {searchValue.length > 0 && (
              <button 
                className={styles.clearButton} 
                onClick={(e) => {
                  e.stopPropagation()
                  setSearchValue('')
                  inputRef.current?.focus()
                }}
                aria-label="Очистить"
              >
                <CancelCircleIcon size={20} />
              </button>
            )}
          </div>
        </header>

        <div className={styles.content}>
          {!isSearching && (
            <div className={styles.sectionTitle}>Популярные</div>
          )}

          <div className={`${styles.resultsList} ${isSearching ? styles.resultsListSearching : ''}`}>
            {isLoading && internalItems.length === 0 ? (
              <div className={styles.skeletonList}>
                {[140, 180, 120, 200, 160, 110, 170, 150].map((width, idx) => (
                  <div
                    key={idx}
                    className={searchValue.trim().length > 0 ? styles.resultItem : styles.popularItem}
                  >
                    <div
                      className={`${styles.itemSkeleton} ${styles.shimmer}`}
                      style={{ width: `${width}px` }}
                    />
                    {searchValue.trim().length > 0 && (
                      <div className={`${styles.regionSkeleton} ${styles.shimmer}`} />
                    )}
                  </div>
                ))}
              </div>
            ) : internalItems.length > 0 ? (
              internalItems.map((item, index) => {
                if (!item) return null
                const { name, region } = getLocationLabel(item)
                return (
                  <div
                    key={`city-${index}`}
                    className={isSearching ? styles.resultItem : styles.popularItem}
                    onClick={() => handleSelectItem(item)}
                  >
                    <div className={styles.itemName}>{highlightMatch(name, searchValue)}</div>
                    {isSearching && region && <div className={styles.itemRegion}>{region}</div>}
                  </div>
                )
              })
            ) : (
              searchValue.trim().length > 0 && !isLoading && (
                <div className={styles.noResults}>
                  Город не найден
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LocationModal
