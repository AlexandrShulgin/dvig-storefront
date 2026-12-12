'use client'

import React, { useEffect, useRef, useState, useMemo } from 'react'
import styles from './MobileMain.module.css'
import { useFilterStore } from '@/store/filterStore'
import { useInfiniteCatalogProducts } from '@/app/api/catalog/products'
import MainCardM from './Components/MainCardM/MainCardM'
import MainCardMSkeleton from './Components/MainCardM/MainCardMSkeleton'
import { useAppStore } from '@/store/appStore'
import { useLocation } from '@/hooks/useLocation'
import MobileCarSelect from '@/ui/Mobile/MobileCarSelect/MobileCarSelect'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'

const MobileMain = () => {
  const { setAppliedFilters } = useFilterStore()
  const isCarSelectModalOpen = useAppStore((state) => state.isCarSelectModalOpen)
  const openCarSelectModal = useAppStore((state) => state.openCarSelectModal)
  const closeCarSelectModal = useAppStore((state) => state.closeCarSelectModal)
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
      <div className={styles.blocks}>
        <div className={styles.partsGrid}>
          {isLoading ? (
            Array.from({ length: 10 }).map((_, index) => (
              <MainCardMSkeleton key={`skeleton-${index}`} />
            ))
          ) : (
            allProducts.map((product) => (
              <MainCardM key={product.id} product={product} type="part" />
            ))
          )}
        </div>

        <div ref={observerTarget} style={{ height: 20, width: '100%' }} />

        {isFetchingNextPage && (
          <div className={styles.partsGrid} style={{ marginTop: 12 }}>
            {Array.from({ length: 4 }).map((_, index) => (
              <MainCardMSkeleton key={`next-skeleton-${index}`} />
            ))}
          </div>
        )}
      </div>
    </>
  )

  const isCookieConsentVisible = useAppStore((state) => state.isCookieConsentVisible)

  const [buttonOpacity, setButtonOpacity] = useState(1)
  const lastScrollY = useRef(0)
  const directionAccumulator = useRef(0)
  const opacityAtDirectionChange = useRef(1)
  const currentOpacityRef = useRef(1)

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = Math.max(0, window.scrollY)
      const delta = scrollY - lastScrollY.current
      if (delta === 0) return

      if (scrollY < 10) {
        currentOpacityRef.current = 1
        setButtonOpacity(1)
        directionAccumulator.current = 0
        lastScrollY.current = scrollY
        return
      }

      const isScrollingDown = delta > 0
      const wasScrollingDown = directionAccumulator.current >= 0

      if (isScrollingDown !== wasScrollingDown) {
        directionAccumulator.current = 0
        opacityAtDirectionChange.current = currentOpacityRef.current
      }

      directionAccumulator.current += delta

      let nextOpacity = currentOpacityRef.current
      if (isScrollingDown) {
        if (directionAccumulator.current > 10) {
          nextOpacity = Math.max(0, opacityAtDirectionChange.current - (directionAccumulator.current - 10) / 40)
        }
      } else {
        const upDist = Math.abs(directionAccumulator.current)
        if (upDist > 10) {
          nextOpacity = Math.min(1, opacityAtDirectionChange.current + (upDist - 10) / 40)
        }
      }

      if (nextOpacity !== currentOpacityRef.current) {
        currentOpacityRef.current = nextOpacity
        setButtonOpacity(nextOpacity)
      }

      lastScrollY.current = scrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className={styles.main}>
      {renderContent()}
      {!isCookieConsentVisible && (
        <button
          className={styles.selectCarButton}
          style={{
            display: 'none',
            opacity: buttonOpacity,
            pointerEvents: buttonOpacity === 0 ? 'none' : 'all',
            visibility: buttonOpacity === 0 ? 'hidden' : 'visible',
            transition: 'none'
          }}
          onClick={() => openCarSelectModal()}
        >
          Выбрать автомобиль
        </button>
      )}

      <MobileCarSelect
        isOpen={isCarSelectModalOpen}
        onClose={() => closeCarSelectModal()}
      />
    </div>
  )
}

export default MobileMain
