import React from 'react';
import styles from './MobileCatalogCardSkeleton.module.css';
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css';

const MobileCatalogCardSkeleton = () => {
  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <div className={`${styles.image} ${sharedStyles.shimmer}`} />
        <div className={`${styles.imagePeek} ${sharedStyles.shimmer}`} />
      </div>
      <div className={styles.info}>
        <div className={styles.titlePriceRow}>
          <div className={`${styles.title} ${sharedStyles.shimmer}`} />
          <div className={`${styles.price} ${sharedStyles.shimmer}`} />
        </div>
        <div className={styles.storeRow}>
          <div className={styles.storeLeft}>
            <div className={`${styles.ratingLine} ${sharedStyles.shimmer}`} />
            <div className={`${styles.locationLine} ${sharedStyles.shimmer}`} />
          </div>
          <div className={`${styles.favBtn} ${sharedStyles.shimmer}`} />
        </div>
      </div>
    </div>
  );
};

export default MobileCatalogCardSkeleton;
