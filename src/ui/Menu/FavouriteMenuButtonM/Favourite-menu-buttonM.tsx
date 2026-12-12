'use client'

import React from 'react'
import styles from './Favourite-menu-button.module.css'
import { useRouter } from 'next/navigation'
import Favorite from '@/ui/icons/MenuIcons/Favorite'

const FavouriteMenuButtonM = ({ style, isActive, onClick }: { style?: React.CSSProperties, isActive?: boolean, onClick?: () => void }) => {

  const router = useRouter()

  const handleFavourite = () => {
    if (onClick) onClick()
    router.push('/my/favorites')
  }

  return (
    <div
      style={style}
      className={styles.favouriteMenuButton}
      onClick={handleFavourite}
    >
      <div className={styles.iconWrapper}>
        <Favorite color={isActive ? '#0b1f3a' : '#72859c'} />
      </div>
      <div className={`${styles.buttonTitle} ${isActive ? styles.active : ''}`}>Избранное</div>
    </div>
  )
}

export default FavouriteMenuButtonM