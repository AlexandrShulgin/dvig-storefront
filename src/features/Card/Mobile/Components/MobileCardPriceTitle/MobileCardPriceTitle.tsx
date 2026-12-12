'use client'

import React from 'react'
import Image from 'next/image'
import styles from './MobileCardPriceTitle.module.css'
import brandLogoImg from '@/ui/IconsV3/luz2 1.png'

interface MobileCardPriceTitleProps {
  price: number
  oldPrice?: number
  brandName?: string
  article?: string
  name: string
  isAvailable: boolean
}

const MobileCardPriceTitle = ({
  price,
  oldPrice,
  brandName,
  article,
  name,
  isAvailable
}: MobileCardPriceTitleProps) => {
  const formattedPrice = new Intl.NumberFormat('ru-RU').format(price)
  const formattedOldPrice = oldPrice ? new Intl.NumberFormat('ru-RU').format(oldPrice) : null

  return (
    <div className={styles.container}>
      {brandName && (
        <div className={styles.brandRow}>
          <div className={styles.brandCapsule}>
            <div className={styles.brandLogo}>
              <Image 
                src={brandLogoImg} 
                alt={brandName} 
                width={20} 
                height={20} 
                className={styles.brandLogoImg}
              />
            </div>
            <div className={styles.brandTextGroup}>
              <span className={styles.brandName}>{brandName}</span>
              {article && (
                <>
                  <span className={styles.tagChevron}>›</span>
                  <span className={styles.article}>{article}</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <h1 className={styles.title}>{name}</h1>

      {isAvailable ? (
        <div className={styles.priceRow}>
          <span className={`${styles.price} ${formattedOldPrice ? styles.priceDiscounted : ''}`}>
            {formattedPrice} ₽
          </span>
          {formattedOldPrice && (
            <span className={styles.oldPrice}>{formattedOldPrice} ₽</span>
          )}
        </div>
      ) : (
        <div className={styles.outOfStock}>
          <span className={styles.outOfStockText}>Нет в наличии</span>
        </div>
      )}
    </div>
  )
}

export default MobileCardPriceTitle
