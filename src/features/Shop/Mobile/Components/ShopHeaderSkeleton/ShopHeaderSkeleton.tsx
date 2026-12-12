'use client'

import React from 'react'
import styles from './ShopHeaderSkeleton.module.css'

export const ShopHeaderSkeleton: React.FC = () => {
  return (
    <div className={styles.skeletonWrapper}>
      <div className={`${styles.heroCoverSkeleton} ${styles.shimmer}`}>
        <div className={styles.navBar}>
          <div className={styles.navBtn} />
          <div className={styles.navActions} />
        </div>
        <div className={`${styles.avatarSkeleton} ${styles.shimmer}`} />
      </div>

      <div className={styles.infoContainer}>
        <div className={`${styles.titleSkeleton} ${styles.shimmer}`} />

        <div className={styles.metricsRow}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles.metricItem}>
              <div className={`${styles.metricValue} ${styles.shimmer}`} />
              <div className={`${styles.metricLabel} ${styles.shimmer}`} />
            </div>
          ))}
        </div>

        <div className={`${styles.searchSkeleton} ${styles.shimmer}`} />
      </div>
    </div>
  )
}

export default ShopHeaderSkeleton
