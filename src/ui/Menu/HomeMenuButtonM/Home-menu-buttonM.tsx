'use client'

import React from 'react'
import styles from './Home-menu-button.module.css'
import Home from '../../icons/Home'
import { useRouter } from 'next/navigation'

const HomeMenuButtonM = ({ isActive, onClick }: { isActive?: boolean, onClick?: () => void }) => {

  const router = useRouter()

  const handleHome = () => {
    if (onClick) onClick()
    router.push('/')
  }

  return (
    <div
      className={styles.homeMenuButton}
      onClick={handleHome}
    >
      <div className={styles.iconWrapper}>
        <Home color={isActive ? '#0b1f3a' : '#72859c'} />
      </div>
      <div className={`${styles.buttonTitle} ${isActive ? styles.active : ''}`}>Главная</div>
    </div>
  )
}

export default HomeMenuButtonM