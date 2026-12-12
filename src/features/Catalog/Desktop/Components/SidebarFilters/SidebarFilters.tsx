'use client'

import React, { useState, forwardRef, useEffect, useMemo, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './SidebarFilters.module.css'
import { useUrlParams } from '@/hooks/useUrlParams'
import { buildCatalogPath } from '@/utils/navigation'
import { useFilterStore } from '@/store/filterStore'
import { useGetCatalogCategories, Category } from '@/app/api/catalog/categories'
import { useGetCatalogPartTypeById } from '@/app/api/catalog/part_types'
import { useGetVehicleMarks } from '@/app/api/vehicle'
import { CatalogFacetsResponse, getFacetFilterAvailability } from '@/app/api/catalog/products'
import CatalogChevron from '@/ui/IconsV2/Desktop/CatalogChevron'

interface SidebarFiltersProps {
  className?: string
  initialPartName?: string
  initialMarkName?: string
  initialEngineName?: string
  currentPartTypeId?: number
  urlPartTypeId?: number
  priceRange?: { min?: number; max?: number }
  initialCategories?: Category[]
  facetsData?: CatalogFacetsResponse
  isFacetsLoading?: boolean
  isLoading?: boolean
}

const slugify = (text: string) => {
  const charMap: Record<string, string> = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh',
    'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
    'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts',
    'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
  }

  return text
    .toLowerCase()
    .replace(/[а-яё]/g, (char) => charMap[char] || char)
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

const SidebarFilters = forwardRef<HTMLDivElement, SidebarFiltersProps>(
  ({ className, initialPartName, initialMarkName, initialCategories, priceRange, facetsData, isFacetsLoading, isLoading }, ref) => {
    const router = useRouter()
    const searchParams = useSearchParams()
    const urlParams = useUrlParams()
    const { appliedFilters, setFilter } = useFilterStore()

    const [localMinPrice, setLocalMinPrice] = useState<string>(urlParams.minPrice?.toString() || '')
    const [localMaxPrice, setLocalMaxPrice] = useState<string>(urlParams.maxPrice?.toString() || '')
    const [isMinPriceFocused, setIsMinPriceFocused] = useState(false)
    const [isMaxPriceFocused, setIsMaxPriceFocused] = useState(false)

    const effectivePriceRange = useMemo(() => {
      if (facetsData?.price?.min != null || facetsData?.price?.max != null) {
        return {
          min: facetsData.price.min ?? undefined,
          max: facetsData.price.max ?? undefined,
        }
      }
      if (facetsData) {
        return { min: undefined, max: undefined }
      }
      return priceRange
    }, [facetsData, priceRange])

    const facetAvailability = useMemo(
      () => getFacetFilterAvailability(facetsData, isFacetsLoading),
      [facetsData, isFacetsLoading]
    )

    const { data: categories = [], isLoading: isCategoriesLoading } = useGetCatalogCategories(initialCategories)
    const { data: vehicleMarks = [], isLoading: isMarksLoading } = useGetVehicleMarks()

    const { data: partTypeByIdData } = useGetCatalogPartTypeById(
      urlParams.partTypeId as number,
      !!urlParams.partTypeId
    )

    const matchedPartTypeName = useMemo(() => {
      if (!urlParams.partTypeId) return ''
      if (partTypeByIdData?.name) return partTypeByIdData.name
      const fromFacets = facetsData?.part_types?.find((pt) => Number(pt.id) === Number(urlParams.partTypeId))
      if (fromFacets?.name) return fromFacets.name
      return ''
    }, [urlParams.partTypeId, partTypeByIdData?.name, facetsData?.part_types])

    const resolvedPartName = useMemo(() => {
      if (matchedPartTypeName) {
        return matchedPartTypeName.charAt(0).toUpperCase() + matchedPartTypeName.slice(1)
      }
      if (initialPartName) return initialPartName
      if (appliedFilters.partTypeName) return appliedFilters.partTypeName
      if (urlParams.query) return urlParams.query
      return ''
    }, [matchedPartTypeName, initialPartName, appliedFilters.partTypeName, urlParams.query])

    const [currentPartName, setCurrentPartName] = useState(
      resolvedPartName || appliedFilters.partTypeName || initialPartName || urlParams.query || ''
    )
    const [showAllCategories, setShowAllCategories] = useState(false)

    const [isCarDropdownOpen, setIsCarDropdownOpen] = useState(false)
    const [carSearchQuery, setCarSearchQuery] = useState(
      initialMarkName || appliedFilters.markName || ''
    )
    const carDropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      if (resolvedPartName) {
        setCurrentPartName(resolvedPartName)
        if (appliedFilters.partTypeName !== resolvedPartName) {
          setFilter('partTypeName', resolvedPartName)
        }
      } else if (!urlParams.partTypeId && !urlParams.query) {
        setCurrentPartName('')
      }
    }, [resolvedPartName, urlParams.partTypeId, urlParams.query, appliedFilters.partTypeName, setFilter])

    useEffect(() => {
      const nextMark = initialMarkName || appliedFilters.markName || ''
      setCarSearchQuery(nextMark)
    }, [initialMarkName, appliedFilters.markName])

    const [isPartDropdownOpen, setIsPartDropdownOpen] = useState(false)
    const partDropdownRef = useRef<HTMLDivElement>(null)

    const [selectedDelivery, setSelectedDelivery] = useState<string>(() => {
      if (urlParams.inStock === true) return 'Сегодня'
      return 'Неважно'
    })

    const [isBrandExpanded, setIsBrandExpanded] = useState(false)
    const [brandSearchQuery, setBrandSearchQuery] = useState('')
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])

    useEffect(() => {
      const bParam = searchParams?.get('brand')
      if (bParam) {
        setSelectedBrands(bParam.split(',').map((b) => b.trim().toLowerCase()))
      } else {
        setSelectedBrands([])
      }
    }, [searchParams])

    const [selectedCondition, setSelectedCondition] = useState<string>(() => {
      if (urlParams.isUsed === true) return 'С пробегом'
      if (urlParams.isUsed === false) return 'Новые'
      return 'Любое'
    })

    const [selectedOrigin, setSelectedOrigin] = useState<string>(() => {
      if (urlParams.isOriginal === true) return 'Оригинал'
      if (urlParams.isOriginal === false) return 'Аналог'
      return 'Все'
    })

    const [selectedSide, setSelectedSide] = useState<string>('Любая')

    useEffect(() => {
      const attrs = searchParams?.getAll('attribute') || []
      const matched = facetAvailability.sideOptions.find((o) => attrs.includes(o.attrParam))
      if (matched) {
        setSelectedSide(matched.label)
      } else if (urlParams.sideRl === 'L') {
        setSelectedSide('Левая')
      } else if (urlParams.sideRl === 'R') {
        setSelectedSide('Правая')
      } else if (urlParams.sideFr === 'F') {
        setSelectedSide('Передняя')
      } else if (urlParams.sideFr === 'R') {
        setSelectedSide('Задняя')
      } else {
        setSelectedSide('Любая')
      }
    }, [searchParams, facetAvailability.sideOptions, urlParams.sideRl, urlParams.sideFr])

    const [selectedExtras, setSelectedExtras] = useState<string[]>(() => {
      const extras: string[] = []
      if (urlParams.hasPhotos) extras.push('С фото')
      return extras
    })

    useEffect(() => {
      setLocalMinPrice(urlParams.minPrice?.toString() || '')
    }, [urlParams.minPrice])

    useEffect(() => {
      setLocalMaxPrice(urlParams.maxPrice?.toString() || '')
    }, [urlParams.maxPrice])

    const updateQuery = (updates: Record<string, string | number | null>) => {
      const current = new URLSearchParams(Array.from(searchParams?.entries() || []))
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined) {
          current.delete(key)
        } else {
          current.set(key, String(value))
        }
      })
      const search = current.toString()
      const query = search ? `?${search}` : ''
      router.push(`${window.location.pathname}${query}`, { scroll: false })
    }

    const handlePriceBlur = () => {
      let minVal = localMinPrice.trim() !== '' ? Number(localMinPrice) : null
      let maxVal = localMaxPrice.trim() !== '' ? Number(localMaxPrice) : null

      if (priceRange?.min != null) {
        if (minVal !== null && minVal < priceRange.min) {
          minVal = priceRange.min
        }
        if (maxVal !== null && maxVal < priceRange.min) {
          maxVal = priceRange.min
        }
      }

      if (priceRange?.max != null) {
        if (minVal !== null && minVal > priceRange.max) {
          minVal = priceRange.max
        }
        if (maxVal !== null && maxVal > priceRange.max) {
          maxVal = priceRange.max
        }
      }

      if (minVal !== null && maxVal !== null && minVal > maxVal) {
        minVal = maxVal
      }

      setLocalMinPrice(minVal !== null ? String(minVal) : '')
      setLocalMaxPrice(maxVal !== null ? String(maxVal) : '')

      const currentMinStr = urlParams.minPrice?.toString() || null
      const currentMaxStr = urlParams.maxPrice?.toString() || null

      const newMinStr = minVal !== null ? String(minVal) : null
      const newMaxStr = maxVal !== null ? String(maxVal) : null

      if (newMinStr !== currentMinStr || newMaxStr !== currentMaxStr) {
        updateQuery({
          'min-price': newMinStr,
          'max-price': newMaxStr
        })
      }
    }

    const { activeCategory, activeRootCategoryId } = useMemo<{
      activeCategory: Category | null
      activeRootCategoryId: number | null
    }>(() => {
      const targetId = urlParams.categoryId
      const targetSlug = urlParams.categorySlug
      if ((!targetId && !targetSlug) || categories.length === 0) {
        return { activeCategory: null, activeRootCategoryId: null }
      }

      let found: Category | null = null
      let rootId: number | null = null

      for (const root of categories) {
        const isRootMatch =
          (targetId !== undefined && Number(root.id) === Number(targetId)) ||
          (Boolean(targetSlug) && root.slug === targetSlug)

        if (isRootMatch) {
          found = root
          rootId = root.id
          break
        }

        const findInDescendants = (item: Category): Category | null => {
          if (
            (targetId !== undefined && Number(item.id) === Number(targetId)) ||
            (Boolean(targetSlug) && item.slug === targetSlug)
          ) {
            return item
          }
          if (item.children && item.children.length > 0) {
            for (const child of item.children) {
              const res = findInDescendants(child)
              if (res) return res
            }
          }
          return null
        }

        if (root.children && root.children.length > 0) {
          for (const child of root.children) {
            const childMatch = findInDescendants(child)
            if (childMatch) {
              found = childMatch
              rootId = root.id
              break
            }
          }
          if (found) break
        }
      }

      return { activeCategory: found, activeRootCategoryId: rootId }
    }, [categories, urlParams.categorySlug, urlParams.categoryId])

    const categoryId = activeCategory?.id || (activeRootCategoryId ?? undefined)

    useEffect(() => {
      if (activeRootCategoryId) {
        const index = categories.findIndex((c) => c.id === activeRootCategoryId)
        if (index >= 5) {
          setShowAllCategories(true)
        }
      }
    }, [activeRootCategoryId, categories])

    const handleResetCategory = () => {
      setFilter('categoryId', null)
      setFilter('categorySlug', null)
      setFilter('engineId', null)
      setFilter('engineSlug', null)
      router.push(
        buildCatalogPath(urlParams, searchParams, {
          categoryId: null,
          categorySlug: null,
          partTypeId: null,
          engineId: null,
        })
      )
    }

    const displayedCategories = showAllCategories
      ? categories
      : categories.slice(0, 5)

    const availablePartTypes = useMemo(() => {
      if (facetsData?.part_types && facetsData.part_types.length > 0) {
        const list = facetsData.part_types.map((pt) => ({
          id: pt.id,
          name: pt.name,
          slug: pt.slug,
          count: pt.count,
        }))
        if (!currentPartName.trim()) return list
        const q = currentPartName.toLowerCase()
        return list.filter((pt) => pt.name.toLowerCase().includes(q))
      }
      return []
    }, [facetsData?.part_types, currentPartName])

    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (carDropdownRef.current && !carDropdownRef.current.contains(e.target as Node)) {
          setIsCarDropdownOpen(false)
        }
        if (partDropdownRef.current && !partDropdownRef.current.contains(e.target as Node)) {
          setIsPartDropdownOpen(false)
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const filteredCarBrands = useMemo(() => {
      const source = vehicleMarks.map((m) => m.name)
      if (!carSearchQuery) return source
      return source.filter((b) => b.toLowerCase().includes(carSearchQuery.toLowerCase()))
    }, [vehicleMarks, carSearchQuery])

    const handleSelectCarBrand = (bName: string) => {
      setCarSearchQuery(bName)
      setIsCarDropdownOpen(false)
      const mark = vehicleMarks.find((m) => m.name.toLowerCase() === bName.toLowerCase())
      if (mark) {
        setFilter('markId', mark.id)
        setFilter('markSlug', mark.slug)
        setFilter('markName', mark.name)
        router.push(
          buildCatalogPath(urlParams, searchParams, {
            markId: mark.id,
            markSlug: mark.slug,
          })
        )
      } else {
        updateQuery({ brand: bName.toLowerCase() })
      }
    }

    const handleClearCarBrand = () => {
      setCarSearchQuery('')
      setFilter('markId', null)
      setFilter('markSlug', null)
      setFilter('markName', null)
      router.push(
        buildCatalogPath(urlParams, searchParams, {
          markId: null,
          markSlug: null,
        })
      )
    }

    const handleSelectPartType = (pt: { id: number; name: string; slug?: string; category?: { id?: number; slug?: string } | null }) => {
      setCurrentPartName(pt.name)
      setIsPartDropdownOpen(false)
      setFilter('partTypeId', pt.id)
      setFilter('partTypeSlug', pt.slug || slugify(pt.name))
      setFilter('partTypeName', pt.name)
      const nextQuery = new URLSearchParams(searchParams?.toString() || '')
      nextQuery.delete('query')
      nextQuery.delete('search')
      router.push(
        buildCatalogPath(urlParams, nextQuery, {
          categoryId: pt.category?.id || categoryId,
          categorySlug: pt.category?.slug || urlParams.categorySlug,
          partTypeId: pt.id,
        })
      )
    }

    const handleClearPartType = () => {
      setCurrentPartName('')
      setFilter('partTypeId', null)
      setFilter('partTypeSlug', null)
      setFilter('partTypeName', null)
      const nextQuery = new URLSearchParams(searchParams?.toString() || '')
      nextQuery.delete('query')
      nextQuery.delete('search')
      nextQuery.delete('part_type')
      nextQuery.delete('part_type_id')
      router.push(
        buildCatalogPath(urlParams, nextQuery, {
          partTypeId: null,
        })
      )
    }

    const availableBrands = useMemo<Array<{ id: number; name: string; slug: string; count?: number }>>(() => {
      if (facetsData?.brands && facetsData.brands.length > 0) {
        return facetsData.brands
      }
      return []
    }, [facetsData?.brands])

    const initialBrands = useMemo(() => {
      if (availableBrands.length > 0) {
        const sorted = [...availableBrands].sort((a, b) => (b.count || 0) - (a.count || 0))
        return sorted.slice(0, 9).map((b) => b.name)
      }
      return []
    }, [availableBrands])

    const alphabetBrands = useMemo(() => {
      if (availableBrands.length === 0) return {}
      const groups: Record<string, Array<{ name: string; count?: number }>> = {}
      availableBrands.forEach((b) => {
        const firstChar = b.name.charAt(0).toUpperCase()
        const key = /[0-9]/.test(firstChar) ? '0-9' : firstChar
        if (!groups[key]) groups[key] = []
        groups[key].push({ name: b.name, count: b.count })
      })
      const sortedKeys = Object.keys(groups).sort((a, b) => {
        if (a === '0-9') return -1
        if (b === '0-9') return 1
        return a.localeCompare(b)
      })
      const sortedGroups: Record<string, Array<{ name: string; count?: number }>> = {}
      sortedKeys.forEach((key) => {
        sortedGroups[key] = groups[key].sort((a, b) => a.name.localeCompare(b.name))
      })
      return sortedGroups
    }, [availableBrands])

    const filteredLettersBrands = useMemo(() => {
      if (!brandSearchQuery.trim()) return alphabetBrands
      const q = brandSearchQuery.trim().toLowerCase()
      const res: Record<string, Array<{ name: string; count?: number }>> = {}
      Object.entries(alphabetBrands).forEach(([letter, list]) => {
        const matching = list.filter((item) => item.name.toLowerCase().includes(q))
        if (matching.length > 0) res[letter] = matching
      })
      return res
    }, [alphabetBrands, brandSearchQuery])

    const toggleBrand = (brand: string) => {
      const brandLower = brand.toLowerCase()
      let newBrands: string[]
      if (selectedBrands.includes(brandLower)) {
        newBrands = selectedBrands.filter((b) => b !== brandLower)
      } else {
        newBrands = [...selectedBrands, brandLower]
      }
      setSelectedBrands(newBrands)
      updateQuery({ brand: newBrands.length > 0 ? newBrands.join(',') : null })
    }

    const availableConditionChips = useMemo(() => {
      if (!facetAvailability.hasFacetsLoaded) return ['Новые', 'С пробегом', 'Любое']
      if (!facetAvailability.hasCondition) return []
      const chips: string[] = []
      if (facetAvailability.conditionValues.includes('new')) chips.push('Новые')
      if (facetAvailability.conditionValues.includes('used')) chips.push('С пробегом')
      chips.push('Любое')
      return chips
    }, [facetAvailability])

    const availableSideChips = useMemo(() => {
      if (!facetAvailability.hasFacetsLoaded) return ['Левая', 'Правая', 'Передняя', 'Задняя', 'Любая']
      if (!facetAvailability.hasSide) return []
      const order: Array<'Левая' | 'Правая' | 'Передняя' | 'Задняя'> = ['Левая', 'Правая', 'Передняя', 'Задняя']
      const chips: string[] = order.filter((label) =>
        facetAvailability.sideOptions.some((o) => o.label === label)
      )
      chips.push('Любая')
      return chips
    }, [facetAvailability])

    const handleSideSelect = (side: string) => {
      setSelectedSide(side)
      const current = new URLSearchParams(Array.from(searchParams?.entries() || []))
      current.delete('side-rl')
      current.delete('side-fr')

      const sideAttrPrefixes = facetAvailability.sideAttrIds.map((id) => `${id}:`)
      const keptAttributes = current
        .getAll('attribute')
        .filter((val) => !sideAttrPrefixes.some((p) => val.startsWith(p)))
      current.delete('attribute')
      keptAttributes.forEach((val) => current.append('attribute', val))

      if (side !== 'Любая') {
        const matched = facetAvailability.sideOptions.find((o) => o.label === side)
        if (matched) {
          current.append('attribute', matched.attrParam)
        }
      }

      const search = current.toString()
      const query = search ? `?${search}` : ''
      router.push(`${window.location.pathname}${query}`, { scroll: false })
    }

    return (
      <div className={`${styles.sidebarWrapper} ${className || ''}`} ref={ref}>
        <div className={styles.sidebar}>
          <div className={styles.sidebarContent}>
            <div className={styles.section}>
              <div
                className={`${styles.categoryHeader} ${!activeRootCategoryId ? styles.categoryHeaderActive : ''}`}
                onClick={handleResetCategory}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleResetCategory()
                  }
                }}
              >
                Все категории
              </div>
              <div className={styles.categoryList}>
                {isCategoriesLoading || (isLoading && categories.length === 0) ? (
                  <>
                    <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '65%' }} />
                    <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '85%' }} />
                    <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '50%' }} />
                    <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '75%' }} />
                    <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '60%' }} />
                  </>
                ) : (
                  displayedCategories.map((cat: Category) => {
                    const isActive = cat.id === activeRootCategoryId
                    return (
                      <div
                        key={cat.id}
                        className={`${styles.categoryItem} ${isActive ? styles.categoryItemActive : ''}`}
                        onClick={() => {
                          if (isActive) {
                            handleResetCategory()
                          } else {
                            setFilter('categoryId', cat.id)
                            setFilter('categorySlug', cat.slug)
                            setFilter('engineId', null)
                            setFilter('engineSlug', null)
                            router.push(
                              buildCatalogPath(urlParams, searchParams, {
                                categoryId: cat.id,
                                categorySlug: cat.slug,
                                partTypeId: null,
                                engineId: null,
                              })
                            )
                          }
                        }}
                      >
                        {cat.name}
                      </div>
                    )
                  })
                )}
              </div>

              {!isCategoriesLoading && categories.length > 5 && (
                <button
                  type="button"
                  className={styles.toggleCategoriesBtn}
                  onClick={() => setShowAllCategories(!showAllCategories)}
                >
                  <span>{showAllCategories ? 'Скрыть' : `Ещё ${categories.length - 5}`}</span>
                  <CatalogChevron width={14} height={14} rotation={showAllCategories ? 'up' : 'down'} />
                </button>
              )}
            </div>

            {!facetAvailability.isEmpty && (
              <>
                <div className={styles.section} ref={carDropdownRef}>
                  <div className={styles.sectionHeader}>Автомобиль</div>
                  <div className={styles.inputDropdownContainer}>
                    {isLoading && !carSearchQuery && isMarksLoading ? (
                      <div className={`${styles.inputSkeleton} ${styles.shimmer}`} />
                    ) : (
                      <div
                        className={`${styles.selectInputWrapper} ${isCarDropdownOpen ? styles.selectInputWrapperOpen : ''}`}
                        onClick={() => setIsCarDropdownOpen(!isCarDropdownOpen)}
                      >
                        <input
                          type="text"
                          className={styles.selectInputText}
                          placeholder="Марка авто"
                          value={carSearchQuery}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            setCarSearchQuery(e.target.value)
                            if (!isCarDropdownOpen) setIsCarDropdownOpen(true)
                          }}
                          onFocus={() => setIsCarDropdownOpen(true)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const trimmed = carSearchQuery.trim()
                              if (trimmed) {
                                const matched = vehicleMarks.find(
                                  (m) => m.name.toLowerCase() === trimmed.toLowerCase()
                                )
                                if (matched) {
                                  handleSelectCarBrand(matched.name)
                                } else {
                                  updateQuery({ brand: trimmed.toLowerCase() })
                                }
                              }
                            }
                          }}
                        />
                        {carSearchQuery ? (
                          <div
                            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0 4px', color: '#7A8580', fontSize: '16px' }}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleClearCarBrand()
                            }}
                            title="Очистить"
                          >
                            ✕
                          </div>
                        ) : (
                          <div className={`${styles.selectChevron} ${isCarDropdownOpen ? styles.selectChevronOpen : ''}`}>
                            <CatalogChevron />
                          </div>
                        )}
                      </div>
                    )}

                    {isCarDropdownOpen && (
                      <div className={styles.dropdownMenu}>
                        {isMarksLoading && filteredCarBrands.length === 0 ? (
                          <div style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '70%' }} />
                            <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '85%' }} />
                            <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '60%' }} />
                          </div>
                        ) : (
                          filteredCarBrands.slice(0, 9).map((bName) => (
                            <div
                              key={bName}
                              className={`${styles.dropdownItem} ${carSearchQuery === bName ? styles.dropdownItemSelected : ''}`}
                              onClick={() => handleSelectCarBrand(bName)}
                            >
                              {bName}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {(facetAvailability.hasPartTypes || !facetAvailability.hasFacetsLoaded) && (
                  <div className={styles.section} ref={partDropdownRef}>
                    <div className={styles.sectionHeader}>Тип товара</div>
                    <div className={styles.inputDropdownContainer}>
                      {(isLoading || isFacetsLoading) && !currentPartName && urlParams.partTypeId ? (
                        <div className={`${styles.inputSkeleton} ${styles.shimmer}`} />
                      ) : (
                        <div
                          className={`${styles.selectInputWrapper} ${isPartDropdownOpen ? styles.selectInputWrapperOpen : ''}`}
                          onClick={() => setIsPartDropdownOpen(!isPartDropdownOpen)}
                        >
                          <input
                            type="text"
                            className={styles.selectInputText}
                            placeholder="Название товара"
                            value={currentPartName}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              setCurrentPartName(e.target.value)
                              if (!isPartDropdownOpen) setIsPartDropdownOpen(true)
                            }}
                            onFocus={() => setIsPartDropdownOpen(true)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const trimmed = currentPartName.trim()
                                if (trimmed) {
                                  const matched = availablePartTypes.find(
                                    (pt) => pt.name.toLowerCase() === trimmed.toLowerCase()
                                  )
                                  if (matched) {
                                    handleSelectPartType(matched)
                                  } else {
                                    updateQuery({ query: trimmed })
                                  }
                                }
                              }
                            }}
                          />
                          {currentPartName ? (
                            <div
                              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0 4px', color: '#7A8580', fontSize: '16px' }}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleClearPartType()
                              }}
                              title="Очистить"
                            >
                              ✕
                            </div>
                          ) : (
                            <div className={`${styles.selectChevron} ${isPartDropdownOpen ? styles.selectChevronOpen : ''}`}>
                              <CatalogChevron />
                            </div>
                          )}
                        </div>
                      )}

                      {isPartDropdownOpen && (
                        <div className={styles.dropdownMenu}>
                          {isFacetsLoading && availablePartTypes.length === 0 ? (
                            <div style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '70%' }} />
                              <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '85%' }} />
                              <div className={`${styles.categorySkeletonItem} ${styles.shimmer}`} style={{ width: '60%' }} />
                            </div>
                          ) : (
                            availablePartTypes.slice(0, 9).map((pt) => (
                              <div
                                key={pt.id}
                                className={`${styles.dropdownItem} ${currentPartName === pt.name ? styles.dropdownItemSelected : ''}`}
                                onClick={() => handleSelectPartType(pt)}
                              >
                                <span>{pt.name}</span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className={styles.section}>
                  <div className={styles.sectionHeader}>Срок получения</div>
                  <div className={styles.chipsContainer}>
                    {isLoading && !facetsData ? (
                      [72, 116, 84, 88, 76].map((w, idx) => (
                        <div
                          key={idx}
                          className={`${styles.chipSkeleton} ${styles.shimmer}`}
                          style={{ width: `${w}px` }}
                        />
                      ))
                    ) : (
                      ['Сегодня', 'Сегодня-завтра', 'До 5 дней', 'До 10 дней', 'Неважно'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`${styles.chip} ${selectedDelivery === opt ? styles.chipActive : ''}`}
                          onClick={() => {
                            setSelectedDelivery(opt)
                            if (opt === 'Сегодня') updateQuery({ 'in_stock': 'true' })
                            else updateQuery({ 'in_stock': null })
                          }}
                        >
                          {opt}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {(facetAvailability.hasPrice || !facetAvailability.hasFacetsLoaded) && (
                  <div className={styles.section}>
                    <div className={styles.sectionHeader}>Цена</div>
                    <div className={styles.priceInputs}>
                      {(isLoading || isFacetsLoading) && effectivePriceRange?.min == null && !localMinPrice && !localMaxPrice ? (
                        <>
                          <div className={`${styles.priceInputSkeleton} ${styles.shimmer}`} />
                          <div className={`${styles.priceInputSkeleton} ${styles.shimmer}`} />
                        </>
                      ) : (
                        <>
                          <div className={styles.priceInputWrapper}>
                            <input
                              type="text"
                              inputMode="numeric"
                              className={styles.priceInput}
                              placeholder={
                                effectivePriceRange?.min != null
                                  ? (isMinPriceFocused ? String(effectivePriceRange.min) : `от ${effectivePriceRange.min.toLocaleString('ru-RU')} ₽`)
                                  : ''
                              }
                              value={
                                isMinPriceFocused
                                  ? localMinPrice
                                  : (localMinPrice ? `от ${Number(localMinPrice).toLocaleString('ru-RU')} ₽` : '')
                              }
                              onFocus={() => setIsMinPriceFocused(true)}
                              onChange={(e) => {
                                const num = e.target.value.replace(/\D/g, '')
                                setLocalMinPrice(num)
                              }}
                              onBlur={() => {
                                setIsMinPriceFocused(false)
                                handlePriceBlur()
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  (e.target as HTMLInputElement).blur()
                                }
                              }}
                            />
                          </div>
                          <div className={styles.priceInputWrapper}>
                            <input
                              type="text"
                              inputMode="numeric"
                              className={styles.priceInput}
                              placeholder={
                                effectivePriceRange?.max != null
                                  ? (isMaxPriceFocused ? String(effectivePriceRange.max) : `до ${effectivePriceRange.max.toLocaleString('ru-RU')} ₽`)
                                  : ''
                              }
                              value={
                                isMaxPriceFocused
                                  ? localMaxPrice
                                  : (localMaxPrice ? `до ${Number(localMaxPrice).toLocaleString('ru-RU')} ₽` : '')
                              }
                              onFocus={() => setIsMaxPriceFocused(true)}
                              onChange={(e) => {
                                const num = e.target.value.replace(/\D/g, '')
                                setLocalMaxPrice(num)
                              }}
                              onBlur={() => {
                                setIsMaxPriceFocused(false)
                                handlePriceBlur()
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  (e.target as HTMLInputElement).blur()
                                }
                              }}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {(facetAvailability.hasBrands || !facetAvailability.hasFacetsLoaded) && (
                  <div className={styles.section}>
                    <div className={styles.sectionHeader}>Бренд</div>

                    {!isBrandExpanded ? (
                      <>
                        <div className={styles.chipsContainer}>
                          {(isLoading || (isFacetsLoading && availableBrands.length === 0)) ? (
                            [74, 92, 60, 84, 100, 68, 80].map((w, idx) => (
                              <div
                                key={idx}
                                className={`${styles.chipSkeleton} ${styles.shimmer}`}
                                style={{ width: `${w}px` }}
                              />
                            ))
                          ) : (
                            initialBrands.slice(0, 9).map((brand) => {
                              const isSelected = selectedBrands.includes(brand.toLowerCase())
                              return (
                                <button
                                  key={brand}
                                  type="button"
                                  className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                                  onClick={() => toggleBrand(brand)}
                                >
                                  {brand}
                                </button>
                              )
                            })
                          )}
                        </div>
                        {availableBrands.length > 9 && (
                          <button
                            type="button"
                            className={styles.toggleExpandBtn}
                            onClick={() => setIsBrandExpanded(true)}
                          >
                            <span>Показать все</span>
                            <CatalogChevron width={14} height={14} rotation="down" />
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <div className={styles.brandSearchWrapper}>
                          <input
                            type="text"
                            className={styles.brandSearchInput}
                            placeholder="Найти бренд"
                            value={brandSearchQuery}
                            onChange={(e) => setBrandSearchQuery(e.target.value)}
                          />
                        </div>

                        <div className={styles.brandLettersScrollArea}>
                          {Object.entries(filteredLettersBrands).map(([letter, list]) => (
                            <div key={letter} className={styles.brandLetterGroup}>
                              <div className={styles.brandLetterTitle}>{letter}</div>
                              <div className={styles.brandChipsGroup}>
                                {list.map((item) => {
                                  const isSelected = selectedBrands.includes(item.name.toLowerCase())
                                  return (
                                    <button
                                      key={item.name}
                                      type="button"
                                      className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                                      onClick={() => toggleBrand(item.name)}
                                    >
                                      <span>{item.name}</span>
                                      {item.count !== undefined && item.count > 0 && (
                                        <span style={{ marginLeft: '4px', opacity: 0.6, fontSize: '11px' }}>{item.count}</span>
                                      )}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          className={styles.toggleExpandBtn}
                          onClick={() => setIsBrandExpanded(false)}
                        >
                          <span>Свернуть</span>
                          <CatalogChevron width={14} height={14} rotation="up" />
                        </button>
                      </>
                    )}
                  </div>
                )}

                {(facetAvailability.hasCondition || !facetAvailability.hasFacetsLoaded) && (
                  <div className={styles.section}>
                    <div className={styles.sectionHeader}>Состояние</div>
                    <div className={styles.chipsContainer}>
                      {isLoading && !facetsData ? (
                        [68, 92, 64].map((w, idx) => (
                          <div
                            key={idx}
                            className={`${styles.chipSkeleton} ${styles.shimmer}`}
                            style={{ width: `${w}px` }}
                          />
                        ))
                      ) : (
                        availableConditionChips.map((cond) => (
                          <button
                            key={cond}
                            type="button"
                            className={`${styles.chip} ${selectedCondition === cond ? styles.chipActive : ''}`}
                            onClick={() => {
                              setSelectedCondition(cond)
                              if (cond === 'Новые') updateQuery({ is_used: 'false', condition: 'new' })
                              else if (cond === 'С пробегом') updateQuery({ is_used: 'true', condition: 'used' })
                              else updateQuery({ is_used: null, condition: null })
                            }}
                          >
                            {cond}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                <div className={styles.section}>
                  <div className={styles.sectionHeader}>Происхождение</div>
                  <div className={styles.chipsContainer}>
                    {isLoading && !facetsData ? (
                      [80, 72, 48].map((w, idx) => (
                        <div
                          key={idx}
                          className={`${styles.chipSkeleton} ${styles.shimmer}`}
                          style={{ width: `${w}px` }}
                        />
                      ))
                    ) : (
                      ['Оригинал', 'Аналог', 'Все'].map((orig) => (
                        <button
                          key={orig}
                          type="button"
                          className={`${styles.chip} ${selectedOrigin === orig ? styles.chipActive : ''}`}
                          onClick={() => {
                            setSelectedOrigin(orig)
                            if (orig === 'Оригинал') updateQuery({ is_original: 'true', origin: 'original' })
                            else if (orig === 'Аналог') updateQuery({ is_original: 'false', origin: 'analog' })
                            else updateQuery({ is_original: null, origin: null })
                          }}
                        >
                          {orig}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {(facetAvailability.hasSide || !facetAvailability.hasFacetsLoaded) && (
                  <div className={styles.section}>
                    <div className={styles.sectionHeader}>Сторона установки</div>
                    <div className={styles.chipsContainer}>
                      {isLoading && !facetsData ? (
                        [68, 72, 84, 70, 64].map((w, idx) => (
                          <div
                            key={idx}
                            className={`${styles.chipSkeleton} ${styles.shimmer}`}
                            style={{ width: `${w}px` }}
                          />
                        ))
                      ) : (
                        availableSideChips.map((side) => {
                          const isSelected = selectedSide === side
                          return (
                            <button
                              key={side}
                              type="button"
                              className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                              onClick={() => handleSideSelect(side)}
                            >
                              {side}
                            </button>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}

                <div className={styles.section}>
                  <div className={styles.sectionHeader}>Дополнительно</div>
                  <div className={styles.chipsContainer}>
                    {isLoading && !facetsData ? (
                      [104, 112, 100, 70].map((w, idx) => (
                        <div
                          key={idx}
                          className={`${styles.chipSkeleton} ${styles.shimmer}`}
                          style={{ width: `${w}px` }}
                        />
                      ))
                    ) : (
                      ['Топ магазин', 'Рейтинг от 4.5', 'Есть возврат', 'С фото'].map((extra) => {
                        const isSelected = selectedExtras.includes(extra)
                        return (
                          <button
                            key={extra}
                            type="button"
                            className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                            onClick={() => {
                              setSelectedExtras(prev =>
                                isSelected ? prev.filter(e => e !== extra) : [...prev, extra]
                              )
                              if (extra === 'С фото') {
                                updateQuery({ has_photos: isSelected ? null : 'true' })
                              }
                            }}
                          >
                            {extra}
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    )
  }
)

SidebarFilters.displayName = 'SidebarFilters'

export default SidebarFilters
