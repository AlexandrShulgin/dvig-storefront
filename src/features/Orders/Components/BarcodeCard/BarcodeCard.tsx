'use client'

import React from 'react'
import styles from './BarcodeCard.module.css'
import { BarcodeExpandIcon } from '@/ui/IconsV3/BarcodeIcons'
import type { OrderDetailSchema } from '@/app/api/orders'
import OrderBarcode from '../OrderBarcode/OrderBarcode'

interface BarcodeCardProps {
  orderId?: string | number | null
  order?: Pick<OrderDetailSchema, 'id' | 'pickup_code' | 'barcode_number' | 'number'>
  onOpenModal: () => void
}

function formatCode(code?: string | number | null): string {
  if (!code) return ''
  const str = String(code).trim()
  const digits = str.replace(/\D/g, '')
  if (digits.length === 9) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`
  }
  if (digits.length > 4 && digits.length % 3 === 0) {
    return digits.replace(/(\d{3})(?=\d)/g, '$1 ')
  }
  return str
}

export const BarcodeCard: React.FC<BarcodeCardProps> = ({
  orderId,
  order,
  onOpenModal,
}) => {
  const rawId = orderId ?? order?.id
  const barcodeUrl = rawId
    ? `/api/order/${rawId}/barcode.svg?include_number=false`
    : ''

  const rawCode =
    order?.pickup_code ??
    order?.barcode_number ??
    order?.number ??
    orderId ??
    rawId ??
    ''

  const displayCode = formatCode(rawCode)

  return (
    <div className={styles.card}>
      <div className={styles.titleCol}>
        <h3 className={styles.title}>Штрих-код для получения заказа</h3>
        <p className={styles.subtitle}>
          Покажите его сотруднику или назовите код получения
        </p>
      </div>

      <div className={styles.barcodeBody}>
        <div
          className={styles.barcodeImgWrap}
          onClick={onOpenModal}
          role="button"
          tabIndex={0}
          aria-label="Увеличить штрих-код"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              onOpenModal()
            }
          }}
        >
          <OrderBarcode
            orderId={rawId}
            className={styles.barcodeImg}
            alt={`Штрих-код заказа ${displayCode}`}
          />
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.codeCol}>
            <span className={styles.codeNumber}>{displayCode}</span>
            <span className={styles.codeLabel}>код получения</span>
          </div>

          <button
            type="button"
            className={styles.expandBtn}
            onClick={onOpenModal}
            aria-label="Увеличить штрих-код"
          >
            <BarcodeExpandIcon />
          </button>
        </div>
      </div>
    </div>
  )
}

export default BarcodeCard
