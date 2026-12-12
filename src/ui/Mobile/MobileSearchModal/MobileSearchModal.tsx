'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import styles from './MobileSearchModal.module.css'
import { useDebounce } from '@/hooks/useDebounce'
import Spinner from '../../Spinner/Spinner'
import { useRouter, useSearchParams } from 'next/navigation'
import { useFilterStore } from '@/store/filterStore'
import { useUrlParams } from '@/hooks/useUrlParams'
import { buildCatalogPath } from '@/utils/navigation'
import {
  useCatalogSuggest,
  CatalogSuggestBrand
} from '@/app/api/catalog/products'
import cancelCircleSvg from '@/ui/IconsV3/cancel-circle.svg'

import ToyotaIcon from '@/ui/IconsV2/Desktop/CarBrands/Toyota'
import NissanIcon from '@/ui/IconsV2/Desktop/CarBrands/Nissan'
import BmwIcon from '@/ui/IconsV2/Desktop/CarBrands/Bmw'
import MercedesBenzIcon from '@/ui/IconsV2/Desktop/CarBrands/MercedesBenz'
import AudiIcon from '@/ui/IconsV2/Desktop/CarBrands/Audi'
import HyundaiIcon from '@/ui/IconsV2/Desktop/CarBrands/Hyundai'
import KiaIcon from '@/ui/IconsV2/Desktop/CarBrands/Kia'
import HondaIcon from '@/ui/IconsV2/Desktop/CarBrands/Honda'
import FordIcon from '@/ui/IconsV2/Desktop/CarBrands/Ford'
import VolkswagenIcon from '@/ui/IconsV2/Desktop/CarBrands/Volkswagen'
import LexusIcon from '@/ui/IconsV2/Desktop/CarBrands/Lexus'
import MazdaIcon from '@/ui/IconsV2/Desktop/CarBrands/Mazda'
import MitsubishiIcon from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi'
import SubaruIcon from '@/ui/IconsV2/Desktop/CarBrands/Subaru'

const BRAND_ICONS_MAP: Record<string, React.FC> = {
  toyota: ToyotaIcon,
  nissan: NissanIcon,
  bmw: BmwIcon,
  'mercedes-benz': MercedesBenzIcon,
  mercedes: MercedesBenzIcon,
  audi: AudiIcon,
  hyundai: HyundaiIcon,
  kia: KiaIcon,
  honda: HondaIcon,
  ford: FordIcon,
  volkswagen: VolkswagenIcon,
  vw: VolkswagenIcon,
  lexus: LexusIcon,
  mazda: MazdaIcon,
  mitsubishi: MitsubishiIcon,
  subaru: SubaruIcon,
}

export interface SearchSuggestionItem {
  id: string | number
  rawId?: number
  name: string
  type: 'category' | 'part_type' | 'product' | 'suggestion'
  slug?: string
  sku?: string
  brandName?: string
  categoryId?: number | string
  categorySlug?: string
}

export const formatProductName = (p: {
  name?: string
  sku?: string
  oem?: string
  article?: string
  brand_name?: string
  brand?: { name?: string } | string
}) => {
  const parts: string[] = []
  const lowerName = (p.name || '').toLowerCase()
  const brandName = typeof p.brand === 'string' ? p.brand : (p.brand_name || p.brand?.name || '')
  const article = p.sku || p.oem || p.article || ''

  if (brandName && !lowerName.includes(brandName.toLowerCase())) {
    parts.push(brandName)
  }
  if (article && !lowerName.includes(article.toLowerCase())) {
    parts.push(article)
  }
  if (p.name) {
    parts.push(p.name)
  }
  return parts.join(' ').trim()
}

interface MobileSearchModalProps {
  isOpen: boolean
  onClose: () => void
  searchValue: string
  setSearchValue: (value: string) => void
  sellerId?: number | null
}

const MobileSearchModal = ({ isOpen, onClose, searchValue, setSearchValue, sellerId }: MobileSearchModalProps) => {
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [showAllHistory, setShowAllHistory] = useState(false)
  const [usedTags, setUsedTags] = useState<Set<string>>(new Set())
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen || !searchValue.trim()) {
      setUsedTags(new Set())
    }
  }, [isOpen, searchValue])
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlParams = useUrlParams()
  const { setFilter } = useFilterStore()

  const sellerIdFromUrl = searchParams?.get('seller_id') ? Number(searchParams.get('seller_id')) : null
  const effectiveSellerId = sellerId ?? sellerIdFromUrl ?? null

  const debouncedSearchValue = useDebounce(searchValue, 300)
  const isQueryActive = debouncedSearchValue.trim().length >= 1

  const { data: suggestData, isLoading, isFetching } = useCatalogSuggest(
    { query: debouncedSearchValue.trim(), seller_id: effectiveSellerId },
    isQueryActive && isOpen
  )

  useEffect(() => {
    const history = localStorage.getItem('mobileSearchHistory')
    if (history) {
      try {
        const parsedHistory = JSON.parse(history)
        if (Array.isArray(parsedHistory)) {
          const normalized = parsedHistory
            .map((item) => (typeof item === 'string' ? item : item?.name))
            .filter(Boolean)
          setSearchHistory(normalized)
        }
      } catch (e) {
        console.error('Failed to parse search history', e)
      }
    }
  }, [isOpen])

  const saveToHistory = (queryText: string) => {
    const trimmed = queryText.trim()
    if (!trimmed) return
    const current = searchHistory.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())
    const updated = [trimmed, ...current].slice(0, 10)
    setSearchHistory(updated)
    try {
      localStorage.setItem('mobileSearchHistory', JSON.stringify(updated))
    } catch {
    }
  }

  const handleClearHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('mobileSearchHistory')
  }

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const highlightTokens = (text: string, query: string) => {
    if (!text || !query.trim()) return text

    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

    if (tokens.length === 0) return text

    const regex = new RegExp(`(${tokens.join('|')})`, 'gi')
    const parts = text.split(regex)

    return (
      <>
        {parts.map((part, i) =>
          regex.test(part) ? (
            <strong key={i}>{part}</strong>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    )
  }

  const suggestionTags = useMemo(() => {
    if (!suggestData) return []
    const tags: string[] = []
    const seen = new Set<string>()
    const currentSearch = searchValue.trim().toLowerCase()

    const isTagUsed = (lower: string) => {
      if (!lower) return true
      if (lower === currentSearch) return true
      if (usedTags.has(lower)) return true
      if (currentSearch && currentSearch.split(/\s+/).includes(lower)) return true
      return false
    }

    const addTag = (text?: string) => {
      const trimmed = text?.trim()
      if (!trimmed) return
      const lower = trimmed.toLowerCase()
      if (lower === 'служебное' || lower === 'service' || seen.has(lower) || isTagUsed(lower)) return
      seen.add(lower)
      tags.push(trimmed)
    }

    suggestData.suggestions?.forEach((s) => addTag(s))

    return tags.slice(0, 5)
  }, [suggestData, searchValue, usedTags])

  const textSuggestions = useMemo(() => {
    if (!suggestData) return []
    const items: SearchSuggestionItem[] = []
    const seenNames = new Set<string>()

    const isService = (
      name?: string,
      slug?: string,
      category?: { slug?: string; name?: string } | null,
      id?: number | string
    ) => {
      const lowerName = name?.toLowerCase() || ''
      const lowerSlug = slug?.toLowerCase() || ''
      const catLowerName = category?.name?.toLowerCase() || ''
      const catLowerSlug = category?.slug?.toLowerCase() || ''
      if (lowerName === 'служебное' || lowerSlug === 'service') return true
      if (catLowerName === 'служебное' || catLowerSlug === 'service') return true
      if (id === 1 && (lowerName === 'служебное' || lowerSlug === 'service')) return true
      return false
    }

    const addItem = (name: string, item: Omit<SearchSuggestionItem, 'name'>) => {
      const trimmed = name.trim()
      const lower = trimmed.toLowerCase()
      if (!lower || seenNames.has(lower)) return
      seenNames.add(lower)
      items.push({ name: trimmed, ...item })
    }

    suggestData.products
      ?.filter((p) => p.name && p.name.toLowerCase() !== 'служебное' && p.slug !== 'service')
      .forEach((p) => {
        const fullName = formatProductName(p)
        const brandName = typeof p.brand === 'string' ? p.brand : (p.brand_name || p.brand?.name || '')
        const article = p.sku || p.oem || p.article || ''
        addItem(fullName, {
          id: `prod-${p.id}`,
          rawId: p.id,
          type: 'product',
          slug: p.slug,
          sku: article,
          brandName: brandName,
        })
      })

    suggestData.part_types
      ?.filter((pt) => !isService(pt.name, pt.slug, pt.category, pt.id))
      .forEach((pt) => {
        addItem(pt.name, {
          id: `pt-${pt.id}`,
          rawId: pt.id,
          type: 'part_type',
          slug: pt.slug,
          categoryId: pt.category?.id,
          categorySlug: pt.category?.slug,
        })
      })

    const q = debouncedSearchValue.trim().toLowerCase()
    const getScore = (item: SearchSuggestionItem) => {
      const lower = item.name.toLowerCase()
      const lowerSku = (item.sku || '').toLowerCase()
      const lowerBrand = (item.brandName || '').toLowerCase()

      if (lower === q || lowerSku === q || lowerBrand === q) return 0

      if (lower.startsWith(q) || lowerSku.startsWith(q) || lowerBrand.startsWith(q)) return 1

      const words = lower.split(/[\s-]+/)
      if (words.some((w) => w.startsWith(q))) return 2

      if (lower.includes(q) || lowerSku.includes(q) || lowerBrand.includes(q)) return 3

      const qTokens = q.split(/[\s-]+/).filter(Boolean)
      if (qTokens.length > 0 && qTokens.every((t) => lower.includes(t) || lowerSku.includes(t) || lowerBrand.includes(t))) return 3.5

      return 4
    }

    items.sort((a, b) => {
      const scoreA = getScore(a)
      const scoreB = getScore(b)
      if (scoreA !== scoreB) return scoreA - scoreB
      if (a.name.length !== b.name.length) return a.name.length - b.name.length
      return a.name.localeCompare(b.name, 'ru')
    })

    return items.slice(0, 5)
  }, [suggestData, debouncedSearchValue])

  const brandResults = useMemo(() => {
    if (!suggestData?.brands) return []
    const q = debouncedSearchValue.trim().toLowerCase()
    if (!q) return []

    const getScore = (name: string) => {
      const lower = name.toLowerCase()
      if (lower === q) return 0
      if (lower.startsWith(q)) return 1
      const words = lower.split(/[\s-]+/)
      if (words.some((w) => w.startsWith(q))) return 2
      if (lower.includes(q)) return 3
      return 4
    }

    const filtered = suggestData.brands.filter(
      (b) => {
        if (!b.name || b.name.toLowerCase() === 'служебное' || b.slug === 'service' || b.id === 1) return false
        const lowerName = b.name.toLowerCase()
        return lowerName.includes(q) || q.split(/\s+/).some((token) => token && lowerName.includes(token))
      }
    )

    filtered.sort((a, b) => {
      const scoreA = getScore(a.name)
      const scoreB = getScore(b.name)
      if (scoreA !== scoreB) return scoreA - scoreB
      if (a.name.length !== b.name.length) return a.name.length - b.name.length
      return a.name.localeCompare(b.name, 'ru')
    })

    return filtered.slice(0, 2)
  }, [suggestData, debouncedSearchValue])

  const visibleHistory = useMemo(() => {
    if (showAllHistory) return searchHistory
    return searchHistory.slice(0, 5)
  }, [searchHistory, showAllHistory])

  if (!isOpen) return null

  const isQueryEntered = searchValue.trim().length > 0
  const isDebouncing = searchValue.trim() !== debouncedSearchValue.trim()
  const isSearchLoading = isLoading || isFetching
  const hasSuggestions = textSuggestions.length > 0 || brandResults.length > 0
  const isSearchUpdState = isQueryEntered && !isDebouncing && !isSearchLoading && !hasSuggestions

  const handleExecuteQuery = (queryText: string) => {
    const trimmed = queryText.trim()
    if (!trimmed) return
    saveToHistory(trimmed)
    setFilter('query', trimmed)

    const matchedPartType = suggestData?.part_types?.find(
      (pt) => pt.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (matchedPartType) {
      setFilter('partTypeId', matchedPartType.id)
      setFilter('partTypeName', matchedPartType.name)
      setFilter('partTypeSlug', matchedPartType.slug)
      const cId = matchedPartType.category?.id ? Number(matchedPartType.category.id) : undefined
      if (cId) setFilter('categoryId', cId)
      if (matchedPartType.category?.slug) setFilter('categorySlug', matchedPartType.category.slug)
      const targetUrl = buildCatalogPath(urlParams, null, {
        categoryId: cId,
        categorySlug: matchedPartType.category?.slug,
        partTypeId: matchedPartType.id,
      })
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('dvig_last_search_url', targetUrl)
        } catch { }
      }
      router.push(targetUrl)
      setSearchValue('')
      onClose()
      return
    }

    const matchedMark = suggestData?.brands?.find(
      (b) => b.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (matchedMark) {
      setFilter('markId', matchedMark.id)
      setFilter('markSlug', matchedMark.slug)
      setFilter('markName', matchedMark.name)
      const targetUrl = buildCatalogPath(urlParams, null, {
        markId: matchedMark.id,
        markSlug: matchedMark.slug,
      })
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('dvig_last_search_url', targetUrl)
        } catch { }
      }
      router.push(targetUrl)
      setSearchValue('')
      onClose()
      return
    }

    setFilter('partTypeName', trimmed)
    const targetUrl = `/catalog?query=${encodeURIComponent(trimmed)}`
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('dvig_last_search_url', targetUrl)
      } catch { }
    }
    router.push(targetUrl)
    setSearchValue('')
    onClose()
  }

  const handleSelectTextItem = (item: SearchSuggestionItem) => {
    saveToHistory(item.name)
    if (item.type === 'category' && item.slug) {
      setFilter('categoryId', item.rawId ? Number(item.rawId) : undefined)
      setFilter('categorySlug', item.slug)
      const targetUrl = buildCatalogPath(urlParams, null, {
        categoryId: item.rawId ? Number(item.rawId) : undefined,
        categorySlug: item.slug,
      })
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('dvig_last_search_url', targetUrl)
        } catch { }
      }
      router.push(targetUrl)
      setSearchValue('')
      onClose()
      return
    }
    if (item.type === 'part_type') {
      const pId = item.rawId ? Number(item.rawId) : undefined
      setFilter('partTypeId', pId)
      setFilter('partTypeName', item.name)
      setFilter('partTypeSlug', item.slug)
      const cId = item.categoryId ? Number(item.categoryId) : undefined
      if (cId) setFilter('categoryId', cId)
      if (item.categorySlug) setFilter('categorySlug', item.categorySlug)
      const targetUrl = buildCatalogPath(urlParams, null, {
        categoryId: cId,
        categorySlug: item.categorySlug,
        partTypeId: pId,
      })
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('dvig_last_search_url', targetUrl)
        } catch { }
      }
      router.push(targetUrl)
      setSearchValue('')
      onClose()
      return
    }
    if (item.type === 'product') {
      const targetSlug = item.slug ? `${item.slug}-${item.rawId || item.id}` : String(item.rawId || item.id)
      router.push(`/product/${targetSlug}`)
      setSearchValue('')
      onClose()
      return
    }
    handleExecuteQuery(item.name)
  }

  const handleSelectBrand = (brand: CatalogSuggestBrand) => {
    saveToHistory(brand.name)
    setFilter('markId', brand.id)
    setFilter('markSlug', brand.slug)
    setFilter('markName', brand.name)
    setFilter('brandName', brand.name)
    const targetUrl = buildCatalogPath(urlParams, null, {
      markId: brand.id,
      markSlug: brand.slug,
    })
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('dvig_last_search_url', targetUrl)
      } catch { }
    }
    router.push(targetUrl)
    setSearchValue('')
    onClose()
  }

  const handleSelectTag = (tag: string) => {
    const trimmed = tag.trim()
    setUsedTags((prev) => new Set(prev).add(trimmed.toLowerCase()))
    setSearchValue(trimmed)
    inputRef.current?.focus()
  }

  const handleSelectHistory = (queryText: string) => {
    handleExecuteQuery(queryText)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleExecuteQuery(searchValue)
  }

  return (
    <div
      className={`${styles.overlay} ${!isQueryEntered ? styles.overlayWhite : ''
        }`}
    >
      <div
        className={`${styles.modal} ${isSearchUpdState
            ? styles.modalSearchUpd
            : !isQueryEntered
              ? styles.modalInitial
              : ''
          }`}
      >
        <header
          className={
            isSearchUpdState
              ? `${styles.topHeader} ${styles.topHeaderSearchUpd}`
              : !isQueryEntered
                ? `${styles.topHeader} ${styles.topHeaderInitial}`
                : styles.topHeader
          }
        >
          <div className={styles.searchHeaderRow}>
            <button
              className={styles.backBtn}
              onClick={onClose}
              aria-label="Назад"
              type="button"
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <form
              className={styles.searchWrapper}
              onSubmit={handleSubmit}
              onClick={() => inputRef.current?.focus()}
            >
              <input
                ref={inputRef}
                type="text"
                className={styles.searchInput}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Найти на Двиге"
                autoFocus
                enterKeyHint="search"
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
                  aria-label="Очистить поиск"
                >
                  <img src={cancelCircleSvg.src} width={20} height={20} alt="Очистить" />
                </button>
              )}
            </form>
          </div>

          {isQueryEntered && !isSearchUpdState && suggestionTags.length > 0 && (
            <div className={styles.tagsRow}>
              {suggestionTags.map((tag, idx) => (
                <button
                  key={`tag-${idx}`}
                  type="button"
                  className={styles.tagChip}
                  onClick={() => handleSelectTag(tag)}
                  title={tag}
                >
                  <span className={styles.chipText}>{tag}</span>
                </button>
              ))}
            </div>
          )}
        </header>

        {!isQueryEntered && searchHistory.length > 0 && (
          <section className={styles.historySection}>
            <div className={styles.historyHeader}>
              <span className={styles.historyTitle}>Вы искали</span>
              <button
                type="button"
                className={styles.clearHistoryBtn}
                onClick={handleClearHistory}
              >
                Очистить
              </button>
            </div>

            <div className={styles.historyChips}>
              {visibleHistory.map((item, index) => (
                <button
                  key={`history-${index}`}
                  type="button"
                  className={styles.tagChip}
                  onClick={() => handleSelectHistory(item)}
                  title={item}
                >
                  <span className={styles.chipText}>{item}</span>
                </button>
              ))}

              {searchHistory.length > 5 && !showAllHistory && (
                <button
                  type="button"
                  className={`${styles.tagChip} ${styles.moreChip}`}
                  onClick={() => setShowAllHistory(true)}
                >
                  <span>Ещё</span>
                  <svg width="7" height="4" viewBox="0 0 7 4" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 0.75L3.5 3.25L1 0.75" stroke="#161C19" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
            </div>
          </section>
        )}

        {isQueryEntered && !isSearchUpdState && (
          <div className={styles.content}>
              {(isLoading || isFetching) && textSuggestions.length === 0 && brandResults.length === 0 ? (
                <div className={styles.cardIsland}>
                  {[1, 2, 3, 4].map((idx) => (
                    <div key={`skel-sug-${idx}`} className={styles.textResultItem}>
                      <div
                        className={`${styles.textResultSkeleton} ${styles.shimmer}`}
                        style={{ width: `${55 + (idx % 3) * 15}%` }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {textSuggestions.length > 0 && (
                    <div className={styles.cardIsland}>
                      {textSuggestions.map((item, index) => (
                        <div
                          key={`text-res-${item.id || index}`}
                          className={styles.textResultItem}
                          onClick={() => handleSelectTextItem(item)}
                        >
                          <div className={styles.textResultName}>
                            {highlightTokens(item.name, searchValue)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {brandResults.length > 0 && (
                    <div className={`${styles.cardIsland} ${styles.brandCardIsland}`}>
                      {brandResults.map((brand, index) => {
                        const BrandIconComponent = BRAND_ICONS_MAP[brand.name.toLowerCase()]
                        const brandImg = brand.logo || brand.image
                        return (
                          <div
                            key={`brand-res-${brand.id || index}`}
                            className={styles.brandResultItem}
                            onClick={() => handleSelectBrand(brand)}
                          >
                            <div className={styles.brandImageWrapper}>
                              {brandImg ? (
                                <img
                                  src={brandImg}
                                  alt={brand.name}
                                  className={styles.brandImage}
                                />
                              ) : BrandIconComponent ? (
                                <BrandIconComponent />
                              ) : (
                                <div className={styles.brandPlaceholder}>
                                  {brand.name.charAt(0)}
                                </div>
                              )}
                            </div>

                            <div className={styles.brandTextWrapper}>
                              <div className={styles.brandTitle}>
                                {brand.name}
                              </div>
                              <div className={styles.brandSubtitle}>
                                Бренд
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
          </div>
        )}
      </div>
    </div>
  )
}

export default MobileSearchModal
