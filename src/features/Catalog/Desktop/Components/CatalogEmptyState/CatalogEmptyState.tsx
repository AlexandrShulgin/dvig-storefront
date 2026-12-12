import React from 'react'
import Image from 'next/image'
import styles from './CatalogEmptyState.module.css'

interface CatalogEmptyStateProps {
  onReset?: () => void
}

const CatalogEmptyState: React.FC<CatalogEmptyStateProps> = ({ onReset }) => {
  return (
    <div className={styles.container}>
      <Image 
        src="/assets/imgs/notfound.png" 
        alt="Товары не найдены" 
        className={styles.image} 
        width={160}
        height={160}
      />
      <div className={styles.textBlock}>
        <h2 className={styles.title}>Нет подходящих товаров</h2>
        <p className={styles.subtitle}>
          попробуйте смягчить условия поиска или поискать в другой категории
        </p>
      </div>
      <button className={styles.resetBtn} onClick={onReset}>
        Сбросить фильтры
      </button>
    </div>
  )
}

export default CatalogEmptyState
