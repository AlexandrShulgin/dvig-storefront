'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import styles from './MobileVariantCard.module.css'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'

export interface VariantItem {
  id: number
  price: number
  brand: string
  article?: string
  name: string
  city: string
  cityStatus: 'local' | 'delivery'
  image: string
  isPromo?: boolean
  slug?: string
}

interface MobileVariantCardProps {
  item: VariantItem
}

const MobileVariantCard = ({ item }: MobileVariantCardProps) => {
  const router = useRouter()
  const [hasError, setHasError] = useState(false)
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price)
  }

  const handleCardClick = () => {
    if (item.slug && item.id) {
      const slugWithId = item.slug.endsWith(`-${item.id}`)
        ? item.slug
        : `${item.slug}-${item.id}`
      router.push(`/product/${slugWithId}`)
    } else if (item.id) {
      router.push(`/product/${item.id}`)
    } else if (item.slug) {
      router.push(`/product/${item.slug}`)
    } else {
      router.push('/product')
    }
  }

  const hasValidImage = Boolean(
    item.image &&
    item.image.trim().length > 0 &&
    !item.image.includes('placeholder.png') &&
    !hasError
  )

  return (
    <div className={styles.card} onClick={handleCardClick}>
      <div className={styles.imageWrapper}>
        {hasValidImage ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className={styles.image}
            sizes="170px"
            unoptimized
            onError={() => setHasError(true)}
          />
        ) : (
          <div className={styles.noPhotoPlaceholder}>
            <NoPhotoCamera width={52} height={52} color="#D9DEDA" />
          </div>
        )}
      </div>

      <div className={styles.infoArea}>
        <div className={`${styles.price} ${item.isPromo ? styles.promoPrice : ''}`}>
          {formatPrice(item.price)} ₽
        </div>

        <div className={styles.contentCol}>
          <div className={styles.brandRow}>
            <span className={styles.brandName}>{item.brand}</span>
            {item.article && (
              <>
                <span className={styles.chevron}>
                  <BrandChevron />
                </span>
                <span className={styles.articleName}>{item.article}</span>
              </>
            )}
          </div>

          <div className={styles.detailsCol}>
            <div className={styles.name}>{item.name}</div>
            <div className={styles.locationRow}>
              <span
                className={`${styles.statusDot} ${
                  item.cityStatus === 'local' ? styles.statusLocal : styles.statusDelivery
                }`}
              />
              <span className={styles.locationText}>{item.city}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MobileVariantCard
