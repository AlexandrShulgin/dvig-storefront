'use client'

import React from 'react'
import styles from './CartNoticeModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

export type CartNoticeType = 'price_changed' | 'out_of_stock'

interface CartNoticeModalProps {
  isOpen: boolean
  type: CartNoticeType
  onClose: () => void
  onRefresh?: () => void
}

const CartNoticeModal: React.FC<CartNoticeModalProps> = ({
  isOpen,
  type,
  onClose,
  onRefresh,
}) => {
  const handleActionClick = () => {
    if (onRefresh) {
      onRefresh()
    } else {
      window.location.reload()
    }
  }

  const title =
    type === 'price_changed' ? 'Изменение цены' : 'Товара нет в наличии'

  const description =
    type === 'price_changed'
      ? 'На некоторые товары из корзины изменилась цена. Обновите страницу, чтобы посмотреть актуальные цены.'
      : 'Некоторых товаров из корзины больше нет в наличии. Обновите страницу, чтобы посмотреть актуальную информацию.'

  return (
    <BottomSheet
      type="small"
      isOpen={isOpen}
      onClose={onClose}
      contentClassName={styles.content}
      ariaLabel={title}
      footer={
        <button
          type="button"
          className={styles.actionBtn}
          onClick={handleActionClick}
        >
          Обновить страницу
        </button>
      }
    >
      <div className={styles.textGroup}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
    </BottomSheet>
  )
}

export default CartNoticeModal
