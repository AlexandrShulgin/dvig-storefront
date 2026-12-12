'use client'

import React, { useState } from 'react'
import Image, { StaticImageData } from 'next/image'
import { useRouter } from 'next/navigation'
import styles from './ShopHero.module.css'
import shopphImg from '@/ui/IconsV3/shopph.png'

interface ShopHeroProps {
  shopName?: string
  coverImages?: (string | StaticImageData)[]
  isInFavourite?: boolean
  onToggleFavourite?: () => void
  onShare?: () => void
}

const ShopHero: React.FC<ShopHeroProps> = ({
  shopName = 'Двиг.ру',
  coverImages = [shopphImg],
  isInFavourite = false,
  onToggleFavourite,
  onShare,
}) => {
  const router = useRouter()
  const [activeSlideIndex, setActiveSlideIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleFavClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsAnimating(true)
    if (onToggleFavourite) {
      onToggleFavourite()
    }
    setTimeout(() => {
      setIsAnimating(false)
    }, 350)
  }

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push('/')
    }
  }

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (onShare) {
      onShare()
    }
  }

  return (
    <div className={styles.heroContainer}>
      <div className={styles.coverImageWrapper}>
        <Image
          src={coverImages[activeSlideIndex] || shopphImg}
          alt={shopName}
          fill
          priority
          className={styles.coverImage}
          sizes="(min-width: 1025px) 39vw, (max-width: 430px) 100vw, 430px"
        />
      </div>

      <div className={styles.topNavBar}>
        <button type="button" className={styles.backBtnPill} onClick={handleBack} aria-label="Назад">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className={styles.rightActions}>
          <button
            type="button"
            className={`${styles.iconBtn} ${isInFavourite ? styles.active : ''} ${isAnimating ? styles.favIconClick : ''}`}
            onClick={handleFavClick}
            aria-label={isInFavourite ? 'Удалить магазин из избранного' : 'В избранное'}
            aria-pressed={isInFavourite}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M9.54575 18.3039C6.95957 16.3699 1.83594 11.9487 1.83594 7.97008C1.83594 5.34033 3.76576 3.2085 6.41927 3.2085C7.79427 3.2085 9.16927 3.66683 11.0026 5.50016C12.8359 3.66683 14.2109 3.2085 15.5859 3.2085C18.2394 3.2085 20.1693 5.34033 20.1693 7.97008C20.1693 11.9487 15.0457 16.3699 12.4595 18.3039C11.5892 18.9547 10.416 18.9547 9.54575 18.3039Z"
                fill={isInFavourite ? "#FF3B30" : "none"}
                stroke={isInFavourite ? "#FF3B30" : "#161C19"}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button type="button" className={styles.iconBtn} onClick={handleShareClick} aria-label="Поделиться">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18.3307 11.9167V17.4167C18.3307 18.4292 17.5099 19.25 16.4974 19.25H5.4974C4.48487 19.25 3.66406 18.4292 3.66406 17.4167V11.9167" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10.9974 13.75V2.75M14.2057 5.95833L10.9974 2.75L7.78906 5.95833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ShopHero
