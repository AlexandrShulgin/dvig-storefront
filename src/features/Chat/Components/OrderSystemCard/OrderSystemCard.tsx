'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import styles from './OrderSystemCard.module.css'

export interface OrderSystemCardProps {
  orderNumber?: string | number | null
  orderId?: string | number | null
  className?: string
}

export const OrderSystemCard: React.FC<OrderSystemCardProps> = ({
  orderNumber,
  orderId,
  className
}) => {
  const router = useRouter()
  const displayNum = orderNumber || orderId || '2390199'
  const targetId = orderId || orderNumber

  const handleNavigate = () => {
    if (targetId) {
      router.push(`/my/orders/${targetId}`)
    } else {
      router.push('/my/orders')
    }
  }

  return (
    <div className={`${styles.cardWrapper} ${className || ''}`}>
      <div className={styles.card}>
        <div className={styles.title}>Вы оформили заказ №{displayNum}</div>
        <div className={styles.text}>
          Все вопросы лучше обсуждать в этом чате — это удобно и безопасно
        </div>
        <button
          type="button"
          className={styles.orderButton}
          onClick={handleNavigate}
        >
          На страницу заказа
        </button>
      </div>
    </div>
  )
}

export default OrderSystemCard

