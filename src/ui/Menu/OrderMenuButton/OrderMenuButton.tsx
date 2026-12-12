'use client'

import React from 'react'
import styles from './OrderMenuButton.module.css'
import { useRouter } from 'next/navigation'
import HeaderOrderIcon from '@/ui/IconsV2/Desktop/HeaderOrderIcon'

const OrderMenuButton = ({ style }: { style?: React.CSSProperties }) => {
  const router = useRouter()

  const handleOrders = () => {
    router.push('/my/orders')
  }

  return (
    <div
      style={style}
      className={styles.orderMenuButton}
      onClick={handleOrders}
    >
      <div className={styles.iconWrapper}>
        <div className={styles.icon}>
          <HeaderOrderIcon />
        </div>
      </div>
      <div className={styles.buttonTitle}>Заказы</div>
    </div>
  )
}

export default OrderMenuButton
