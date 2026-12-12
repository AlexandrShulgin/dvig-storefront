'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './Catalog.module.css'
import CatalogJsonLd, { type CatalogSeo } from '../CatalogJsonLd'
import CatalogCardsList from '@/features/Catalog/Desktop/Components/CardsList/CatalogCardsList'
import CatalogCard from '@/features/Catalog/Desktop/Components/CatalogCard/CatalogCard'
import CatalogCardSkeleton from '@/features/Catalog/Desktop/Components/CatalogCard/CatalogCardSkeleton'
import { useIsMobile } from '@/hooks/useIsMobile'
import SidebarFilters from '@/features/Catalog/Desktop/Components/SidebarFilters/SidebarFilters'
import { useAppStore } from '@/store/appStore'
import MobileCatalog from '@/features/Catalog/Mobile/MobileCatalog'
import MobileFilters from '@/ui/Mobile/MobileFilters/MobileFilters'
import { useCatalogLogic } from '@/hooks/useCatalogLogic'
import { Category } from '@/app/api/catalog/categories'
import { useLocation } from '@/hooks/useLocation'
import { getCityInLocation } from '@/utils/cityDeclension'
import { buildCatalogPath } from '@/utils/navigation'
import CatalogListIcon from '@/ui/IconsV2/Desktop/CatalogListIcon'
import CatalogTilesIcon from '@/ui/IconsV2/Desktop/CatalogTilesIcon'
import SortDropdown, { SortOption } from './Components/SortDropdown/SortDropdown'
import CatalogEmptyState from './Components/CatalogEmptyState/CatalogEmptyState'

const sortOptions: SortOption[] = [
  { id: 'relevance', name: 'Популярные' },
  { id: 'price_asc', name: 'Подешевле' },
  { id: 'price_desc', name: 'Подороже' }
]

interface CatalogProps {
  partTypeId: number
  initialPartName?: string
  slug: string | string[]
  seoText?: string
  h1?: string
  initialCategories?: Category[]
  seo?: CatalogSeo
}

const Catalog: React.FC<CatalogProps> = ({ partTypeId, initialPartName, slug, seoText, h1, initialCategories, seo }) => {
  const {
    displayedParts,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    observerTarget,
    urlParams,
    currentPartName,
    currentMarkName,
    currentEngineName,
    priceRange,
    category,
    parentCategory,
    facetsData,
    isFacetsLoading,
    appliedFilters
  } = useCatalogLogic({ initialCategories, initialPartName, initialPartTypeId: partTypeId })

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [selectedSortId, setSelectedSortId] = useState('relevance')
  const sortTriggerRef = useRef<HTMLDivElement>(null)

  const isMobile = useIsMobile()
  const router = useRouter()

  const isMobileFiltersOpen = useAppStore((state) => state.isMobileFiltersOpen)
  const closeMobileFilters = useAppStore((state) => state.closeMobileFilters)
  const setHeaderType = useAppStore((state) => state.setHeaderType)

  const { selectedCity } = useLocation()
  const cityInLocation = selectedCity ? getCityInLocation(selectedCity.name) : 'Екатеринбурге'

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isMobile) {
        setHeaderType('catalog')
      }
    }, 0)

    return () => {
      clearTimeout(timer)
      setHeaderType('default')
    }
  }, [isMobile, setHeaderType])

  const breadcrumbs = (() => {
    const items: Array<{ label: string; path?: string }> = [
      { label: 'Двиг', path: '/used' }
    ]

    if (parentCategory) {
      items.push({
        label: parentCategory.name,
        path: buildCatalogPath(urlParams, null, {
          categorySlug: parentCategory.slug,
          categoryId: parentCategory.id,
          partTypeId: null,
          engineId: null
        })
      })
    }

    if (category) {
      items.push({
        label: category.name,
        path: buildCatalogPath(urlParams, null, {
          categorySlug: category.slug,
          categoryId: category.id,
          partTypeId: null,
          engineId: null
        })
      })
    }

    return items
  })()

  if (isMobile) {
    return <MobileCatalog {...{ partTypeId, slug, seoText, h1, initialCategories, seo, initialPartName }} />
  }

  return (
    <div className={styles.catalog}>
      <CatalogJsonLd seo={seo} parts={displayedParts} />
      <div className={styles.catalogContent}>
        <div className={styles.header}>
          <nav className={styles.caregories} aria-label="Хлебные крошки">
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1
              return (
                <React.Fragment key={index}>
                  <Link
                    href={item.path || '#'}
                    className={styles.category}
                  >
                    {item.label}
                  </Link>
                  {!isLast && <span className={styles.breadcrumbDot}>·</span>}
                </React.Fragment>
              )
            })}
          </nav>
          <h1 className={styles.title} suppressHydrationWarning>{h1 || 'Каталог запчастей'}</h1>
          <p className={styles.description}>в {cityInLocation}</p>
        </div>

        <div className={styles.main}>
          <SidebarFilters
            initialPartName={currentPartName || initialPartName}
            initialMarkName={currentMarkName}
            initialEngineName={currentEngineName}
            priceRange={priceRange}
            initialCategories={initialCategories}
            facetsData={facetsData}
            isFacetsLoading={isFacetsLoading}
            isLoading={isLoading}
          />
          <div className={styles.mainContent}>
            {(displayedParts.length > 0 || isLoading || isFetching) && (
              <>
                <div className={styles.catalogControls}>
                  <div className={styles.sortBlock}>
                    <SortDropdown 
                      options={sortOptions}
                      selectedId={selectedSortId}
                      isOpen={isSortOpen}
                      onToggle={() => setIsSortOpen(!isSortOpen)}
                      onClose={() => setIsSortOpen(false)}
                      onSelect={(option) => setSelectedSortId(option.id)}
                      triggerRef={sortTriggerRef}
                      triggerClassName={styles.sortTrigger}
                    />
                  </div>
                  <div className={styles.viewSwitcher}>
                    <button
                      type="button"
                      aria-label="Список"
                      className={`${styles.switchBtn} ${viewMode === 'list' ? styles.switchBtnActive : ''}`}
                      onClick={() => setViewMode('list')}
                    >
                      <CatalogListIcon active={viewMode === 'list'} />
                    </button>
                    <button
                      type="button"
                      aria-label="Сетка"
                      className={`${styles.switchBtn} ${viewMode === 'grid' ? styles.switchBtnActive : ''}`}
                      onClick={() => setViewMode('grid')}
                    >
                      <CatalogTilesIcon active={viewMode === 'grid'} />
                    </button>
                  </div>
                </div>
              </>
            )}

            {displayedParts.length > 0 ? (
              <>
                <CatalogCardsList viewMode={viewMode}>
                  {displayedParts.map((part) => (
                    <CatalogCard key={part.id} part={part} viewMode={viewMode} />
                  ))}
                  {(isLoading || isFetching) && (
                    Array.from({ length: 4 }).map((_, index) => (
                      <CatalogCardSkeleton key={`skeleton-${index}`} viewMode={viewMode} />
                    ))
                  )}
                </CatalogCardsList>

                {hasNextPage && (
                  <button
                    type="button"
                    className={styles.showMoreButton}
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                  >
                    {isFetchingNextPage ? (
                      'Загрузка...'
                    ) : (
                      <div className={styles.showMoreInner}>
                        <span>Показать ещё 24</span>
                        <div className={styles.showMoreDots}>
                          <span className={styles.showMoreDot1} />
                          <span className={styles.showMoreDot2} />
                          <span className={styles.showMoreDot3} />
                        </div>
                      </div>
                    )}
                  </button>
                )}
                <div ref={observerTarget} style={{ height: '20px', width: '100%' }}></div>
              </>
            ) : (isLoading || isFetching) ? (
              <CatalogCardsList viewMode={viewMode}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <CatalogCardSkeleton key={`skeleton-${index}`} viewMode={viewMode} />
                ))}
              </CatalogCardsList>
            ) : null}

            {displayedParts.length === 0 && !isLoading && !isFetching && (
              <CatalogEmptyState onReset={() => router.push(window.location.pathname, { scroll: false })} />
            )}

            {seoText && (
              <div
                className={styles.seoText}
                dangerouslySetInnerHTML={{ __html: seoText }}
              />
            )}
          </div>
        </div>
      </div>

      {isMobile && (
        <MobileFilters
          isOpen={isMobileFiltersOpen}
          onClose={closeMobileFilters}
        />
      )}
    </div>
  )
}

export default Catalog
