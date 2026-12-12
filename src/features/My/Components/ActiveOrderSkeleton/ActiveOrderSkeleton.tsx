'use client'

import React from 'react'
import styles from './ActiveOrderSkeleton.module.css'

export const ActiveOrderSkeleton: React.FC = () => {
  return (
    <div className={styles.row}>
      <div className={styles.card}>
        <div className={`${styles.thumb} ${styles.shimmer}`} />
        <div className={styles.details}>
          <div className={`${styles.statusLine} ${styles.shimmer}`} />
          <div className={`${styles.timeLine} ${styles.shimmer}`} />
          <div className={`${styles.addressLine} ${styles.shimmer}`} />
        </div>
      </div>
    </div>
  )
}

export default ActiveOrderSkeleton
