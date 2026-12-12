'use client'

import React from 'react'
import styles from './Favourite-menu-button.module.css'
import { useRouter } from 'next/navigation'

import HeaderFavoriteIcon from '@/ui/IconsV2/Desktop/HeaderFavoriteIcon'

const FavouriteMenuButton = ({ style }: { style?: React.CSSProperties }) => {

  const router = useRouter()

  const handleFavourite = () => {
    router.push('/my/favorites')
  }

  return (
    <div
      style={style}
      className={styles.favouriteMenuButton}
      onClick={handleFavourite}
    >
      <div className={styles.iconWrapper}>
        <div className={styles.icon}>
          <HeaderFavoriteIcon />
        </div>
      </div>
      <div className={styles.buttonTitle}>Избранное</div>
    </div>
  )
}

export default FavouriteMenuButton