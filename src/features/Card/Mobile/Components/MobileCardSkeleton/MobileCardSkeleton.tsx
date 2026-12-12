'use client'

import React from 'react'
import styles from './MobileCardSkeleton.module.css'

const MobileCardSkeleton = () => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.back} />
        <div className={styles.actions}>
          <div className={styles.circle} />
          <div className={styles.circle} />
        </div>
      </div>

      <div className={styles.gallery} />

      <div className={styles.content}>
        <div className={styles.price} />
        <div className={styles.title} />
        <div className={styles.badge} />
        
        <div className={styles.specs}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={styles.specLine} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default MobileCardSkeleton
