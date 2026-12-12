'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import styles from './MobileFavourite.module.css'
import { useAppStore } from '@/store/appStore'
import { useGetUserFavorites } from '@/app/api/user/favorites'
import { useInfiniteCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import { useCurrentFavourites } from '@/store/favouriteStore'
import { useAuthStore } from '@/store/authStore'
import { getProductImageUrl } from '@/utils/productImages'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import MainCard from '@/features/Main/Desktop/Components/MainCard/MainCard'
import MainBlock from '@/features/Main/Desktop/Components/MainBlock/MainBlock'
import { useIsMobile } from '@/hooks/useIsMobile'
import SortModal from './Components/SortModal/SortModal'
import MobileCatalogFilters from '@/features/Catalog/Mobile/Components/MobileCatalogFilters/MobileCatalogFilters'

const SearchIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.5859 15.5833L19.2526 19.25" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.4167 10.0833C17.4167 6.03324 14.1334 2.75 10.0833 2.75C6.03324 2.75 2.75 6.03324 2.75 10.0833C2.75 14.1334 6.03324 17.4167 10.0833 17.4167C14.1334 17.4167 17.4167 14.1334 17.4167 10.0833Z" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ArrowLeftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CancelCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3307 10C18.3307 5.39763 14.5997 1.66667 9.9974 1.66667C5.39502 1.66667 1.66406 5.39763 1.66406 10C1.66406 14.6023 5.39502 18.3333 9.9974 18.3333C14.5997 18.3333 18.3307 14.6023 18.3307 10Z"
      fill="#7A8580"
      stroke="#7A8580"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.4995 12.5L10 10.0003M10 10.0003L7.5 7.5M10 10.0003L7.50053 12.5M10 10.0003L12.5 7.5"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const TelegramIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="10" fill="url(#tgGradFav)" />
    <path
      d="M19.6 8.82L17.49 19.8C17.49 19.8 17.19 20.56 16.39 20.2L11.53 16.34L11.51 16.33C12.16 15.72 17.25 10.99 17.47 10.77C17.82 10.44 17.6 10.24 17.2 10.5L9.69 15.43L6.8 14.42C6.8 14.42 6.34 14.25 6.3 13.88C6.25 13.52 6.81 13.32 6.81 13.32L18.62 8.53C18.62 8.53 19.6 8.09 19.6 8.82Z"
      fill="white"
    />
    <defs>
      <linearGradient id="tgGradFav" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2AABEE" />
        <stop offset="1" stopColor="#229ED9" />
      </linearGradient>
    </defs>
  </svg>
)

const WhatsappIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="10" fill="#25D366" />
    <path
      d="M14 6C9.58 6 6 9.58 6 14C6 15.54 6.44 16.98 7.2 18.21L6.34 21.66L9.88 20.82C11.08 21.56 12.5 22 14 22C18.42 22 22 18.42 22 14C22 9.58 18.42 6 14 6ZM18.06 17.38C17.89 17.86 17.21 18.26 16.66 18.38C16.28 18.46 15.79 18.52 14.12 17.82C11.99 16.93 10.62 14.77 10.51 14.63C10.41 14.49 9.66 13.5 9.66 12.47C9.66 11.45 10.18 10.95 10.39 10.74C10.56 10.56 10.84 10.48 11.11 10.48C11.2 10.48 11.28 10.48 11.35 10.49C11.56 10.5 11.66 10.51 11.8 10.85C11.97 11.26 12.39 12.28 12.44 12.39C12.5 12.49 12.55 12.63 12.48 12.77C12.41 12.91 12.36 12.97 12.25 13.1C12.15 13.22 12.04 13.32 11.94 13.44C11.82 13.57 11.7 13.71 11.84 13.95C11.98 14.19 12.46 14.97 13.17 15.6C14.08 16.41 14.83 16.67 15.1 16.78C15.31 16.87 15.55 16.85 15.7 16.69C15.89 16.48 16.12 16.15 16.36 15.82C16.53 15.58 16.74 15.61 16.98 15.7C17.22 15.79 18.5 16.42 18.76 16.55C19.02 16.68 19.19 16.74 19.26 16.85C19.32 16.97 19.32 17.51 18.06 17.38Z"
      fill="white"
    />
  </svg>
)

const VkIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="10" fill="#0077FF" />
    <path
      d="M14.69 18.9C9.42 18.9 6.42 15.22 6.3 9.1H8.94C9.02 13.59 10.97 15.49 12.51 15.89V9.1H14.99V12.98C16.51 12.81 18.11 11.04 18.65 9.1H21.13C20.93 10.11 20.52 11.06 19.94 11.9C19.36 12.74 18.61 13.45 17.75 13.99C18.71 14.47 19.56 15.16 20.24 16.01C20.92 16.86 21.42 17.84 21.7 18.9H18.97C18.72 17.98 18.21 17.16 17.5 16.54C16.79 15.91 15.92 15.52 14.99 15.4V18.9H14.69Z"
      fill="white"
    />
  </svg>
)

const MaxIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="10" fill="url(#maxGradFav)" />
    <circle cx="14" cy="14" r="5" fill="white" />
    <defs>
      <linearGradient id="maxGradFav" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#44CCFF" />
        <stop offset="0.66" stopColor="#5533EE" />
        <stop offset="1" stopColor="#9933DD" />
      </linearGradient>
    </defs>
  </svg>
)

export interface FavoriteProductItem {
  id: number
  slug?: string
  price: number
  oldPrice?: number
  brand: string
  article?: string
  name: string
  city: string
  cityStatus: 'local' | 'delivery'
  image: string
  dots: number
  activeDot: number
  isContain?: boolean
  inStock?: boolean
}

const MobileFavourite: React.FC = () => {
  const setFooterType = useAppStore((state) => state.setFooterType)
  const openMobileFilters = useAppStore((state) => state.openMobileFilters)

  const [isSearchMode, setIsSearchMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortId, setSortId] = useState('recent')
  const [isSortModalOpen, setIsSortModalOpen] = useState(false)
  const [onlyActual, setOnlyActual] = useState(false)

  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isDesktop = useIsMobile() === false
  const ProductCard = isDesktop ? MainCard : MainCardM
  const showAccountFavorites = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true' || isAuthorized
  const { data: userFavoritesData, isLoading: isFavoritesLoading } = useGetUserFavorites(showAccountFavorites)
  const requirePhotos = !isDesktop || process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true'
  const { data: catalogProductsData, isLoading: isRecLoading } = useInfiniteCatalogProducts({
    page_size: 16, has_photo: requirePhotos || undefined, has_photos: requirePhotos || undefined,
    in_stock: true, include_count: false,
  })
  const { items: storeItems, removeItem: storeRemoveItem } = useCurrentFavourites()

  const activeFavoritesList = useMemo(() => {
    if (showAccountFavorites && userFavoritesData?.items && Array.isArray(userFavoritesData.items)) {
      return userFavoritesData.items.map((fav) => ({
        id: fav.product.id,
        slug: fav.product.slug,
        price: fav.product.min_price || 0,
        brand: (typeof fav.product.brand === 'string' ? fav.product.brand : fav.product.brand?.name) || 'ДВИГ',
        article: fav.product.sku || fav.product.oem || undefined,
        name: fav.product.name,
        city: 'Екатеринбург',
        cityStatus: 'local' as const,
        image: getProductImageUrl(fav.product.images?.[0]) || '/assets/imgs/product-placeholder.png',
        dots: 1,
        activeDot: 0,
        inStock: true
      }))
    }

    if (storeItems.length > 0) {
      return storeItems.map((item) => ({
        id: item.id,
        price: item.price || 1200,
        brand: (typeof item.brand === 'string' ? item.brand : item.brand?.name) || 'ДВИГ',
        article: item.sku || item.oem || item.marking || undefined,
        name: item.name || '',
        city: 'Екатеринбург',
        cityStatus: 'local' as const,
        image: getProductImageUrl(item.images?.[0] || item.pictures?.[0] || item.image) || '/assets/imgs/product-placeholder.png',
        dots: 1,
        activeDot: 0,
        inStock: true
      }))
    }

    return []
  }, [showAccountFavorites, userFavoritesData, storeItems])

  const recommendedProductsList = useMemo(() => {
    return filterAndSortCatalogProducts(catalogProductsData?.pages?.[0]?.results ?? []).slice(0, 16)
  }, [catalogProductsData])

  React.useEffect(() => {
    if (isDesktop) return
    setFooterType('none')
    return () => setFooterType('default')
  }, [isDesktop, setFooterType])

  const handleRemoveFavoriteProduct = (id: number) => {
    storeRemoveItem(id)
  }

  const displayedFavorites = useMemo(() => {
    let list = [...activeFavoritesList]

    if (onlyActual) {
      list = list.filter((item) => item.inStock !== false)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          (item.article && item.article.toLowerCase().includes(q))
      )
    }

    if (sortId === 'price_asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortId === 'price_desc') {
      list.sort((a, b) => b.price - a.price)
    }

    return list
  }, [activeFavoritesList, searchQuery, sortId, onlyActual])

  if (isSearchMode) {
    return (
      <div className={styles.searchContainer}>
        <div className={styles.searchHeader}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => {
              setIsSearchMode(false)
              setSearchQuery('')
            }}
            aria-label="Назад"
          >
            <ArrowLeftIcon />
          </button>

          <div className={styles.searchPill}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Найти в избранном"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => setSearchQuery('')}
                aria-label="Очистить"
              >
                <CancelCircleIcon />
              </button>
            )}
          </div>
        </div>

        {searchQuery.trim() !== '' && (
          <>
            {displayedFavorites.length > 0 ? (
              <div className={styles.searchResultsGrid}>
                {displayedFavorites.map((item) => (
                  <ProductCard
                    key={item.id}
                    type="part"
                    placeholderData={item}
                    favIconType="crossed"
                    onFavClick={(id) => handleRemoveFavoriteProduct(id)}
                  />
                ))}
              </div>
            ) : (
              <div className={styles.searchEmptyText}>По вашему запросу ничего не найдено</div>
            )}
          </>
        )}
      </div>
    )
  }

  const hasFavorites = activeFavoritesList.length > 0

  return (
    <div className={styles.container}>
      <div className={`${styles.topCard} ${hasFavorites ? styles.topCardWithItems : styles.topCardEmpty}`}>
        <div className={styles.topHeaderRow}>
          <div className={styles.headerSpacer} />
          <h1 className={styles.topTitle}>Избранное</h1>
          <button
            type="button"
            className={styles.searchBtn}
            onClick={() => setIsSearchMode(true)}
            aria-label="Поиск в избранном"
          >
            <SearchIcon />
          </button>
        </div>

        {isFavoritesLoading ? (
          <>
            <MobileCatalogFilters
              className={styles.filtersBar}
              onSortClick={() => setIsSortModalOpen(true)}
              onFiltersClick={openMobileFilters}
              isSortActive={sortId !== 'recent'}
              onOnlyActualClick={() => setOnlyActual(!onlyActual)}
              isOnlyActualActive={onlyActual}
              showCatalogChips={false}
            />
            <div className={styles.favGrid}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <MainCardMSkeleton key={`fav-skel-${idx}`} />
              ))}
            </div>
          </>
        ) : hasFavorites ? (
          <>
            <MobileCatalogFilters
              className={styles.filtersBar}
              onSortClick={() => setIsSortModalOpen(true)}
              onFiltersClick={openMobileFilters}
              isSortActive={sortId !== 'recent'}
              onOnlyActualClick={() => setOnlyActual(!onlyActual)}
              isOnlyActualActive={onlyActual}
              showCatalogChips={false}
            />

            <div className={styles.favGrid}>
              {displayedFavorites.map((item) => (
                <ProductCard
                  key={item.id}
                  type="part"
                  placeholderData={item}
                  favIconType="crossed"
                  onFavClick={(id) => handleRemoveFavoriteProduct(id)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className={styles.emptyCardBox}>
            <h2 className={styles.emptyTitle}>В избранном пока нет товаров</h2>
            <p className={styles.emptySubtitle}>
              Когда они появятся, мы покажем их{'\n'}на этой странице
            </p>
          </div>
        )}
      </div>

      {isDesktop && (isRecLoading || recommendedProductsList.length > 0) && (
        <MainBlock title="Может быть интересно" type="part" isLoading={isRecLoading} products={recommendedProductsList} />
      )}

      {!isDesktop && <div className={styles.secondCard}>
        <section className={styles.recSection}>
          <h2 className={styles.recTitle}>Может быть интересно</h2>
          <div className={styles.recGrid}>
            {isRecLoading
              ? Array.from({ length: 6 }).map((_, idx) => (
                <MainCardMSkeleton key={`rec-skel-${idx}`} />
              ))
              : recommendedProductsList.map((prod) => (
                <MainCardM
                  key={`rec-${prod.id}`}
                  type="part"
                  product={prod}
                  favIconType="default"
                />
              ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <div className={styles.footerLinksRow}>
            <div className={styles.footerLinksCol}>
              <Link href="/catalog" className={styles.footerLink}>
                Каталог
              </Link>
            </div>

            <div className={styles.footerLinksCol}>
              <Link href="/help" className={styles.footerLink}>
                Помощь
              </Link>
              <button
                type="button"
                className={styles.footerLinkBtn}
                onClick={() => useAppStore.getState().openChat()}
              >
                Чат с поддержкой
              </button>
            </div>
          </div>

          <div className={styles.footerDescGroup}>
            <p className={styles.footerDescText}>
              Двиг.ру Екатеринбург — интернет-магазин автозапчастей и автотоваров
            </p>
            <p className={styles.footerDescText}>
              На сайте представлен большой выбор запчастей, шин, дисков и автотоваров для отечественных автомобилей и иномарок
            </p>
          </div>

          <div className={styles.footerLegalGroup}>
            <span className={styles.footerLegalText}>© ООО «Двиг.Ру»</span>
            <Link href="/terms" className={styles.footerLegalLink}>
              Пользовательское соглашение
            </Link>
            <Link href="/privacy" className={styles.footerLegalLink}>
              Политика конфиденциальности
            </Link>
          </div>

          <div className={styles.footerSocialsRow}>
            <a
              href="https://t.me"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="Telegram"
            >
              <TelegramIcon />
            </a>
            <a
              href="https://wa.me"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="WhatsApp"
            >
              <WhatsappIcon />
            </a>
            <a
              href="https://vk.com"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="VK"
            >
              <VkIcon />
            </a>
            <a
              href="https://ok.ru"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="MAX"
            >
              <MaxIcon />
            </a>
          </div>
        </footer>
      </div>}

      <SortModal
        isOpen={isSortModalOpen}
        onClose={() => setIsSortModalOpen(false)}
        currentSort={sortId}
        onSelect={setSortId}
      />
    </div>
  )
}

export default MobileFavourite
