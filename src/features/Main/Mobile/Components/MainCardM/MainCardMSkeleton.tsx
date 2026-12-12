import React from 'react'
import styles from './MainCardMSkeleton.module.css'
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css'

const MainCardMSkeleton = () => {
  return (
    <div className={styles.card}>
      <div className={`${styles.image} ${sharedStyles.shimmer}`} />
      <div className={styles.content}>
        <div className={styles.priceRow}>
          <div className={`${styles.price} ${sharedStyles.shimmer}`} />
        </div>
        <div className={styles.detailsCol}>
          <div className={styles.brandTitleRow}>
            <div className={`${styles.brand} ${sharedStyles.shimmer}`} />
          </div>
          <div className={styles.nameWrapper}>
            <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '100%' }} />
            <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '65%' }} />
          </div>
          <div className={styles.cityRow}>
            <div className={`${styles.city} ${sharedStyles.shimmer}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainCardMSkeleton
