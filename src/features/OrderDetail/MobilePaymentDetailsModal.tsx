'use client'

import React from 'react'
import styles from './MobilePaymentDetailsModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface MobilePaymentDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  goodsTotal: number
  discount?: number
  packagingPrice?: number
  deliveryPrice?: number
  deliveryTitle?: string
  total: number
  isPaid?: boolean
  isRefunded?: boolean
  paymentStatusText?: string
}

const MobilePaymentDetailsModal: React.FC<MobilePaymentDetailsModalProps> = ({
  isOpen,
  onClose,
  goodsTotal,
  discount = 0,
  packagingPrice = 0,
  deliveryPrice = 0,
  deliveryTitle = 'Доставка',
  total,
  isPaid = false,
  isRefunded = false,
  paymentStatusText,
}) => {
  const formatPrice = (price: number) => {
    return price.toLocaleString('ru-RU')
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={99999}
      ariaLabel="Детали оплаты"
      footer={
        <button type="button" className={styles.closeButton} onClick={onClose}>
          Закрыть
        </button>
      }
    >
      <div className={styles.contentWrapper}>
        <div className={styles.headerSection}>
          <h2 className={styles.modalTitle}>Детали оплаты</h2>

          <div className={styles.rowsList}>
            <div className={styles.paymentRow}>
              <span className={styles.rowLabel}>Стоимость товаров</span>
              <span className={styles.dashedLeader} />
              <span className={styles.rowValue}>{formatPrice(goodsTotal)} ₽</span>
            </div>

            {discount > 0 && (
              <div className={styles.paymentRow}>
                <span className={styles.rowLabel}>Скидка</span>
                <span className={styles.dashedLeader} />
                <span className={`${styles.rowValue} ${styles.discountValue}`}>
                  -{formatPrice(discount)} ₽
                </span>
              </div>
            )}

            {packagingPrice > 0 && (
              <div className={styles.paymentRow}>
                <span className={styles.rowLabel}>Упаковка силами продавца</span>
                <span className={styles.dashedLeader} />
                <span className={styles.rowValue}>{formatPrice(packagingPrice)} ₽</span>
              </div>
            )}

            <div className={styles.paymentRow}>
              <span className={styles.rowLabel}>{deliveryTitle}</span>
              <span className={styles.dashedLeader} />
              <span className={styles.rowValue}>
                {deliveryPrice > 0 ? `${formatPrice(deliveryPrice)} ₽` : '0 ₽'}
              </span>
            </div>

            <div className={styles.paymentRow}>
              <span className={styles.rowLabel}>Итого</span>
              <span className={styles.dashedLeader} />
              <span className={styles.rowValue}>{formatPrice(total)} ₽</span>
            </div>

            <div className={styles.paymentRow}>
              <span className={styles.rowLabel}>Статус оплаты</span>
              <span className={styles.dashedLeader} />
              <span className={styles.rowValue}>
                {paymentStatusText || (isRefunded ? 'Возвращен' : isPaid ? 'Оплачен' : 'Ожидает оплаты')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </BottomSheet>
  )
}

export default MobilePaymentDetailsModal
