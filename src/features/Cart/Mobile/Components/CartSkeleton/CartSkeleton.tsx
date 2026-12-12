'use client'

import React from 'react'
import styles from './CartSkeleton.module.css'

export const CartSkeleton = () => {
  return (
    <section className={styles.groupCard}>
      <div className={styles.header}>
        <div className={`${styles.avatar} ${styles.shimmer}`} />
        <div className={styles.sellerInfo}>
          <div className={`${styles.sellerName} ${styles.shimmer}`} />
          <div className={`${styles.sellerSubtitle} ${styles.shimmer}`} />
        </div>
      </div>

      <div className={styles.itemsList}>
        {[1, 2].map((i) => (
          <div key={i} className={styles.itemCard}>
            <div className={`${styles.imageBox} ${styles.shimmer}`} />
            <div className={styles.infoCol}>
              <div className={`${styles.priceLine} ${styles.shimmer}`} />
              <div className={`${styles.brandLine} ${styles.shimmer}`} />
              <div className={`${styles.titleLine} ${styles.shimmer}`} />
              <div className={`${styles.deliveryLine} ${styles.shimmer}`} />
              <div className={styles.actionsRow}>
                <div className={`${styles.stepper} ${styles.shimmer}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.orderBar}>
        <div className={styles.orderSummaryLeft}>
          <div className={`${styles.summaryLabel} ${styles.shimmer}`} />
          <div className={`${styles.summaryPrice} ${styles.shimmer}`} />
        </div>
        <div className={`${styles.checkoutBtn} ${styles.shimmer}`} />
      </div>
    </section>
  )
}

export default CartSkeleton
