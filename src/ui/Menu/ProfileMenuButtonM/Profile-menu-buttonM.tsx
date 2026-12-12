'use client'

import React from 'react'
import styles from './Profile-menu-button.module.css'
import Profile from '../../icons/Profile'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'


const ProfileMenuButtonM = ({ style, isActive }: { style?: React.CSSProperties, isActive?: boolean }) => {
  const router = useRouter()
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const user = useAuthStore((state) => state.user)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)

  const handleProfile = () => {
    if (isAuthorized) {
      router.push('/my')
    } else {
      setAuthModalOpen(true)
    }
  }

  const truncateName = (name: string) => {
    if (name.length > 9) {
      return name.substring(0, 7) + '..'
    }
    return name
  }

  const buttonTitleText = isAuthorized && user 
    ? truncateName(user.first_name || user.username || 'Профиль') 
    : 'Профиль'

  return (
    <>
      <div
        style={style}
        className={styles.profileMenuButton}
        onClick={handleProfile}
      >
        <div className={styles.iconWrapper}>
          <Profile color={isActive ? '#0b1f3a' : '#72859c'} />
        </div>
        <div className={`${styles.buttonTitle} ${isActive ? styles.active : ''}`}>{buttonTitleText}</div>
      </div>
    </>
  )
}

export default ProfileMenuButtonM