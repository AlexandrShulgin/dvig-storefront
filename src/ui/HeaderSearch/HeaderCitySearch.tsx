'use client'

import React, { useRef, useEffect, useMemo, useState } from 'react'
import styles from './HeaderCitySearch.module.css'
import HeaderGeoIcon from '../IconsV2/Desktop/HeaderGeoIcon'
import { City, useGetCities, useSearchCities, useSearchExternalLocations, useCreateLocation, ExternalLocation, getLocationLabel, isLocalCity } from '@/app/api/geo/cities'
import { useAppStore } from '@/store/appStore'
import { useLocation } from '@/hooks/useLocation'
import { useDebounce } from '@/hooks/useDebounce'
import HeaderSearchArrow from '../IconsV2/Desktop/HeaderSearchArrow'
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon'

const cleanCityName = (name: string) => {
  if (!name) return ''
  return name.replace(/^(г\.?\s+)/i, '')
}



const HeaderCitySearch = () => {
  const citySearchQuery = useAppStore((state) => state.citySearchQuery)
  const setCitySearchQuery = useAppStore((state) => state.setCitySearchQuery)
  const closeLocationModal = useAppStore((state) => state.closeLocationModal)
  const setCitySearchLoading = useAppStore((state) => state.setCitySearchLoading)
  const setHasCityResults = useAppStore((state) => state.setHasCityResults)
  const setCityResultsCount = useAppStore((state) => state.setCityResultsCount)

  const { changeCity, selectedCity } = useLocation()
  const [isAnimating, setIsAnimating] = useState(true)

  const debouncedSearch = useDebounce(citySearchQuery, 300)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
    const timer = setTimeout(() => setIsAnimating(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const { data: allCitiesData, isLoading: isInitialLoading } = useGetCities({ page_size: 100 })
  const { data: searchResults, isFetching: isSearchLoading } = useSearchCities({ query: debouncedSearch }, !!debouncedSearch)

  const showExternalSearch = !!debouncedSearch && !isSearchLoading && (!searchResults || searchResults.length === 0)
  const { data: externalResults, isFetching: isExternalSearchLoading } = useSearchExternalLocations(debouncedSearch, showExternalSearch)

  const createLocationMutation = useCreateLocation()

  const isLoading = isInitialLoading || isSearchLoading || (showExternalSearch && isExternalSearchLoading) || createLocationMutation.isPending

  useEffect(() => {
    if (citySearchQuery.trim().length > 0) {
      setCitySearchLoading(isLoading)
    } else {
      setCitySearchLoading(false)
    }
  }, [isLoading, citySearchQuery, setCitySearchLoading])

  const popularCities = useMemo(() => {
    if (!allCitiesData?.items) return []
    return allCitiesData.items.slice(0, 10)
  }, [allCitiesData])

  const displayCities = useMemo(() => {
    if (!citySearchQuery) return popularCities

    if (searchResults && searchResults.length > 0) {
      return [...searchResults]
        .sort((a, b) => {
          const aName = a.name.toLowerCase()
          const bName = b.name.toLowerCase()
          const q = citySearchQuery.toLowerCase()
          const aStarts = aName.startsWith(q)
          const bStarts = bName.startsWith(q)

          if (aStarts && !bStarts) return -1
          if (!aStarts && bStarts) return 1
          return aName.localeCompare(bName)
        })
        .slice(0, 10)
    }

    if (externalResults && externalResults.length > 0) {
      return externalResults.slice(0, 10)
    }

    return []
  }, [popularCities, searchResults, externalResults, citySearchQuery])

  useEffect(() => {
    if (citySearchQuery.trim().length > 0) {
      if (!isLoading) {
        setHasCityResults(displayCities.length > 0)
        setCityResultsCount(displayCities.length)
      }
    } else {
      setHasCityResults(true)
      setCityResultsCount(0)
    }
  }, [displayCities, citySearchQuery, setHasCityResults, setCityResultsCount, isLoading])

  const handleSelect = async (item: City | ExternalLocation) => {
    if (isLocalCity(item)) {
      changeCity(item)
      closeLocationModal()
    } else {
      try {
        const payloadData = item.data ?? item
        const newCity = await createLocationMutation.mutateAsync({ data: payloadData })
        changeCity(newCity, { syncServer: false })
        closeLocationModal()
      } catch (error) {
        console.error('Failed to create location:', error)
      }
    }
  }

  const handleClear = () => {
    setCitySearchQuery('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  return (
    <div className={styles.headerSearchContainer}>
      <div className={`${styles.topBar} ${isAnimating ? styles.isAnimating : ''}`}>
        <button className={styles.backButton} onClick={() => closeLocationModal()}>
          <HeaderSearchArrow />
        </button>

        <div className={styles.separator} />

        <div className={styles.searchIconLeft}>
          <HeaderGeoIcon color="#111827" />
        </div>

        <div className={styles.inputWrapper}>
          <input
            ref={inputRef}
            className={styles.headerSearch}
            placeholder="Город или населённый пункт"
            value={citySearchQuery}
            onChange={(e) => setCitySearchQuery(e.target.value)}
            autoComplete="off"
          />
          {isAnimating && (
            <span className={styles.partsPlaceholder}>Найти запчасти</span>
          )}
          {isAnimating && !citySearchQuery && (
            <span className={styles.slidingCityText}>
              <span className={styles.cityText}>{selectedCity?.name || 'Выбрать город'}</span>
              <span className={styles.placeholderText}>Город или населённый пункт</span>
            </span>
          )}
        </div>

        {citySearchQuery.length > 0 && (
          <button className={styles.clearButton} onClick={handleClear}>
            <CancelCircleIcon size={20} />
          </button>
        )}
      </div>

      <div className={styles.searchResultsArea}>
        {citySearchQuery.trim().length === 0 ? (
          <div className={styles.historySection}>
            <div className={styles.sectionTitle}>Популярные города</div>
            <div className={styles.resultsList}>
              {popularCities.map((item) => (
                <div key={item.id} className={styles.resultItem} onClick={() => handleSelect(item)}>
                  <div className={styles.itemClickArea}>
                    <span className={styles.itemName}>{item.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.resultsSection}>
            {displayCities.length > 0 ? (
              <div className={styles.resultsList}>
                {displayCities.map((item, index) => {
                  if (!item) return null
                  const { name: rawName, region: subContent } = getLocationLabel(item)
                  const name = cleanCityName(rawName)
                  return (
                    <div key={`city-${index}`} className={styles.resultItem} onClick={() => handleSelect(item)}>
                      <div className={styles.itemClickArea}>
                        <span className={styles.itemName}>{name}</span>
                        {subContent && <span className={styles.itemSubName}>{subContent}</span>}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className={styles.noResults}>Ничего не найдено</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default HeaderCitySearch
