'use client'

import React from 'react'
import styles from './DesktopCardRelated.module.css'
import MainCard from '@/features/Main/Desktop/Components/MainCard/MainCard'
import { CatalogProduct } from '@/app/api/catalog/products'
import { Part } from '@/app/api/used_parts/parts'

interface DesktopCardRelatedProps {
  products: (CatalogProduct | Part)[]
}

const DesktopCardRelated: React.FC<DesktopCardRelatedProps> = ({ products }) => {
  if (!products || products.length === 0) return null


  const items = products.slice(0, 10)

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Может быть интересно</h2>

      <div className={styles.grid}>
        {items.map((prod) => {
          const isCatalogProduct = 'min_price' in prod
          return isCatalogProduct ? (
            <MainCard key={prod.id} product={prod as CatalogProduct} />
          ) : (
            <MainCard key={prod.id} part={prod as Part} />
          )
        })}
      </div>
    </div>
  )
}

export default DesktopCardRelated
