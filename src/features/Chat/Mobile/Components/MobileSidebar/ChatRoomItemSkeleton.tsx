import React from 'react'
import styles from './ChatRoomItemSkeleton.module.css'
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css'

interface ChatRoomItemSkeletonProps {
  hasBottomBorder?: boolean
}

export const ChatRoomItemSkeleton: React.FC<ChatRoomItemSkeletonProps> = ({ hasBottomBorder = true }) => {
  return (
    <div className={styles.item}>
      <div className={`${styles.avatar} ${sharedStyles.shimmer}`} />
      <div className={styles.contentCol}>
        <div className={styles.titleProductGroup}>
          <div className={styles.titleRow}>
            <div className={`${styles.nameSkeleton} ${sharedStyles.shimmer}`} />
            <div className={`${styles.timeSkeleton} ${sharedStyles.shimmer}`} />
          </div>
          <div className={styles.productRow}>
            <div className={`${styles.productSkeleton} ${sharedStyles.shimmer}`} />
          </div>
        </div>
        <div className={styles.messageRow}>
          <div className={`${styles.messageSkeleton} ${sharedStyles.shimmer}`} />
        </div>
      </div>
      {hasBottomBorder && <div className={styles.bottomBorder} />}
    </div>
  )
}

export default ChatRoomItemSkeleton
