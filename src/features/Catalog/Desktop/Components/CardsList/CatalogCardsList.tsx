'use client'

import React from 'react'
import styles from './CatalogCardsList.module.css'

const CatalogCardsList = ({ children, viewMode = 'grid' }: { children?: React.ReactNode, viewMode?: 'grid' | 'list' }) => {
  return (
    <div className={`${styles.container} ${styles[viewMode]}`}>
      {children}
    </div>
  )
}

export default CatalogCardsList
