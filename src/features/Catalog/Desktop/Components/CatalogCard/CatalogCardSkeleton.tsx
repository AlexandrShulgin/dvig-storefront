import React from 'react';
import styles from './CatalogCardSkeleton.module.css';
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css';

interface Props {
  viewMode?: 'grid' | 'list';
}

const CatalogCardSkeleton = ({ viewMode = 'list' }: Props) => {
  if (viewMode === 'list') {
    return (
      <div className={`${styles.card} ${styles.listMode}`}>
        <div className={`${styles.listImage} ${sharedStyles.shimmer}`} />
        <div className={styles.listContent}>
          <div className={styles.listMiddle}>
            <div className={`${styles.listTitle} ${sharedStyles.shimmer}`} />
            <div className={styles.listDescriptionWrapper}>
              <div className={`${styles.listDescriptionLine} ${sharedStyles.shimmer}`} style={{ width: '100%' }} />
              <div className={`${styles.listDescriptionLine} ${sharedStyles.shimmer}`} style={{ width: '80%' }} />
            </div>
            <div className={`${styles.listDeliverySkeleton} ${sharedStyles.shimmer}`} />
          </div>
          <div className={styles.listRight}>
            <div className={`${styles.listPrice} ${sharedStyles.shimmer}`} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${styles.gridMode}`}>
      <div className={`${styles.gridImage} ${sharedStyles.shimmer}`} />
      <div className={styles.gridContent}>
        <div className={`${styles.gridPrice} ${sharedStyles.shimmer}`} />
        <div className={`${styles.gridBrand} ${sharedStyles.shimmer}`} />
        <div className={styles.nameWrapper}>
          <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '100%' }} />
          <div className={`${styles.nameLine} ${sharedStyles.shimmer}`} style={{ width: '60%' }} />
        </div>
        <div className={`${styles.deliveryLine} ${sharedStyles.shimmer}`} />
      </div>
    </div>
  );
};

export default CatalogCardSkeleton;
