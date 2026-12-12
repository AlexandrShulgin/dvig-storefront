import React from 'react'
import styles from './CardSkeleton.module.css'

const CardSkeleton = () => {
  return (
    <div className={styles.skeletonWrapper}>
      <div className={styles.breadcrumbs}>
        <div className={styles.shimmer}></div>
      </div>

      <div className={styles.content}>
        <div className={styles.title}>
          <div className={styles.shimmer}></div>
        </div>

        <div className={styles.main}>
          <div className={styles.imageBlock}>
            <div className={styles.shimmer}></div>
          </div>

          <div className={styles.infoBlock}>
            <div className={styles.section}>
              <div className={styles.sectionTitle}></div>
              <div className={styles.row}></div>
              <div className={styles.row}></div>
              <div className={styles.row}></div>
              <div className={styles.row}></div>
            </div>
            <div className={styles.section}>
              <div className={styles.sectionTitle}></div>
              <div className={styles.row}></div>
              <div className={styles.row}></div>
            </div>
          </div>

          <div className={styles.priceBlock}>
            <div className={styles.shimmer}></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CardSkeleton
