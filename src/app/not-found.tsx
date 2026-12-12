'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import styles from './not-found.module.css'
import { useAppStore } from '@/store/appStore'
import { useIsMobile } from '@/hooks/useIsMobile'
import Magnifier from '@/ui/IconsV3/Magnifier'
import { useInfiniteCatalogProducts } from '@/app/api/catalog/products'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import MobileFooter from '@/ui/Footer/MobileFooter/MobileFooter'

export default function NotFound() {
  const setFooterType = useAppStore((state) => state.setFooterType)
  const setHeaderType = useAppStore((state) => state.setHeaderType)
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const isMobile = useIsMobile()

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useInfiniteCatalogProducts({
    sort: 'new',
    page_size: 20,
    has_photo: true,
    has_photos: true,
    in_stock: true
  })

  const rawProducts = data?.pages.flatMap((page) => page.results) || []
  const allProducts = React.useMemo(() => filterAndSortCatalogProducts(rawProducts), [rawProducts])
  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isMobile) {
      setFooterType('none')
      setHeaderType('none')
    } else {
      setFooterType('default')
      setHeaderType('default')
    }
    return () => {
      setFooterType('default')
      setHeaderType('default')
    }
  }, [isMobile, setFooterType, setHeaderType])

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

  if (!isMobile) {
    return (
      <div className={styles.pageWrapperDesktop}>
        <div className={styles.desktopInnerContent}>
          <h1 className={styles.desktopTitle}>Страница не найдена</h1>
          <p className={styles.desktopDescription}>
            Возможно, в адресе есть опечатка или страница больше недоступна
          </p>
          <Link href="/" className={styles.desktopHomeLink}>
            На главную
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.pageWrapperMobile}>
      <div className={styles.topCard}>
        <div className={styles.searchHeader}>
          <div className={styles.searchPill} onClick={() => openSearchModal()}>
            <Magnifier color="#7A8580" width={18} height={18} />
            <span className={styles.searchPlaceholder}>Найти на Двиге</span>
          </div>
        </div>

        <div className={styles.notFoundBlock}>
          <div className={styles.textGroup}>
            <h1 className={styles.title}>Страница не найдена</h1>
            <p className={styles.description}>
              {`Возможно, в адресе есть опечатка или\nстраница больше недоступна`}
            </p>
          </div>
          <Link href="/" className={styles.homeLink}>
            На главную
          </Link>
        </div>
      </div>

      <div className={styles.bottomCard}>
        <div className={styles.recommendationsSection}>
          <h2 className={styles.sectionTitle}>Может быть интересно</h2>
          <div className={styles.productsGrid}>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, index) => (
                <MainCardMSkeleton key={`skeleton-${index}`} />
              ))
            ) : (
              allProducts.map((product) => (
                <MainCardM key={product.id} product={product} type="part" />
              ))
            )}
          </div>

          <div ref={observerTarget} className={styles.observerTarget} />

          {isFetchingNextPage && (
            <div className={styles.productsGrid} style={{ marginTop: 12 }}>
              {Array.from({ length: 4 }).map((_, index) => (
                <MainCardMSkeleton key={`next-skeleton-${index}`} />
              ))}
            </div>
          )}
        </div>

        <MobileFooter />
      </div>
    </div>
  )
}
