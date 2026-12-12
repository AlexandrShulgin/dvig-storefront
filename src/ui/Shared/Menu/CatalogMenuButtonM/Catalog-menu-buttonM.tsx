'use client'

import React from 'react'
import styles from './Catalog-menu-button.module.css'
import { useRouter } from 'next/navigation'
import Catalog from '@/ui/icons/MenuIcons/Catalog'

const CatalogMenuButtonM = ({ isActive, onClick }: { isActive?: boolean, onClick?: () => void }) => {

  const router = useRouter()

  const handleHome = () => {
    if (onClick) onClick()
    router.push('/used')
  }

  return (
    <div
      className={styles.homeMenuButton}
      onClick={handleHome}
    >
      <div className={styles.iconWrapper}>
        <Catalog color={isActive ? '#0b1f3a' : '#72859c'} />
      </div>
      <div className={`${styles.buttonTitle} ${isActive ? styles.active : ''}`}>Каталог</div>
    </div>
  )
}

export default CatalogMenuButtonM