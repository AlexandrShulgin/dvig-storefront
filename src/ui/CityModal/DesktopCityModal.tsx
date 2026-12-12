'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import styles from './DesktopCityModal.module.css'
import {
  City,
  useGetCities,
  useSearchCities,
  useSearchExternalLocations,
  useCreateLocation,
  ExternalLocation,
  getLocationLabel,
  isLocalCity,
} from '@/app/api/geo/cities'
import { useDebounce } from '@/hooks/useDebounce'
import { useModalAnimation } from '@/hooks/useModalAnimation'

interface DesktopCityModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectCity: (city: City) => void
  selectedCity?: City | null
}

const CloseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M11 1L1 11M1 1L11 11"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="9.16667" cy="9.16667" r="6.66667" stroke="#7A8580" strokeWidth="1.75" />
    <path d="M14.1667 14.1667L17.5 17.5" stroke="#7A8580" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
)

const CancelCircleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="9" cy="9" r="7.5" fill="#7A8580" stroke="#7A8580" strokeWidth="1.5" />
    <path
      d="M6.75 6.75L11.25 11.25M11.25 6.75L6.75 11.25"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.5 5L12.5 10L7.5 15"
      stroke="#7A8580"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const highlightMatch = (text: string, query: string) => {
  if (!query.trim()) return text
  const trimmed = query.trim()
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  const parts = text.split(regex)

  return parts.map((part, index) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <span key={index} className={styles.highlight}>
        {part}
      </span>
    ) : (
      part
    )
  )
}

export default function DesktopCityModal({
  isOpen,
  onClose,
  onSelectCity,
  selectedCity,
}: DesktopCityModalProps) {
  const [searchValue, setSearchValue] = useState('')
  const [mounted, setMounted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedSearchValue = useDebounce(searchValue, 300)

  const { data: allCitiesData, isLoading: isCitiesInitialLoading } = useGetCities(
    { page_size: 100 },
    isOpen && !debouncedSearchValue
  )
  const { data: searchResults, isFetching: isCitiesSearchLoading } = useSearchCities(
    { query: debouncedSearchValue },
    isOpen && !!debouncedSearchValue
  )

  const showExternalSearch =
    isOpen &&
    !!debouncedSearchValue &&
    !isCitiesSearchLoading &&
    (!searchResults || searchResults.length === 0)

  const { data: externalResults, isFetching: isExternalSearchLoading } = useSearchExternalLocations(
    debouncedSearchValue,
    showExternalSearch
  )

  const createLocationMutation = useCreateLocation()

  const isLoading =
    isCitiesInitialLoading ||
    isCitiesSearchLoading ||
    (showExternalSearch && isExternalSearchLoading) ||
    createLocationMutation.isPending

  const popularCities = useMemo(() => {
    if (!allCitiesData?.items) return []
    return allCitiesData.items.slice(0, 30)
  }, [allCitiesData])

  const filteredItems = useMemo(() => {
    if (debouncedSearchValue.trim().length > 0) {
      if (searchResults && searchResults.length > 0) {
        return searchResults.slice(0, 30)
      } else if (externalResults && externalResults.length > 0) {
        return externalResults.slice(0, 30)
      } else {
        return []
      }
    } else {
      return popularCities
    }
  }, [debouncedSearchValue, popularCities, searchResults, externalResults])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      setSearchValue('')
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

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

  const { isRendered, isClosing } = useModalAnimation(isOpen)

  if (!isRendered || !mounted) return null

  const isSearching = searchValue.trim().length > 0

  return createPortal(
    <div
      className={`${styles.backdrop} ${isClosing ? styles.closing : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className={`${styles.modalWrapper} ${isClosing ? styles.closing : ''}`} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CloseIcon />
        </button>

        <div className={styles.modalCard}>
          <h2 className={styles.title}>Выберите ваш город</h2>

          <div className={styles.contentWrapper}>
            <div
              className={styles.searchWrapper}
              onClick={() => inputRef.current?.focus()}
            >
              <div className={styles.searchIcon}>
                <SearchIcon />
              </div>
              <input
                ref={inputRef}
                type="text"
                className={styles.searchInput}
                placeholder="Найти город"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
              {searchValue.length > 0 && (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSearchValue('')
                    inputRef.current?.focus()
                  }}
                  aria-label="Очистить"
                >
                  <CancelCircleIcon />
                </button>
              )}
            </div>

            <div className={styles.listContainer}>
              {isLoading && filteredItems.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[120, 160, 140, 190, 150, 130, 170, 110].map((width, idx) => (
                    <div
                      key={idx}
                      className={isSearching ? styles.skeletonItemSearch : styles.skeletonItem}
                    >
                      <div className={styles.skeletonBar} style={{ width: `${width}px` }} />
                    </div>
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className={styles.emptyState}>Город не найден</div>
              ) : isSearching ? (
                filteredItems.map((item, idx) => {
                  const { name, region } = getLocationLabel(item)
                  return (
                    <button
                      key={'id' in item ? (item as City).id : `search-${idx}`}
                      type="button"
                      className={styles.searchItem}
                      onClick={() => handleSelectItem(item)}
                    >
                      <div className={styles.itemCol}>
                        <span className={styles.itemCityName}>{highlightMatch(name, searchValue)}</span>
                        {region && <span className={styles.itemRegionName}>{region}</span>}
                      </div>
                      <div className={styles.itemArrow}>
                        <ChevronRightIcon />
                      </div>
                    </button>
                  )
                })
              ) : (
                filteredItems.map((item, idx) => {
                  const city = item as City
                  return (
                    <button
                      key={city.id !== undefined ? city.id : `city-${idx}`}
                      type="button"
                      className={styles.popularItem}
                      onClick={() => handleSelectItem(city)}
                    >
                      <span>{city.name}</span>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
