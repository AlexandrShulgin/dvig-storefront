'use client'

import React from 'react'
import styles from './Profile-menu-button.module.css'
import HeaderUserIcon from '@/ui/IconsV2/Desktop/HeaderUserIcon'
import { useAuthStore } from '@/store/authStore'

const ProfileMenuButton = ({ style }: { style?: React.CSSProperties }) => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const user = useAuthStore((state) => state.user)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const setProfileMenuOpen = useAuthStore((state) => state.setProfileMenuOpen)

  const handleProfile = () => {
    if (isAuthorized) {
      setProfileMenuOpen(true)
    } else {
      setAuthModalOpen(true)
    }
  }

  const truncateName = (name: string) => {
    if (name.length > 9) {
      return name.substring(0, 7) + '...'
    }
    return name
  }

  const buttonTitle = isAuthorized && user
    ? truncateName(user.first_name || user.username || 'Профиль')
    : 'Войти'

  return (
    <div
      style={style}
      className={styles.profileMenuButton}
      onClick={handleProfile}
    >
      <div className={styles.iconWrapper}>
        <div className={styles.icon}>
          <HeaderUserIcon />
        </div>
      </div>
      <div className={styles.buttonTitle}>{buttonTitle}</div>
    </div>
  )
}

export default ProfileMenuButton