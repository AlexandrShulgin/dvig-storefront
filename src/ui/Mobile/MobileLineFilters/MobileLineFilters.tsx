'use client'

import React from 'react'
import styles from './MobileLineFilters.module.css'
import { useAppStore } from '@/store/appStore'



const MobileLineFilters = () => {
  const openModal = useAppStore((state) => state.openModal)

  const handleSearchClick = () => {
    openModal('Название запчасти', 'Найти запчасти', [], 'part')
  }

  return (
    <div className={styles.mobileFilters}>
      <h1 className={styles.title}>Более 2 400 000 автозапчастей в наличии</h1>
      <button className={styles.searchButton} onClick={handleSearchClick}>
        Быстрый поиск по авто
      </button>
    </div>
  )
}

export default MobileLineFilters