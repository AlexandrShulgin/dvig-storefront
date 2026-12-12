import React from 'react'
import styles from './MainCardSkeleton.module.css'
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css'

const MainCardSkeleton = () => {
  return (
    <div className={styles.card}>
      <div className={`${styles.image} ${sharedStyles.shimmer}`} />
      <div className={styles.content}>
        <div className={`${styles.price} ${sharedStyles.shimmer}`} />
        <div className={`${styles.brand} ${sharedStyles.shimmer}`} />
        <div className={styles.nameWrapper}>
          <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '100%' }} />
          <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '65%' }} />
        </div>
        <div className={styles.location}>
          <div className={`${styles.dot} ${sharedStyles.shimmer}`} />
          <div className={`${styles.city} ${sharedStyles.shimmer}`} />
        </div>
      </div>
    </div>
  )
}

export default MainCardSkeleton
