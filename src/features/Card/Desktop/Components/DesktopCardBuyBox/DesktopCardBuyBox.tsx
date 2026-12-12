'use client'

import React from 'react'
import styles from './DesktopCardBuyBox.module.css'
import { Part } from '@/app/api/used_parts/parts'
import {
  DesktopCardReturnBoxIcon,
  DesktopCardChevronRightIcon,
  DesktopCardCartArrowRightIcon,
  DesktopCardMinusIcon,
  DesktopCardPlusIcon
} from '../DesktopCardIcons'

interface DesktopCardBuyBoxProps {
  part: Part
  isAvailable?: boolean
  isInCart: boolean
  cartQuantity?: number
  onAddToCart: () => void
  onGoToCart?: () => void
  onIncrementQuantity?: () => void
  onDecrementQuantity?: () => void
  isAdding: boolean
  onOpenChat: () => void
  chatDisabled: boolean
  onOpenPickupModal: () => void
  onOpenReturnModal: () => void
  onShowSimilar?: () => void
}

const DesktopCardBuyBox: React.FC<DesktopCardBuyBoxProps> = ({
  part,
  isAvailable,
  isInCart,
  cartQuantity = 1,
  onAddToCart,
  onGoToCart,
  onIncrementQuantity,
  onDecrementQuantity,
  isAdding,
  onOpenChat,
  chatDisabled,
  onOpenPickupModal,
  onOpenReturnModal,
  onShowSimilar
}) => {
  const isOutOfStockParam =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('stock') === 'out' ||
      new URLSearchParams(window.location.search).get('available') === 'false')

  const isActuallyAvailable =
    isAvailable !== undefined
      ? isAvailable
      : isOutOfStockParam
      ? false
      : Boolean(
          !part?.deleted &&
            part?.is_available !== false &&
            part?.amount !== 0 &&
            part?.available_qty !== 0 &&
            part?.stock_items?.[0]?.available_quantity !== 0 &&
            part?.stock_items?.[0]?.available_qty !== 0 &&
            part?.price !== 0
        )

  if (!isActuallyAvailable) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.outOfStockTitle}>Нет в наличии</p>
          <button
            type="button"
            className={styles.findSimilarButton}
            onClick={onShowSimilar}
          >
            Найти похожие
          </button>
        </div>
      </div>
    )
  }

  const formattedPrice = part?.price
    ? `${Number(part.price).toLocaleString('ru-RU')} ₽`
    : '559 ₽'

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.price}>{formattedPrice}</div>

        <div className={styles.actionsGroup}>
          <div className={styles.buttonsRow}>
            {isInCart ? (
              <>
                <button
                  type="button"
                  className={styles.inCartButton}
                  onClick={onGoToCart}
                  aria-label="Перейти в корзину"
                >
                  <DesktopCardCartArrowRightIcon size={18} color="#FFFFFF" />
                  <span>В корзине</span>
                </button>

                <div className={styles.stepperContainer}>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    onClick={onDecrementQuantity}
                    aria-label="Уменьшить количество"
                  >
                    <DesktopCardMinusIcon size={18} color="#161C19" />
                  </button>
                  <span className={styles.stepperValue}>{cartQuantity}</span>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    onClick={onIncrementQuantity}
                    aria-label="Увеличить количество"
                  >
                    <DesktopCardPlusIcon size={18} color="#161C19" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={styles.cartButton}
                  onClick={onAddToCart}
                  disabled={isAdding}
                >
                  {isAdding ? 'Добавление...' : 'В корзину'}
                </button>

                <button
                  type="button"
                  className={styles.chatButton}
                  onClick={onOpenChat}
                  disabled={chatDisabled}
                >
                  Написать
                </button>
              </>
            )}
          </div>

          <div className={styles.deliveryList}>
            <div className={styles.deliveryRow} onClick={onOpenPickupModal}>
              <div className={styles.deliveryDot} />
              <span className={styles.deliveryTitle}>Пункт выдачи,</span>
              <span className={styles.deliverySubtitle}>завтра после 10:00</span>
            </div>

            <div className={styles.deliveryRow} onClick={onOpenPickupModal}>
              <div className={styles.deliveryDot} />
              <span className={styles.deliveryTitle}>Пункт СДЭК,</span>
              <span className={styles.deliverySubtitle}>от 1 дня</span>
            </div>
          </div>
        </div>
      </div>


      <div className={styles.returnTab} onClick={onOpenReturnModal}>
        <div className={styles.returnLeft}>
          <DesktopCardReturnBoxIcon size={18} color="#5E686C" />
          <span className={styles.returnText}>Возврат через заявку</span>
        </div>
        <DesktopCardChevronRightIcon size={16} color="#5E686C" />
      </div>
    </div>
  )
}

export default DesktopCardBuyBox
