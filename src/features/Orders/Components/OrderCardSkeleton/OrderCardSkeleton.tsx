'use client'

import React from 'react'
import styles from './OrderCardSkeleton.module.css'

export const OrderCardSkeleton: React.FC = () => {
  return (
    <div className={styles.orderCard}>
      <div className={styles.cardHeaderTop}>
        <div className={`${styles.statusLine} ${styles.shimmer}`} />
        <div className={`${styles.badgeLine} ${styles.shimmer}`} />
      </div>
      <div className={`${styles.addressLine} ${styles.shimmer}`} />

      <div className={styles.itemsList}>
        <div className={styles.itemRow}>
          <div className={`${styles.itemThumb} ${styles.shimmer}`} />
          <div className={styles.itemDetails}>
            <div className={`${styles.brandLine} ${styles.shimmer}`} />
            <div className={`${styles.titleLine} ${styles.shimmer}`} />
            <div className={`${styles.priceLine} ${styles.shimmer}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderCardSkeleton
