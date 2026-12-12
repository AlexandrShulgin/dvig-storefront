'use client'

import React, { useState, useEffect, useRef } from 'react'
import styles from './ShopInfo.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface ShopInfoProps {
  shopName?: string
  shopAvatar?: string
  isTopStore?: boolean
  hasRating?: boolean
  hasReviews?: boolean
  rating?: number
  reviewsCount?: string
  reviewsTotalCount?: number
  ordersCount?: string
  experienceYears?: string
  subscribersCount?: string
  partsCount?: string
  searchQuery?: string
  onSearchChange?: (val: string) => void
  activeTab?: 'parts' | 'reviews' | 'about'
  onTabChange?: (tab: 'parts' | 'reviews' | 'about') => void
  sortType?: 'default' | 'positive' | 'negative'
  onSortTypeChange?: (sort: 'default' | 'positive' | 'negative') => void
}

export const formatReviewsCountPlural = (count: number): string => {
  const abs = Math.abs(count)
  const mod100 = abs % 100
  const mod10 = abs % 10
  let word = 'отзывов'
  if (mod100 >= 11 && mod100 <= 19) {
    word = 'отзывов'
  } else if (mod10 === 1) {
    word = 'отзыв'
  } else if (mod10 >= 2 && mod10 <= 4) {
    word = 'отзыва'
  }
  const formattedNum = count.toLocaleString('ru-RU')
  return `${formattedNum} ${word}`
}

const ShopInfo: React.FC<ShopInfoProps> = ({
  shopName = 'Двиг.ру',
  shopAvatar,
  isTopStore = true,
  hasRating = true,
  hasReviews = true,
  rating = 4.9,
  reviewsCount = '2К оценок',
  reviewsTotalCount,
  ordersCount = '772',
  experienceYears = '3 года',
  subscribersCount = '202',
  partsCount = '1.5 млн',
  searchQuery = '',
  onSearchChange,
  activeTab = 'parts',
  onTabChange,
  sortType,
  onSortTypeChange,
}) => {
  const [localSort, setLocalSort] = useState<'default' | 'positive' | 'negative'>('default')
  const [isSortModalOpen, setIsSortModalOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [avatarError, setAvatarError] = useState(false)

  const mainTabRef = useRef<HTMLButtonElement>(null)
  const reviewsTabRef = useRef<HTMLButtonElement>(null)
  const aboutTabRef = useRef<HTMLButtonElement>(null)
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 })

  useEffect(() => {
    const updateIndicator = () => {
      let targetRef = mainTabRef.current
      if (activeTab === 'about') targetRef = aboutTabRef.current
      else if (activeTab === 'reviews') targetRef = reviewsTabRef.current
      if (targetRef) {
        setIndicatorStyle({
          left: targetRef.offsetLeft,
          width: targetRef.offsetWidth,
        })
      }
    }
    updateIndicator()
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [activeTab])

  useEffect(() => {
    setAvatarError(false)
  }, [shopAvatar])

  const currentSort = sortType || localSort

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSelectSort = (sort: 'default' | 'positive' | 'negative') => {
    setLocalSort(sort)
    if (onSortTypeChange) {
      onSortTypeChange(sort)
    }
    setIsSortModalOpen(false)
  }

  const sortLabelText =
    currentSort === 'positive'
      ? 'Положительные'
      : currentSort === 'negative'
      ? 'Отрицательные'
      : 'По умолчанию'

  return (
    <div
      className={`${styles.container} ${
        activeTab !== 'reviews' || !hasReviews ? styles.containerNoSort : ''
      }`}
    >
      <div className={styles.storeBadge}>
        {shopAvatar && shopAvatar !== 'default' && !avatarError ? (
          <img
            src={shopAvatar}
            alt={shopName}
            className={styles.storeBadgeImg}
            onError={() => setAvatarError(true)}
          />
        ) : (
          <svg
            width="76"
            height="76"
            viewBox="0 0 76 76"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={styles.defaultLogoSvg}
          >
            <rect width="76" height="76" rx="38" fill="#161C19" />
            <g id="dvig-wordmark">
              <path d="M10.3953 33L16.5542 33L19.6897 41.0618L20.9495 41.0618L20.9495 43.5251L18.15 43.5251L18.15 42.8533L8.7995 42.8533L8.7995 43.5251L6 43.5251L6 41.0618L7.25979 41.0618L10.3953 33ZM12.4402 34.8475L14.5093 34.8475L16.9262 41.0618L10.0233 41.0618L12.4402 34.8475Z" fill="white" fillRule="evenodd" />
              <path d="M25.4883 33L33.2039 33C35.8929 33 36.4625 34.5856 36.4625 35.6438C36.4625 36.702 35.8929 37.2328 35.1747 37.6467C36.2128 37.997 37.0784 38.8662 37.0784 40.1643C37.0784 41.4624 36.2128 43.1892 33.3424 43.1892L25.4883 43.1892L25.4883 33ZM28.0639 34.8475L32.5431 34.8475C32.9218 34.8475 33.2849 34.9655 33.5527 35.1754C33.8204 35.3854 33.9709 35.6702 33.9709 35.9672C33.9709 36.2642 33.8204 36.549 33.5527 36.7589C33.2849 36.9689 32.9218 37.0869 32.5431 37.0869L30.5834 37.0869L29.1277 38.8224L32.7111 38.8224C33.1714 38.8224 33.6129 38.9551 33.9384 39.1914C34.2639 39.4276 34.4468 39.748 34.4468 40.0821C34.4468 40.4162 34.2639 40.7366 33.9384 40.9728C33.6129 41.209 33.1714 41.3417 32.7111 41.3417L28.0639 41.3417L28.0639 34.8475Z" fill="white" fillRule="evenodd" />
              <path d="M42.5078 33L45.0834 33L45.0834 39.6622L51.4103 33L53.9859 33L53.9859 43.1892L51.4103 43.1892L51.4103 36.527L45.0834 43.1892L42.5078 43.1892L42.5078 33Z" fill="white" fillRule="evenodd" />
              <path d="M59.9219 33L70.0002 33L70.0002 34.9035L62.4974 34.9035L62.4974 43.1892L59.9219 43.1892L59.9219 33Z" fill="white" fillRule="evenodd" />
            </g>
          </svg>
        )}
      </div>

      <div className={styles.titleRow}>
        <h1 className={styles.shopTitle}>{shopName}</h1>
      </div>

      <div className={styles.metricsWrapper}>
        <div className={styles.metricsScrollContainer}>
          {isTopStore && (
            <div className={styles.metricItem}>
              <div className={styles.metricLabelRow}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_1017_58624)">
                    <path d="M2.97828 11.0217C2.47516 10.5186 2.80875 9.46148 2.55281 8.84242C2.28703 8.20312 1.3125 7.68359 1.3125 7C1.3125 6.31641 2.28703 5.79688 2.55281 5.15758C2.80875 4.53906 2.47516 3.48141 2.97828 2.97828C3.48141 2.47516 4.53906 2.80875 5.15758 2.55281C5.79961 2.28703 6.31641 1.3125 7 1.3125C7.68359 1.3125 8.20312 2.28703 8.84242 2.55281C9.46148 2.80875 10.5186 2.47516 11.0217 2.97828C11.5248 3.48141 11.1913 4.53852 11.4472 5.15758C11.713 5.79961 12.6875 6.31641 12.6875 7C12.6875 7.68359 11.713 8.20312 11.4472 8.84242C11.1913 9.46148 11.5248 10.5186 11.0217 11.0217C10.5186 11.5248 9.46148 11.1913 8.84242 11.4472C8.20312 11.713 7.68359 12.6875 7 12.6875C6.31641 12.6875 5.79688 11.713 5.15758 11.4472C4.53906 11.1913 3.48141 11.5248 2.97828 11.0217Z" fill="#161C19" stroke="#161C19" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.8125 7.4375L6.125 8.75L9.1875 5.6875" stroke="white" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                  <defs>
                    <clipPath id="clip0_1017_58624">
                      <rect width="14" height="14" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
                <span className={styles.metricValBold}>Топ магазин</span>
              </div>
              <span className={styles.metricSub}>Отличный сервис</span>
            </div>
          )}

          {hasRating && rating !== undefined && (
            <div className={styles.metricItem}>
              <div className={styles.metricLabelRow}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 1.3125L8.58594 4.92188L12.4688 5.25L9.51562 7.76562L10.4453 11.5938L7 9.51562L3.55469 11.5938L4.48438 7.76562L1.53125 5.25L5.41406 4.92188L7 1.3125Z" fill="#F5A623" stroke="#F5A623" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={styles.metricValBold}>{rating}</span>
              </div>
              {reviewsCount && <span className={styles.metricSub}>{reviewsCount}</span>}
            </div>
          )}

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{ordersCount}</span>
            </div>
            <span className={styles.metricSub}>заказа</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{experienceYears}</span>
            </div>
            <span className={styles.metricSub}>на сайте</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{subscribersCount}</span>
            </div>
            <span className={styles.metricSub}>подписчика</span>
          </div>
        </div>
      </div>

      <div className={styles.searchBarWrapper}>
        <div className={styles.searchIcon}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.3335 11.3333L14.0002 14" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          placeholder="Найти в магазине"
          className={styles.searchInput}
        />
      </div>

      <div className={styles.tabsWrapper}>
        <div className={styles.tabsContainer}>
          <button
            ref={mainTabRef}
            type="button"
            className={`${styles.tabItem} ${activeTab !== 'parts' ? styles.tabItemInactive : ''}`}
            onClick={() => onTabChange && onTabChange('parts')}
          >
            <span>Главное</span>
          </button>

          <button
            ref={reviewsTabRef}
            type="button"
            className={`${styles.tabItem} ${activeTab !== 'reviews' ? styles.tabItemInactive : ''}`}
            onClick={() => onTabChange && onTabChange('reviews')}
          >
            <span>Отзывы</span>
          </button>

          <button
            ref={aboutTabRef}
            type="button"
            className={`${styles.tabItem} ${activeTab !== 'about' ? styles.tabItemInactive : ''}`}
            onClick={() => onTabChange && onTabChange('about')}
          >
            <span>О компании</span>
          </button>

          <div
            className={styles.tabIndicator}
            style={{
              transform: `translateX(${indicatorStyle.left}px)`,
              width: `${indicatorStyle.width}px`,
            }}
          />
        </div>
        <div className={styles.tabsDivider} />
      </div>

      {activeTab === 'reviews' && hasReviews && (
        <div className={styles.sortBar}>
          <span className={styles.sortReviewsCount}>{reviewsTotalCount !== undefined ? formatReviewsCountPlural(reviewsTotalCount) : '2 922 отзыва'}</span>
          <div
            className={styles.sortSelector}
            onClick={() => setIsSortModalOpen(true)}
          >
            <span className={styles.sortLabel}>{sortLabelText}</span>
            <svg width="7" height="4" viewBox="0 0 7 4" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L3.5 3L6 1" stroke="#7A8580" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      )}

      <BottomSheet
        isOpen={isSortModalOpen}
        onClose={() => setIsSortModalOpen(false)}
        ariaLabel="Показать сначала"
      >
        <div className={styles.modalContent}>
          <h2 className={styles.modalTitle}>Показать сначала</h2>

          <div className={styles.chipsRow}>
            <button
              type="button"
              className={`${styles.sortChip} ${
                currentSort === 'default'
                  ? styles.sortChipActive
                  : styles.sortChipInactive
              }`}
              onClick={() => handleSelectSort('default')}
            >
              По умолчанию
            </button>

            <button
              type="button"
              className={`${styles.sortChip} ${
                currentSort === 'positive'
                  ? styles.sortChipActive
                  : styles.sortChipInactive
              }`}
              onClick={() => handleSelectSort('positive')}
            >
              Положительные
            </button>

            <button
              type="button"
              className={`${styles.sortChip} ${
                currentSort === 'negative'
                  ? styles.sortChipActive
                  : styles.sortChipInactive
              }`}
              onClick={() => handleSelectSort('negative')}
            >
              Отрицательные
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}

export default ShopInfo
