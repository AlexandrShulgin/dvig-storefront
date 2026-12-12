'use client'

import React, { useState } from 'react'
import styles from './Catalog-menu-button.module.css'
import Catalog from '../../icons/Catalog'

const CatalogMenuButton = ({ onClick }: { onClick: () => void }) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className={styles.catalogMenuButton}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <Catalog color={isHovered ? '#1E40AF' : undefined} />
      <div className={styles.buttonTitle}>Каталог</div>
    </div>
  )
}

export default CatalogMenuButton