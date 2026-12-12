'use client'

import React from 'react'
import styles from './MobileCatalogPageSkeleton.module.css'
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css'
import MobileCatalogCardSkeleton from '../MobileCatalogCard/MobileCatalogCardSkeleton'

export const MobileCatalogPageSkeleton: React.FC = () => {
  return (
    <div className={styles.skeletonContainer}>
      <div className={styles.titleSection}>
        <div className={`${styles.titleSkeleton} ${sharedStyles.shimmer}`} />
        <div className={`${styles.carPillSkeleton} ${sharedStyles.shimmer}`} />
        <div className={styles.chipsRowSkeleton}>
          <div className={`${styles.iconChipSkeleton} ${sharedStyles.shimmer}`} />
          <div className={`${styles.iconChipSkeleton} ${sharedStyles.shimmer}`} />
          <div className={`${styles.textChipSkeleton} ${sharedStyles.shimmer}`} />
          <div className={`${styles.textChipSkeletonShort} ${sharedStyles.shimmer}`} />
          <div className={`${styles.textChipSkeleton} ${sharedStyles.shimmer}`} />
        </div>
      </div>

      <div className={styles.productListSkeleton}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <MobileCatalogCardSkeleton key={`catalog-page-skel-${idx}`} />
        ))}
      </div>
    </div>
  )
}

export default MobileCatalogPageSkeleton

