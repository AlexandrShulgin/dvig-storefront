'use client'

import React, { useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './MobileReturns.module.css'
import { useAppStore } from '@/store/appStore'
import { useGetCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import MainBlock from '@/features/Main/Desktop/Components/MainBlock/MainBlock'
import { useIsMobile } from '@/hooks/useIsMobile'

const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20834"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const TelegramIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="10" fill="url(#tgGradReturns)" />
    <path
      d="M19.6 8.82L17.49 19.8C17.49 19.8 17.19 20.56 16.39 20.2L11.53 16.34L11.51 16.33C12.16 15.72 17.25 10.99 17.47 10.77C17.82 10.44 17.6 10.24 17.2 10.5L9.69 15.43L6.8 14.42C6.8 14.42 6.34 14.25 6.3 13.88C6.25 13.52 6.81 13.32 6.81 13.32L18.62 8.53C18.62 8.53 19.6 8.09 19.6 8.82Z"
      fill="white"
    />
    <defs>
      <linearGradient id="tgGradReturns" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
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
    <rect width="28" height="28" rx="10" fill="url(#maxGradReturns)" />
    <circle cx="14" cy="14" r="5" fill="white" />
    <defs>
      <linearGradient id="maxGradReturns" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#44CCFF" />
        <stop offset="0.66" stopColor="#5533EE" />
        <stop offset="1" stopColor="#9933DD" />
      </linearGradient>
    </defs>
  </svg>
)

const RECOMMENDED_PRODUCTS = [
  {
    id: 101,
    price: 19993,
    brand: 'LUZAR',
    article: 'LAC 0701',
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ ...',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/assets/imgs/orders/prod_compressor.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 102,
    price: 243,
    brand: 'ARNEZI',
    article: 'A0103017',
    name: 'Щетка для зачистки клемм аккумулятора',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/orders/order_prod_arnezi.png',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 103,
    price: 495000,
    brand: 'MITSUBISHI',
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/assets/imgs/orders/prod_engine.png',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 104,
    price: 559,
    brand: 'MANN-FILTER',
    article: 'H1017N',
    name: 'Фильтр масляный',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/orders/order_prod_mann.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 105,
    price: 10000,
    oldPrice: 11000,
    brand: 'LEXUS',
    name: 'Редуктор задний Lexus RX450H GYL25 2GR',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/assets/imgs/orders/order_item_4.png',
    dots: 2,
    activeDot: 0,
  },
  {
    id: 106,
    price: 1747,
    brand: 'OSRAM',
    article: '5201DWP-1BL',
    name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 10X1 1шт',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/orders/order_prod_osram.png',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 107,
    price: 1500,
    brand: 'NISSAN',
    name: 'Бампер передний Nissan Skyline V36',
    city: 'Из Уссурийска',
    cityStatus: 'delivery' as const,
    image: '/assets/imgs/orders/prod_skyline.png',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 108,
    price: 15000,
    brand: 'NISSAN',
    name: 'Крыша Nissan Leaf ZE1',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/images/orders/order_prod_nissan.png',
    dots: 4,
    activeDot: 0,
  },
]

const MobileReturns: React.FC = () => {
  const router = useRouter()
  const isDesktop = useIsMobile() === false
  const setHeaderType = useAppStore((state) => state.setHeaderType)

  const requirePhotos = !isDesktop || process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true'
  const { data: catalogProductsData, isLoading: isRecsLoading } = useGetCatalogProducts({
    page_size: 16,
    sort: 'new',
    has_photo: requirePhotos || undefined,
    has_photos: requirePhotos || undefined,
    in_stock: true,
    include_count: false,
  })

  const catalogRecommendations = useMemo(() => {
    const results = catalogProductsData?.results ?? []
    const usable = filterAndSortCatalogProducts(results)
    return (usable.length > 0 ? usable : results).slice(0, 16)
  }, [catalogProductsData])
  const recommendedProductsList = catalogRecommendations.length ? catalogRecommendations : RECOMMENDED_PRODUCTS

  useEffect(() => {
    setHeaderType('none')
    return () => setHeaderType('default')
  }, [setHeaderType])

  return (
    <div className={styles.container}>
      <div className={styles.emptyCard}>
        <div className={styles.topBar}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => router.back()}
            aria-label="Назад"
          >
            <BackArrowIcon />
          </button>
          <h1 className={styles.pageTitle}>Возвраты</h1>
          <div className={styles.topBarSpacer} />
        </div>

        <div className={styles.emptyContent}>
          <h2 className={styles.emptyTitle}>У вас пока нет возвратов</h2>
          <p className={styles.emptySubtitle}>
            Когда они появятся, мы покажем их на этой странице
          </p>
        </div>
      </div>

      {isDesktop && (isRecsLoading || catalogRecommendations.length > 0) && (
        <MainBlock title="Может быть интересно" type="part" isLoading={isRecsLoading}
          products={catalogRecommendations} />
      )}

      {!isDesktop && <div className={styles.recommendCard}>
        <div className={styles.recommendSection}>
          <h2 className={styles.recommendTitle}>Может быть интересно</h2>

          <div className={styles.productsGrid}>
            {isRecsLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <MainCardMSkeleton key={`rec-skel-${idx}`} />
              ))
            ) : (
              recommendedProductsList.map((item) => 'cityStatus' in item ? (
                <MainCardM key={`rec-${item.id}`} placeholderData={item} type="part" />
              ) : (
                <MainCardM key={`rec-${item.id}`} product={item} type="part" />
              ))
            )}
          </div>
        </div>

        <div className={styles.footerContainer}>
          <footer className={styles.footerInner}>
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
        </div>
      </div>}
    </div>
  )
}

export default MobileReturns
