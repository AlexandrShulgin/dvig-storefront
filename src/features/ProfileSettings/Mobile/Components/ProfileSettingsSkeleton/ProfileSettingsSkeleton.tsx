'use client'

import React from 'react'
import styles from './ProfileSettingsSkeleton.module.css'

export const ProfileSettingsSkeleton: React.FC = () => {
  return (
    <main className={styles.content}>
      <section className={styles.avatarSection}>
        <div className={`${styles.avatarCircle} ${styles.shimmer}`} />
        <div className={styles.nameBlock}>
          <div className={`${styles.userNameSkeleton} ${styles.shimmer}`} />
          <div className={`${styles.userHandleSkeleton} ${styles.shimmer}`} />
        </div>
      </section>

      <div className={styles.formSection}>
        <div className={styles.fieldsBlock}>
          {[1, 2, 3, 4].map((i) => (
            <div key={`field-b1-${i}`} className={styles.fieldItem}>
              <div className={`${styles.fieldInputSkeleton} ${styles.shimmer}`} style={{ width: `${100 + i * 15}px` }} />
              <div className={`${styles.fieldLabelSkeleton} ${styles.shimmer}`} />
            </div>
          ))}
        </div>

        <div className={styles.fieldsBlock}>
          {[1, 2, 3].map((i) => (
            <div key={`field-b2-${i}`} className={styles.fieldItem}>
              <div className={`${styles.fieldInputSkeleton} ${styles.shimmer}`} style={{ width: `${110 + i * 20}px` }} />
              <div className={`${styles.fieldLabelSkeleton} ${styles.shimmer}`} />
            </div>
          ))}
        </div>

        <div className={`${styles.buttonSkeleton} ${styles.shimmer}`} />
      </div>
    </main>
  )
}

export default ProfileSettingsSkeleton
