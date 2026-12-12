'use client'
import React, { useEffect, useRef, useMemo } from 'react'
import styles from './Main.module.css'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useFilterStore } from '@/store/filterStore'
import { useLocation } from '@/hooks/useLocation'
import { useInfiniteCatalogProducts } from '@/app/api/catalog/products'
import CategoriesHero from './Components/CategoriesHero/CategoriesHero'
import MainBlock from './Components/MainBlock/MainBlock'
import MainCardSkeleton from './Components/MainCard/MainCardSkeleton'
import MobileMain from '../Mobile/MobileMain'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'

const Main = () => {
  const isMobile = useIsMobile()
  const { setAppliedFilters } = useFilterStore()
  const { selectedCity } = useLocation()

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useInfiniteCatalogProducts({
    sort: 'new',
    page_size: 20,
    has_photo: process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' ? undefined : true,
    has_photos: process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' ? undefined : true,
    in_stock: true,
    include_count: false
  })

  const rawProducts = data?.pages.flatMap(page => page.results) || []

  const allProducts = useMemo(() => {
    const validProducts = filterAndSortCatalogProducts(rawProducts)
    if (!selectedCity?.id && !selectedCity?.name) return validProducts
    const local: typeof rawProducts = []
    const others: typeof rawProducts = []
    validProducts.forEach(p => {
      const pCityId = p.seller?.city?.id || p.stock_items?.[0]?.warehouse?.city?.id
      const pCityName = p.seller?.city?.name || p.stock_items?.[0]?.warehouse?.city?.name
      if ((selectedCity.id && pCityId === selectedCity.id) || (selectedCity.name && pCityName && pCityName.toLowerCase() === selectedCity.name.toLowerCase())) {
        local.push(p)
      } else {
        others.push(p)
      }
    })
    return [...local, ...others]
  }, [rawProducts, selectedCity])

  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedFilters({})
    }, 0)
    return () => clearTimeout(timer)
  }, [setAppliedFilters])

  useEffect(() => {
    const currentTarget = observerTarget.current
    if (!currentTarget || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(currentTarget)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const renderContent = () => (
    <>
      <CategoriesHero cityId={selectedCity?.id} />
      <div className={styles.blocks}>
        <MainBlock isLoading={isLoading} type="part" products={allProducts} />
      </div>

      <div ref={observerTarget} style={{ height: 20, width: '100%' }} />

      {isFetchingNextPage && (
        <div className={styles.nextSkeletons}>
          {Array.from({ length: 5 }).map((_, index) => (
            <MainCardSkeleton key={`next-skeleton-${index}`} />
          ))}
        </div>
      )}
    </>
  )

  if (isMobile) {
    return <MobileMain />
  }

  return (
    <div className={styles.main}>
      {renderContent()}
    </div>
  )
}

export default Main
