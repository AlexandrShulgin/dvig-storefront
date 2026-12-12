'use client'

import React, { useState } from 'react'
import styles from './MessageMenuButton.module.css'
import HeaderMessageIcon from '@/ui/IconsV2/Desktop/HeaderMessageIcon'
import { useAuthStore } from '@/store/authStore'
import { useAppStore } from '@/store/appStore'

const MessageMenuButton = ({ style }: { style?: React.CSSProperties }) => {
  const [isHovered, setIsHovered] = useState(false)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const openChat = useAppStore((state) => state.openChat)

  const handleClick = () => {
    const isLocal = typeof window !== 'undefined'
      ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.endsWith('.localhost') || window.location.hostname === 'dvig.test')
      : process.env.NODE_ENV === 'development';
    if (isAuthorized || isLocal) {
      openChat()
    } else {
      setAuthModalOpen(true)
    }
  }

  return (
    <div
      style={style}
      className={styles.messageMenuButton}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      <div className={styles.iconWrapper}>
        <div className={styles.icon}>
          <HeaderMessageIcon color="#161C19" />
        </div>
      </div>
      <div className={styles.buttonTitle}>Сообщения</div>
    </div>
  )
}

export default MessageMenuButton
