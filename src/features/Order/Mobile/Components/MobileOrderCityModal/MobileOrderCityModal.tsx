'use client'
import React, { useState, useMemo } from 'react'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './MobileOrderCityModal.module.css'
import { useGetCities, useSearchCities } from '@/app/api/geo/cities'
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon'

interface CityItemData {
  name: string
  region: string
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (cityName: string) => void
  selectedCity: string
}

const MobileOrderCityModal = ({ isOpen, onClose, onSelect, selectedCity }: Props) => {
  const [searchValue, setSearchValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const debouncedSearch = searchValue.trim()
  const { data: allCitiesData, isLoading: isAllCitiesLoading } = useGetCities(
    { page_size: 100 },
    isOpen && !debouncedSearch
  )
  const { data: searchedCities, isLoading: isSearchCitiesLoading } = useSearchCities(
    { query: debouncedSearch },
    isOpen && Boolean(debouncedSearch)
  )

  const isLoading = debouncedSearch ? isSearchCitiesLoading : isAllCitiesLoading

  const filteredCities: CityItemData[] = useMemo(() => {
    if (debouncedSearch) {
      if (searchedCities && searchedCities.length > 0) {
        return searchedCities.map((c) => ({
          name: c.name,
          region: c.region?.name || 'Россия',
        }))
      }
      if (!isLoading && debouncedSearch.length > 1) {
        return [{ name: debouncedSearch, region: 'Вариант из поиска' }]
      }
      return []
    }

    if (allCitiesData?.items && allCitiesData.items.length > 0) {
      return allCitiesData.items.map((c) => ({
        name: c.name,
        region: c.region?.name || 'Россия',
      }))
    }

    return []
  }, [debouncedSearch, searchedCities, allCitiesData, isLoading])

  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Ваш город"
      variant="bottom-sheet"
    >
      <div className={`${styles.searchWrapper} ${isFocused ? styles.focused : ''}`}>
        <div className={styles.searchIcon}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="7.66634" cy="7.66634" r="6.33333" stroke={isFocused ? "#111827" : "#98A2B3"} strokeWidth="1.5" />
            <path d="M12.334 12.333L14.6673 14.6663" stroke={isFocused ? "#111827" : "#98A2B3"} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <input
          className={styles.searchInput}
          placeholder="Найти город"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {(isFocused || searchValue) && (
          <button className={styles.clearButton} onMouseDown={(e) => {
            e.preventDefault()
            setSearchValue('')
          }}>
            <CancelCircleIcon size={20} />
          </button>
        )}
      </div>

      <div className={styles.cityList}>
        {isLoading && filteredCities.length === 0 ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={`city-skel-${idx}`} className={styles.cityItem}>
              <div className={styles.cityInfo}>
                <div
                  className={`${styles.cityNameSkeleton} ${styles.shimmer}`}
                  style={{ width: `${100 + (idx % 3) * 30}px` }}
                />
                <div
                  className={`${styles.cityRegionSkeleton} ${styles.shimmer}`}
                  style={{ width: `${150 + (idx % 2) * 40}px` }}
                />
              </div>
            </div>
          ))
        ) : (
          filteredCities.map((city, idx) => (
            <div
              key={idx}
              className={styles.cityItem}
              onClick={() => {
                onSelect(city.name)
                onClose()
              }}
            >
              <div className={styles.cityInfo}>
                <div className={styles.cityName}>{city.name}</div>
                <div className={styles.cityRegion}>{city.region}</div>
              </div>
              {selectedCity === city.name && (
                <div className={styles.checkIcon}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.5 9L6 12.5L14 4.5" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </ModalV2>
  )
}

export default MobileOrderCityModal
