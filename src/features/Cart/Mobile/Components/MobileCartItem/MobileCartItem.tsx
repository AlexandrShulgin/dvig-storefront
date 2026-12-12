'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import styles from './MobileCartItem.module.css'
import { useSwipeActions } from '@/hooks/useSwipeActions'
import NoPhotoIcon from '@/ui/IconsV3/NoPhotoIcon'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'

const CheckmarkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.33203 8.66667L5.9987 11.3333L12.6654 4.66667"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const MinusIcon = ({ color = '#161C19' }: { color?: string }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.2461 7H1.74609" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6.99478 2.3334V11.6667M11.6614 7.00006H2.32812"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronRightSmall = () => (
  <svg width="7" height="10" viewBox="0 0 7 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.03335e-05 9.096L3.24007 4.536L7.03335e-05 2.38419e-06H3.50407L6.64807 4.536L3.50407 9.096H7.03335e-05Z" fill="#161C19" />
  </svg>
)

const HeartSwipeIcon = ({ isFavorite = false }: { isFavorite?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9.54184 18.3039C6.95567 16.3699 1.83203 11.9487 1.83203 7.97007C1.83203 5.34032 3.76185 3.2085 6.41536 3.2085C7.79036 3.2085 9.16536 3.66683 10.9987 5.50016C12.832 3.66683 14.207 3.2085 15.582 3.2085C18.2355 3.2085 20.1654 5.34032 20.1654 7.97007C20.1654 11.9487 15.0417 16.3699 12.4556 18.3039C11.5853 18.9546 10.4121 18.9546 9.54184 18.3039Z"
      fill={isFavorite ? '#FF3B30' : '#AEB8BC'}
      stroke={isFavorite ? '#FF3B30' : '#AEB8BC'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transition: 'fill 0.2s ease, stroke 0.2s ease' }}
    />
  </svg>
)

const TrashSwipeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.875 5.04166L17.3069 14.2313C17.1617 16.5792 17.0892 17.7532 16.5007 18.5972C16.2097 19.0145 15.8351 19.3667 15.4006 19.6313C14.5219 20.1667 13.3457 20.1667 10.9933 20.1667C8.63786 20.1667 7.46011 20.1667 6.5808 19.6303C6.14607 19.3652 5.77133 19.0124 5.48046 18.5944C4.89214 17.749 4.82116 16.5734 4.67923 14.2223L4.125 5.04166"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M2.75 5.04168H19.25M14.7177 5.04168L14.092 3.75076C13.6763 2.89325 13.4684 2.46449 13.1099 2.19709C13.0304 2.13777 12.9462 2.08501 12.8581 2.03932C12.4611 1.83334 11.9846 1.83334 11.0316 1.83334C10.0547 1.83334 9.56633 1.83334 9.16271 2.04795C9.07326 2.09552 8.9879 2.15042 8.90752 2.21208C8.54484 2.49032 8.34224 2.93476 7.93706 3.82366L7.38184 5.04168"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M4 5H18V14C18 17.3137 15.3137 20 12 20H10C6.68629 20 4 17.3137 4 14V5Z" fill="white" />
    <path d="M8.70703 15.125V9.625" stroke="#FF3B30" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13.293 15.125V9.625" stroke="#FF3B30" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

export interface MobileCartItemProps {
  price?: string
  brand?: string | { name?: string }
  marking?: string | { name?: string; code?: string }
  title: string
  image?: string
  deliveryPrefix?: string
  deliveryTime?: string
  deliveryDotColor?: 'green' | 'grey'
  quantity: number
  availableQty?: number
  checked: boolean
  outOfStock?: boolean
  warningLabel?: string
  isSwipedInitially?: boolean
  isSwiped?: boolean
  onSwipeChange?: (swiped: boolean) => void
  isFavorite?: boolean
  onToggle: () => void
  onDelete: () => void
  onToggleFavorite?: () => void
  onBuy?: () => void
  onSimilar?: () => void
  onUpdateQuantity: (delta: number) => void
  onItemClick?: () => void
}

const MobileCartItem: React.FC<MobileCartItemProps> = ({
  price,
  brand,
  marking,
  title,
  image,
  deliveryPrefix,
  deliveryTime,
  deliveryDotColor = 'green',
  quantity,
  availableQty,
  checked,
  outOfStock = false,
  warningLabel,
  isSwipedInitially = false,
  isSwiped: isSwipedProp,
  onSwipeChange: onSwipeChangeProp,
  isFavorite = false,
  onToggle,
  onDelete,
  onToggleFavorite,
  onBuy,
  onSimilar,
  onUpdateQuantity,
  onItemClick,
}) => {
  const [imgError, setImgError] = useState(false)
  const [localSwiped, setLocalSwiped] = useState(isSwipedInitially)
  const [localFavorite, setLocalFavorite] = useState(isFavorite)
  const [isFavAnimating, setIsFavAnimating] = useState(false)
  const favAnimTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentSwiped = isSwipedProp !== undefined ? isSwipedProp : localSwiped

  useEffect(() => {
    setLocalFavorite(isFavorite)
  }, [isFavorite])

  useEffect(() => {
    return () => {
      if (favAnimTimeoutRef.current) {
        clearTimeout(favAnimTimeoutRef.current)
      }
    }
  }, [])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setLocalSwiped(open)
      onSwipeChangeProp?.(open)
    },
    [onSwipeChangeProp]
  )

  const {
    ref: itemWrapperRef,
    handleScroll,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleItemClick,
    close,
  } = useSwipeActions<HTMLDivElement>({
    actionWidth: 172,
    isOpen: currentSwiped,
    onOpenChange: handleOpenChange,
    direction: 'left',
  })

  const isDeletePendingRef = useRef(false)

  const isPlusDisabled = availableQty !== undefined && quantity >= availableQty

  const brandText =
    typeof brand === 'object' && brand !== null
      ? (brand).name || ''
      : typeof brand === 'string'
      ? brand
      : ''

  const markingText =
    typeof marking === 'object' && marking !== null
      ? (marking).name || (marking).code || ''
      : typeof marking === 'string'
      ? marking
      : ''

  const isMinusDisabled = quantity <= (outOfStock ? 0 : 1)

  return (
    <div
      className={styles.itemContainer}
      data-swiped-item={currentSwiped ? 'true' : undefined}
    >
      <div
        ref={itemWrapperRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        className={styles.itemWrapper}
      >
        <div
          className={styles.itemContent}
          onClick={(e) => handleItemClick(e, onItemClick)}
        >
          <div className={styles.imageBox}>
            <div className={styles.imageCheckboxWrapper}>
              <button
                type="button"
                aria-label="Выбрать товар"
                aria-pressed={checked && !outOfStock}
                disabled={outOfStock}
                className={`${styles.customCheckbox} ${checked ? styles.customCheckboxChecked : ''} ${
                  outOfStock ? styles.customCheckboxDisabled : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!outOfStock) onToggle()
                }}
              >
                {checked && !outOfStock && <CheckmarkIcon />}
              </button>
            </div>

            <div className={styles.imageInner}>
              {image && !imgError ? (
                <Image
                  src={image}
                  alt={title}
                  width={110}
                  height={110}
                  className={`${styles.productImg} ${outOfStock ? styles.productImgOutOfStock : ''}`}
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className={styles.cameraIconWrapper}>
                  <NoPhotoIcon width={40} height={40} />
                </div>
              )}
            </div>
          </div>

          <div className={styles.infoCol}>
            <div className={styles.topDetails}>
              {!outOfStock && price && <h3 className={styles.price}>{price}</h3>}

              {(brandText || markingText) && (
                <div className={styles.brandArticleRow}>
                  {brandText && <span className={styles.brandName}>{brandText}</span>}
                  {brandText && markingText && (
                    <span className={styles.brandChevron}>
                      <BrandChevron />
                    </span>
                  )}
                  {markingText && <span className={styles.markingCode}>{markingText}</span>}
                </div>
              )}

              <div className={styles.title}>{title}</div>

              {outOfStock && <div className={styles.outOfStockText}>Товар закончился</div>}

              {warningLabel && !outOfStock && <div className={styles.warningText}>{warningLabel}</div>}

              {!outOfStock && (deliveryPrefix || deliveryTime) && (
                <div className={styles.deliveryRow}>
                  <span
                    className={`${styles.deliveryDot} ${
                      deliveryDotColor === 'grey' ? styles.deliveryDotGrey : styles.deliveryDotGreen
                    }`}
                  />
                  <div className={styles.deliveryText}>
                    {deliveryPrefix && <span className={styles.deliveryPrefix}>{deliveryPrefix} </span>}
                    {deliveryTime && <span className={styles.deliveryTime}>{deliveryTime}</span>}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.actionsRow}>
              <div className={styles.stepper}>
                <button
                  type="button"
                  aria-label="Уменьшить количество"
                  className={styles.stepperBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onUpdateQuantity(-1)
                  }}
                  disabled={isMinusDisabled}
                >
                  <MinusIcon color={isMinusDisabled ? '#7A8580' : '#161C19'} />
                </button>
                <span className={`${styles.stepperQty} ${quantity === 0 ? styles.stepperQtyZero : ''}`}>
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Увеличить количество"
                  className={styles.stepperBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onUpdateQuantity(1)
                  }}
                  disabled={isPlusDisabled || outOfStock}
                >
                  <PlusIcon />
                </button>
              </div>

              {outOfStock ? (
                <button
                  type="button"
                  className={styles.similarBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSimilar?.()
                  }}
                >
                  Похожие
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.buyBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onBuy?.()
                  }}
                >
                  Купить
                </button>
              )}
            </div>
          </div>
        </div>

        <div
          className={styles.swipeActions}
          data-swipe-actions="true"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.swipeHeartBtn}
            onClick={(e) => {
              e.stopPropagation()
              if (favAnimTimeoutRef.current) {
                clearTimeout(favAnimTimeoutRef.current)
              }
              setIsFavAnimating(true)
              favAnimTimeoutRef.current = setTimeout(() => {
                setIsFavAnimating(false)
              }, 350)
              setLocalFavorite((prev) => !prev)
              onToggleFavorite?.()
            }}
            aria-label={localFavorite ? 'Удалить из избранного' : 'В избранное'}
          >
            <div className={`${styles.heartIconWrapper} ${isFavAnimating ? styles.favIconClick : ''}`}>
              <HeartSwipeIcon isFavorite={localFavorite} />
            </div>
          </button>
          <button
            type="button"
            className={styles.swipeDeleteBtn}
            onClick={(e) => {
              e.stopPropagation()
              if (isDeletePendingRef.current) return
              isDeletePendingRef.current = true
              close(() => {
                onDelete()
                isDeletePendingRef.current = false
              })
            }}
            aria-label="Удалить"
          >
            <TrashSwipeIcon />
          </button>
        </div>
      </div>
    </div>
  )
}

export default MobileCartItem
