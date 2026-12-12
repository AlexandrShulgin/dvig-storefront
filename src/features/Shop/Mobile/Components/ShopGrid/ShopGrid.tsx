'use client'

import React, { useEffect, useRef } from 'react'
import styles from './ShopGrid.module.css'
import MainCard from '@/features/Main/Desktop/Components/MainCard/MainCard'
import { useIsMobile } from '@/hooks/useIsMobile'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import { Part } from '@/app/api/used_parts/parts'
import { CatalogProduct } from '@/app/api/catalog/products'

interface ShopGridProps {
  products?: CatalogProduct[]
  parts?: Part[]
  isLoading?: boolean
  hasNextPage?: boolean
  fetchNextPage?: () => void
  isFetchingNextPage?: boolean
  isPlaceholder?: boolean
}

const MOCK_PIXSO_PARTS: Array<{
  id: number
  price: number
  oldPrice?: number
  brand: string
  article?: string
  name: string
  city: string
  cityStatus: 'local' | 'delivery'
  dots: number
  activeDot: number
}> = [
  {
    id: 1786,
    price: 19993,
    brand: 'LUZAR',
    article: 'LAC 0701',
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ ...',
    city: 'Екатеринбург',
    cityStatus: 'local',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 1787,
    price: 243,
    brand: 'ARNEZI',
    article: 'A0103017',
    name: 'Щетка для зачистки клемм аккумулятора',
    city: 'Екатеринбург',
    cityStatus: 'local',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 1788,
    price: 495000,
    brand: 'MITSUBISHI',
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    city: 'Из Владивостока',
    cityStatus: 'delivery',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 1789,
    price: 559,
    brand: 'MANN-FILTER',
    article: 'H1017N',
    name: 'Фильтр масляный',
    city: 'Екатеринбург',
    cityStatus: 'local',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 1790,
    price: 10000,
    oldPrice: 11000,
    brand: 'LEXUS',
    name: 'Редуктор задний Lexus RX450H GYL25 2GR',
    city: 'Из Владивостока',
    cityStatus: 'delivery',
    dots: 2,
    activeDot: 0,
  },
  {
    id: 1791,
    price: 1747,
    brand: 'OSRAM',
    article: '5201DWP-1BL',
    name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 10X1 1шт',
    city: 'Екатеринбург',
    cityStatus: 'local',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 1792,
    price: 1500,
    brand: 'NISSAN',
    name: 'Бампер передний Nissan Skyline V36',
    city: 'Из Уссурийска',
    cityStatus: 'delivery',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 1793,
    price: 15000,
    brand: 'NISSAN',
    name: 'Крыша Nissan Leaf ZE1',
    city: 'Из Владивостока',
    cityStatus: 'delivery',
    dots: 4,
    activeDot: 0,
  },
]

const ShopGrid: React.FC<ShopGridProps> = ({
  products,
  parts,
  isLoading = false,
  hasNextPage = false,
  fetchNextPage,
  isFetchingNextPage = false,
  isPlaceholder = false
}) => {
  const ProductCard = useIsMobile() === false ? MainCard : MainCardM
  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const currentTarget = observerTarget.current
    if (!currentTarget || !hasNextPage || isFetchingNextPage || !fetchNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(currentTarget)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  if (isLoading && (!products || products.length === 0) && (!parts || parts.length === 0)) {
    return (
      <div className={styles.gridContainer}>
        {Array.from({ length: 10 }).map((_, index) => (
          <MainCardMSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    )
  }

  if (products && products.length > 0) {
    return (
      <div className={styles.gridContainer}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} type="part" />
        ))}

        <div ref={observerTarget} className={styles.loadMarker} />

        {isFetchingNextPage &&
          Array.from({ length: 4 }).map((_, index) => (
            <MainCardMSkeleton key={`next-skeleton-${index}`} />
          ))}
      </div>
    )
  }

  if (parts && parts.length > 0) {
    return (
      <div className={styles.gridContainer}>
        {parts.map((part) => (
          <ProductCard key={part.id} part={part} type="part" />
        ))}
      </div>
    )
  }

  if (isPlaceholder) {
    return (
      <div className={styles.gridContainer}>
        {MOCK_PIXSO_PARTS.map((placeholder) => (
          <ProductCard key={placeholder.id} placeholderData={placeholder} type="part" />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.gridContainer}>
      <div className={styles.emptyState}>Запчасти не найдены</div>
    </div>
  )
}

export default ShopGrid
