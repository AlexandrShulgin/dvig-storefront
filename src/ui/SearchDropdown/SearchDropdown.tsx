'use client'

import React, { useState, useRef, useEffect } from 'react'
import styles from './SearchDropdown.module.css'
import Search from '../icons/Search'
import { useDebounce } from '@/hooks/useDebounce'
import { useDelayedLoading } from '@/hooks/useDelayedLoading'
import Spinner from '../Spinner/Spinner'
import CatalogChevron from '../IconsV2/Desktop/CatalogChevron'

export interface DropdownItem {
  id: number | string
  name: string
}

interface SearchDropdownProps {
  data: (string | DropdownItem)[]
  type: 'search' | 'filter' | 'body'
  placeholder?: string
  disabled?: boolean
  value?: string
  onSelect?: (item: string | DropdownItem) => void
  onInputChange?: (value: string) => void
  onLoadMore?: () => void
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  isLoading?: boolean
  limit?: number
  noResultsMessage?: string
  hasArrow?: boolean
  openImmidiate?: boolean
  disableLocalFilter?: boolean
  className?: string
  style?: React.CSSProperties
}

const SearchDropdown: React.FC<SearchDropdownProps> = ({
  data,
  type,
  placeholder = 'Найти запчасти',
  disabled = false,
  value,
  onSelect,
  onInputChange,
  isLoading,
  limit,
  noResultsMessage = 'Ничего не найдено',
  hasArrow = false,
  openImmidiate = false,
  disableLocalFilter = false,
  onLoadMore,
  hasNextPage,
  isFetchingNextPage,
  className,
  style
}) => {
  const [searchValue, setSearchValue] = useState(value || '')
  const debouncedSearchValue = useDebounce(searchValue, 150)

  const [internalFiltered, setInternalFiltered] = useState<(string | DropdownItem)[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const isSelecting = useRef(false)

  const getItemName = (item: string | DropdownItem) =>
    typeof item === 'string' ? item : item.name

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text

    const lowerText = text.toLowerCase()
    const lowerQuery = query.toLowerCase()
    const index = lowerText.indexOf(lowerQuery)

    if (index === -1) return text

    const before = text.substring(0, index)
    const match = text.substring(index, index + query.length)
    const after = text.substring(index + query.length)

    return (
      <>
        {before}
        <strong>{match}</strong>
        {after}
      </>
    )
  }

  const wasChangedByUser = useRef(false)

  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  useEffect(() => {
    if (value !== undefined && value !== searchValue) {
      if (isFocused && wasChangedByUser.current) {
        return
      }
      const timer = setTimeout(() => {
        setSearchValue(value)
        wasChangedByUser.current = false
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [value, isFocused, searchValue])

  useEffect(() => {
    if (onInputChange && wasChangedByUser.current && !isSelecting.current) {
      onInputChange(debouncedSearchValue)
    }
    if (isSelecting.current) {
      isSelecting.current = false
    }
  }, [debouncedSearchValue, onInputChange])

  useEffect(() => {
    const trimmedValue = searchValue.trim()

    if (isFocused && (trimmedValue.length > 0 || openImmidiate)) {
      const shouldShowAll = trimmedValue.length === 0 || (openImmidiate && !wasChangedByUser.current)

      if (!shouldShowAll) {
        const query = trimmedValue.toLowerCase()
        const escapedQuery = escapeRegExp(query)
        const wordBoundaryRegex = new RegExp(`[\\s\\-\\(\\/]${escapedQuery}`)

        let filtered = data

        if (!disableLocalFilter) {
          filtered = data.filter((item) =>
            getItemName(item).toLowerCase().includes(query)
          )
        }

        const sorted = [...filtered].sort((a, b) => {
          const aName = getItemName(a).toLowerCase().trim()
          const bName = getItemName(b).toLowerCase().trim()

          const aStarts = aName.startsWith(query)
          const bStarts = bName.startsWith(query)

          if (aStarts && !bStarts) return -1
          if (!aStarts && bStarts) return 1

          const aWordStarts = wordBoundaryRegex.test(aName)
          const bWordStarts = wordBoundaryRegex.test(bName)

          if (aWordStarts && !bWordStarts) return -1
          if (!aWordStarts && bWordStarts) return 1

          return aName.localeCompare(bName, 'ru')
        })

        const limited = limit ? sorted.slice(0, limit) : sorted

        if (!isLoading || limited.length > 0 || internalFiltered.length === 0) {
          const timer = setTimeout(() => {
            setInternalFiltered(limited)
          }, 0)
          return () => clearTimeout(timer)
        }
      } else {
        const limited = limit ? data.slice(0, limit) : data
        const timer = setTimeout(() => {
          setInternalFiltered(limited)
          if (openImmidiate && limited.length === 0 && isLoading) {
            setIsDropdownOpen(false)
          } else {
            setIsDropdownOpen(true)
            setHighlightedIndex(-1)
          }
        }, 0)
        return () => clearTimeout(timer)
      }
    } else {
      const timer = setTimeout(() => {
        setInternalFiltered([])
        setIsDropdownOpen(false)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [searchValue, data, isFocused, isLoading, limit, openImmidiate, disableLocalFilter, internalFiltered.length])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSelectPart = (item: string | DropdownItem) => {
    const name = getItemName(item)
    isSelecting.current = true
    setSearchValue(name)
    setIsDropdownOpen(false)
    inputRef.current?.blur()
    if (onSelect) {
      onSelect(item)
    }
  }


  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isDropdownOpen || internalFiltered.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(prev =>
        prev < internalFiltered.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault()
      handleSelectPart(internalFiltered[highlightedIndex])
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false)
    }
  }

  const containerClass = (type === 'filter' || type === 'body')
    ? `${styles.searchContainer} ${styles.filterContainer}`
    : styles.searchContainer

  const inputClass = (type === 'filter' || type === 'body')
    ? `${styles.searchInput} ${styles.filterInput}`
    : styles.searchInput

  const dropdownClass = (type === 'filter' || type === 'body')
    ? `${styles.dropdown} ${styles.filterDropdown}`
    : styles.dropdown

  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!onLoadMore || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore()
        }
      },
      { threshold: 1.0 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [onLoadMore, hasNextPage, isFetchingNextPage])

  const [lastProcessedValue, setLastProcessedValue] = useState<string | null>(null)
  
  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setLastProcessedValue(debouncedSearchValue)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isLoading, debouncedSearchValue])

  const isTyping = searchValue !== debouncedSearchValue
  const showSpinner = useDelayedLoading(!!isLoading, 500, isTyping)

  return (
    <div className={`${containerClass} ${className || ''}`} style={style}>
      {type === 'search' && (
        <div className={styles.searchIcon}>
          <Search color={isFocused ? '#161C19' : '#6b7280'} />
        </div>
      )}
      {hasArrow && !showSpinner && (
        <div className={styles.arrowIcon}>
          <CatalogChevron color='#98A2B3' rotation={isDropdownOpen ? 'up' : 'down'} />
        </div>
      )}
      {showSpinner && (
        <div className={styles.loadingIcon}>
          <Spinner size={16} />
        </div>
      )}
      <input
        ref={inputRef}
        type="text"
        className={inputClass}
        placeholder={placeholder}
        value={searchValue}
        disabled={disabled}
        onChange={(e) => {
          wasChangedByUser.current = true
          setSearchValue(e.target.value)
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onClick={() => {
          if (openImmidiate && !isDropdownOpen) {
            setIsDropdownOpen(true)
          }
        }}
        onBlur={(e) => {
          if (dropdownRef.current && dropdownRef.current.contains(e.relatedTarget as Node)) {
            return
          }
          setIsFocused(false)
          setIsDropdownOpen(false)
          wasChangedByUser.current = false
        }}
      />

      <div
        ref={dropdownRef}
        className={`${dropdownClass} ${isDropdownOpen && (internalFiltered.length > 0 || (searchValue === debouncedSearchValue && !isLoading)) ? styles.dropdownOpen : ''}`}
      >
        <div className={styles.dropdownContent}>
          {!isLoading && internalFiltered.length === 0 && isDropdownOpen && searchValue === debouncedSearchValue && searchValue === lastProcessedValue && (
            <div
              className={styles.dropdownItem}
              style={{ cursor: 'default' }}
              onMouseDown={(e) => e.preventDefault()}
            >
              {noResultsMessage}
            </div>
          )}
          {internalFiltered.map((item, index) => (
            <div
              key={typeof item === 'string' ? `item-${index}` : item.id}
              className={`${styles.dropdownItem} ${index === highlightedIndex ? styles.highlighted : ''
                }`}
              onMouseDown={(e) => {
                e.preventDefault()
                handleSelectPart(item)
              }}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              {highlightMatch(getItemName(item), searchValue)}
            </div>
          ))}
          {hasNextPage && (
            <div ref={sentinelRef} className={styles.sentinel}>
              {isFetchingNextPage && (
                <div className={styles.spinnerWrapper}>
                  <Spinner size={16} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchDropdown
