import React from 'react'
import { Part } from '@/app/api/used_parts/parts'
import { CatalogProduct } from '@/app/api/catalog/products'
import styles from './MainBlock.module.css'
import MainCard from '../MainCard/MainCard'
import MainCardSkeleton from '../MainCard/MainCardSkeleton'

interface MainBlockProps {
  type: 'part' | 'service'
  title?: string
  products?: CatalogProduct[]
  parts?: Part[]
  isLoading?: boolean
}

const MainBlock: React.FC<MainBlockProps> = ({ type, title = 'Рекомендации', products, parts = [], isLoading }) => {
  const itemsList = products && products.length > 0 ? products : null

  return (
    <div className={styles.mainBlock}>
      <div className={styles.header}>
        <h2 className={styles.titleText}>{title}</h2>
      </div>
      <div className={styles.cards}>
        {isLoading ? (
          Array.from({ length: 10 }).map((_, index) => (
            <MainCardSkeleton key={`skeleton-${index}`} />
          ))
        ) : itemsList ? (
          itemsList.map((product) => (
            <MainCard type={type} key={product.id} product={product} />
          ))
        ) : (
          parts?.map((item) => (
            <MainCard type={type} key={item.id} part={item} />
          ))
        )}
      </div>
    </div>
  )
}

export default MainBlock
