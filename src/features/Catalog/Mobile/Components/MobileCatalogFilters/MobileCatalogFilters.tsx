'use client'
import React from 'react'
import styles from './MobileCatalogFilters.module.css'

interface Props {
  className?: string
  onFiltersClick: () => void
  onSortClick: () => void
  onPriceClick?: () => void
  onSideClick?: () => void
  onConditionClick?: () => void
  onOriginClick?: () => void
  onManufacturerClick?: () => void
  onCheapClick?: () => void
  onDeliveryClick?: () => void
  onOnlyActualClick?: () => void
  isOnlyActualActive?: boolean
  showSortButton?: boolean
  showFiltersButton?: boolean
  showCatalogChips?: boolean
  showPriceChip?: boolean
  showSideChip?: boolean
  showConditionChip?: boolean
  showOriginChip?: boolean
  isSortActive?: boolean
  isFilterActive?: boolean
  isPriceActive?: boolean
  isSideActive?: boolean
  isConditionActive?: boolean
  isOriginActive?: boolean
  isCheapActive?: boolean
  isDeliveryActive?: boolean
  isManufacturerActive?: boolean
  priceLabel?: string
  sideLabel?: string
  conditionLabel?: string
  originLabel?: string
  deliveryLabel?: string
  manufacturerLabel?: string
  hasPhotosActive?: boolean
  onHasPhotosClick?: () => void
}

const ArrowUpDownIcon = ({ active }: { active?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.25 3V15" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12.75 14.25V3" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.5 5.24998C7.5 5.24998 5.8429 3.00001 5.24998 3C4.65706 2.99999 3 5.25 3 5.25" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 12.75C15 12.75 13.3429 15 12.75 15C12.157 15 10.5 12.75 10.5 12.75" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const FilterHorizontalIcon = ({ active }: { active?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.25 5.25H4.5" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.25 12.75H6.75" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.5 12.75H15.75" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M11.25 5.25H15.75" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.5 5.25C4.5 4.55109 4.5 4.20164 4.61418 3.92597C4.76642 3.55844 5.05844 3.26642 5.42597 3.11418C5.70164 3 6.05109 3 6.75 3C7.44891 3 7.79835 3 8.07405 3.11418C8.44155 3.26642 8.7336 3.55844 8.88585 3.92597C9 4.20164 9 4.55109 9 5.25C9 5.94891 9 6.29837 8.88585 6.57403C8.7336 6.94157 8.44155 7.23358 8.07405 7.38582C7.79835 7.5 7.44891 7.5 6.75 7.5C6.05109 7.5 5.70164 7.5 5.42597 7.38582C5.05844 7.23358 4.76642 6.94157 4.61418 6.57403C4.5 6.29837 4.5 5.94891 4.5 5.25Z" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" />
    <path d="M9 12.75C9 12.0511 9 11.7017 9.11415 11.426C9.2664 11.0585 9.55845 10.7664 9.92595 10.6141C10.2017 10.5 10.5511 10.5 11.25 10.5C11.9489 10.5 12.2983 10.5 12.574 10.6141C12.9415 10.7664 13.2336 11.0585 13.3858 11.426C13.5 11.7017 13.5 12.0511 13.5 12.75C13.5 13.4489 13.5 13.7983 13.3858 14.074C13.2336 14.4415 12.9415 14.7336 12.574 14.8858C12.2983 15 11.9489 15 11.25 15C10.5511 15 10.2017 15 9.92595 14.8858C9.55845 14.7336 9.2664 14.4415 9.11415 14.074C9 13.7983 9 13.4489 9 12.75Z" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.5" />
  </svg>
)

const ChevronDownIcon = ({ active }: { active?: boolean }) => (
  <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0.65 0.65L4.15 4.15L7.65 0.65" stroke={active ? "#FFFFFF" : "#161C19"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileCatalogFilters = ({
  className,
  onFiltersClick,
  onSortClick,
  onPriceClick,
  onSideClick,
  onConditionClick,
  onOriginClick,
  onManufacturerClick,
  onCheapClick,
  onDeliveryClick,
  onOnlyActualClick,
  isOnlyActualActive = false,
  showSortButton = true,
  showFiltersButton = true,
  showCatalogChips = true,
  showPriceChip = true,
  showSideChip = true,
  showConditionChip = true,
  showOriginChip = true,
  isSortActive = false,
  isFilterActive = false,
  isPriceActive = false,
  isSideActive = false,
  isConditionActive = false,
  isOriginActive = false,
  isCheapActive = false,
  isDeliveryActive = false,
  isManufacturerActive = false,
  priceLabel = 'Цена',
  sideLabel = 'Сторона установки',
  conditionLabel = 'Состояние',
  originLabel = 'Происхождение',
  deliveryLabel = 'Срок получения',
  manufacturerLabel = 'Производитель',
  hasPhotosActive = false,
  onHasPhotosClick
}: Props) => {
  const hasAnyChip =
    showCatalogChips && (showPriceChip || showSideChip || showConditionChip || showOriginChip)

  if (!showSortButton && !showFiltersButton && !hasAnyChip) {
    return null
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {showSortButton && (
        <button
          type="button"
          className={`${styles.iconChip} ${isSortActive ? styles.chipActive : ''}`}
          onClick={onSortClick}
          aria-label="Сортировка"
        >
          <span className={styles.icon}>
            <ArrowUpDownIcon active={isSortActive} />
          </span>
        </button>
      )}

      {showFiltersButton && (
        <button
          type="button"
          className={`${styles.iconChip} ${isFilterActive ? styles.chipActive : ''}`}
          onClick={onFiltersClick}
          aria-label="Фильтры"
        >
          <span className={styles.icon}>
            <FilterHorizontalIcon active={isFilterActive} />
          </span>
        </button>
      )}

      {showCatalogChips && (
        <>
          {showPriceChip && (
            <button
              type="button"
              className={`${styles.chip} ${isPriceActive ? styles.chipActive : ''}`}
              onClick={onPriceClick || onFiltersClick}
            >
              <span className={styles.chipText}>{priceLabel}</span>
              <span className={styles.chevron}>
                <ChevronDownIcon active={isPriceActive} />
              </span>
            </button>
          )}

          {showSideChip && (
            <button
              type="button"
              className={`${styles.chip} ${isSideActive ? styles.chipActive : ''}`}
              onClick={onSideClick || onFiltersClick}
            >
              <span className={styles.chipText}>{sideLabel}</span>
              <span className={styles.chevron}>
                <ChevronDownIcon active={isSideActive} />
              </span>
            </button>
          )}

          {showConditionChip && (
            <button
              type="button"
              className={`${styles.chip} ${isConditionActive ? styles.chipActive : ''}`}
              onClick={onConditionClick || onFiltersClick}
            >
              <span className={styles.chipText}>{conditionLabel}</span>
              <span className={styles.chevron}>
                <ChevronDownIcon active={isConditionActive} />
              </span>
            </button>
          )}

          {showOriginChip && (
            <button
              type="button"
              className={`${styles.chip} ${isOriginActive ? styles.chipActive : ''}`}
              onClick={onOriginClick || onFiltersClick}
            >
              <span className={styles.chipText}>{originLabel}</span>
              <span className={styles.chevron}>
                <ChevronDownIcon active={isOriginActive} />
              </span>
            </button>
          )}
        </>
      )}
    </div>
  )
}

export default MobileCatalogFilters
