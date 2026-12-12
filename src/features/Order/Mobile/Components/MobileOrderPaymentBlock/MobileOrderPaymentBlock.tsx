'use client'
import React, { useState } from 'react'
import styles from './MobileOrderPaymentBlock.module.css'
import { CardPaymentShieldIcon, SuitcasePaymentIcon } from '../Icons'

interface Props {
  isIntercity?: boolean
  onInfoClick?: () => void
  subtotal?: number
  total?: number
  deliveryPrice?: number | null
}

const MobileOrderPaymentBlock = ({
  isIntercity = false,
  onInfoClick,
  subtotal = 0,
  total = 0,
  deliveryPrice = null
}: Props) => {
  const [selectedMethod, setSelectedMethod] = useState<'online' | 'bill'>('online')
  const [payOnDelivery, setPayOnDelivery] = useState(false)
  const formatPrice = (val: number) => new Intl.NumberFormat('ru-RU').format(val)

  const finalTotal = total || subtotal

  return (
    <section className={styles.section}>
      <div className={styles.cardsRow}>
        <div 
          className={`${styles.card} ${selectedMethod === 'online' ? styles.activeCard : ''}`}
          onClick={() => setSelectedMethod('online')}
        >
          <CardPaymentShieldIcon />
          <span className={styles.cardText}>Онлайн-оплата</span>
        </div>

        <div 
          className={`${styles.card} ${selectedMethod === 'bill' ? styles.activeCard : ''}`}
          onClick={() => setSelectedMethod('bill')}
        >
          <SuitcasePaymentIcon />
          <span className={styles.cardText}>Расчётный счёт</span>
        </div>
      </div>

      <div 
        className={styles.toggleRow} 
        onClick={() => setPayOnDelivery(!payOnDelivery)}
      >
        <div className={`${styles.toggleTrack} ${payOnDelivery ? styles.toggleActive : ''}`}>
          <div className={styles.toggleThumb} />
        </div>
        <span className={styles.toggleLabel}>Оплата после получения</span>
      </div>

      <div className={styles.summaryList}>
        <div className={styles.summaryRow}>
          <span className={styles.labelBold}>Стоимость товаров</span>
          <div className={styles.dotsLine} />
          <span className={styles.valueBold}>{formatPrice(subtotal)} ₽</span>
        </div>

        <div className={styles.summaryRow}>
          <span className={styles.labelRegular}>Доставка</span>
          <div className={styles.dotsLine} />
          <span className={styles.valueRegular}>
            {deliveryPrice ? `${formatPrice(deliveryPrice)} ₽` : 'по тарифу'}
          </span>
        </div>

        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>К оплате</span>
          <span className={styles.totalValue}>{formatPrice(finalTotal)} ₽</span>
        </div>
      </div>
    </section>
  )
}

export default MobileOrderPaymentBlock
