'use client'

import React from 'react'
import styles from './OrderDetailSkeleton.module.css'

export const OrderDetailSkeleton: React.FC = () => {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={`${styles.backBtn} ${styles.shimmer}`} />
        <div className={`${styles.titleLine} ${styles.shimmer}`} />
        <div className={`${styles.copyBtn} ${styles.shimmer}`} />
      </header>

      <div className={styles.card}>
        <div className={`${styles.statusTitle} ${styles.shimmer}`} />
        <div className={`${styles.progressBar} ${styles.shimmer}`} />
        <div className={`${styles.statusDesc} ${styles.shimmer}`} />
      </div>

      <div className={styles.deliveryCard}>
        <div className={`${styles.pinIcon} ${styles.shimmer}`} />
        <div className={styles.deliveryDetails}>
          <div className={`${styles.deliveryTitle} ${styles.shimmer}`} />
          <div className={`${styles.deliveryAddress} ${styles.shimmer}`} />
        </div>
      </div>

      <div className={styles.deliveryCard}>
        <div className={`${styles.pinIcon} ${styles.shimmer}`} />
        <div className={styles.deliveryDetails}>
          <div className={`${styles.deliveryTitle} ${styles.shimmer}`} />
          <div className={`${styles.deliveryAddress} ${styles.shimmer}`} />
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.itemRow}>
          <div className={`${styles.itemThumb} ${styles.shimmer}`} />
          <div className={styles.itemInfo}>
            <div className={`${styles.itemBrand} ${styles.shimmer}`} />
            <div className={`${styles.itemName} ${styles.shimmer}`} />
            <div className={`${styles.itemPrice} ${styles.shimmer}`} />
          </div>
        </div>
        <div className={styles.itemRow}>
          <div className={`${styles.itemThumb} ${styles.shimmer}`} />
          <div className={styles.itemInfo}>
            <div className={`${styles.itemBrand} ${styles.shimmer}`} />
            <div className={`${styles.itemName} ${styles.shimmer}`} />
            <div className={`${styles.itemPrice} ${styles.shimmer}`} />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={`${styles.statusTitle} ${styles.shimmer}`} />
        <div className={`${styles.statusDesc} ${styles.shimmer}`} />
      </div>
    </div>
  )
}

export default OrderDetailSkeleton
