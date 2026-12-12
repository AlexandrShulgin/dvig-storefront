'use client'

import React, { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import styles from './MainCard.module.css'
import CardFav from '@/ui/IconsV2/Desktop/CardFav'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'
import { CatalogProduct } from '@/app/api/catalog/products'
import { Part } from '@/app/api/used_parts/parts'
import { usePartImages } from '@/hooks/usePartImages'
import { useLocation } from '@/hooks/useLocation'
import { useCurrentFavourites } from '@/store/favouriteStore'

const CrossedHeartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.0303 3.08194C18.1231 3.08194 20.3223 5.58503 20.3223 8.53604C20.3221 10.7771 18.9125 12.9552 17.4229 14.6679C15.8918 16.4282 14.0701 17.927 12.8613 18.831C11.6707 19.7211 10.0558 19.7212 8.86523 18.831C7.65644 17.927 5.83567 16.4281 4.30469 14.6679C2.81502 12.9552 1.40544 10.7772 1.40527 8.53604C1.40527 5.58503 3.60437 3.08194 6.69727 3.08194C8.06831 3.08201 9.37493 3.50642 10.8633 4.7626C12.3519 3.50607 13.659 3.08194 15.0303 3.08194Z" fill="white" stroke="white" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9.54017 17.9299C7.1891 16.1717 2.53125 12.1524 2.53125 8.53546C2.53125 6.14478 4.28563 4.20676 6.69792 4.20676C7.94792 4.20676 9.19792 4.62342 10.8646 6.29009C12.5312 4.62342 13.7812 4.20676 15.0312 4.20676C17.4435 4.20676 19.1979 6.14478 19.1979 8.53546C19.1979 12.1524 14.5401 16.1717 12.189 17.9299C11.3978 18.5214 10.3313 18.5214 9.54017 17.9299Z" fill="white" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2.16309 2.00003L18.7667 16.4333" stroke="white" strokeWidth="4" strokeLinecap="round"/>
    <path d="M2.16309 2.00003L18.7667 16.4333" stroke="black" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

export interface MainCardProps {
  product?: CatalogProduct
  part?: Part
  type?: 'part' | 'service'
  disableImageScroll?: boolean
  favIconType?: 'default' | 'crossed'
  onFavClick?: (id: number) => void
  placeholderData?: {
    id: number
    price: number
    oldPrice?: number
    brand: string | { name: string }
    article?: string
    name: string
    city: string
    cityStatus: 'local' | 'delivery'
    image?: string
    images?: string[]
    isContain?: boolean
    dots: number
    activeDot: number
    noImage?: boolean
  }
}

const MainCard: React.FC<MainCardProps> = ({
  product,
  part,
  placeholderData,
  disableImageScroll = false,
  favIconType = 'default',
  onFavClick
}) => {
  const [isAnimating, setIsAnimating] = useState(false)
  const [activeDot, setActiveDot] = useState(placeholderData ? placeholderData.activeDot : 0)
  const [windowStart, setWindowStart] = useState(0)

  const { selectedCity } = useLocation()
  const { items, addItem, removeItem } = useCurrentFavourites()

  const carouselRef = useRef<HTMLDivElement>(null)
  const isSwipingRef = useRef(false)
  const touchStartPos = useRef({ x: 0, y: 0 })
  const scrollRafId = useRef<number | null>(null)

  const targetId = product ? product.id : (part?.id || placeholderData?.id || 0)
  const isFav = targetId ? items.some((item) => String(item.id) === String(targetId)) : false

  const partImages = usePartImages(part?.pictures || [])
  const images = product
    ? (product.images || [])
    : (partImages.length > 0
      ? partImages
      : (placeholderData?.noImage
        ? []
        : (placeholderData?.images && placeholderData.images.length > 0
          ? placeholderData.images
          : (placeholderData?.image
            ? [placeholderData.image]
            : []))))

  const hasImages = images.length > 0

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touchStartPos.current = { x: t.clientX, y: t.clientY }
    isSwipingRef.current = false
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    const t = e.touches[0]
    const dx = Math.abs(t.clientX - touchStartPos.current.x)
    const dy = Math.abs(t.clientY - touchStartPos.current.y)
    if (dx > 8 || dy > 8) {
      isSwipingRef.current = true
    }
  }

  const handleCarouselScroll = () => {
    if (scrollRafId.current !== null) return
    scrollRafId.current = requestAnimationFrame(() => {
      if (carouselRef.current) {
        const el = carouselRef.current
        const width = el.clientWidth || 1
        const newIndex = Math.round(el.scrollLeft / width)
        if (newIndex !== activeDot && newIndex >= 0 && newIndex < images.length) {
          setActiveDot(newIndex)
        }
      }
      scrollRafId.current = null
    })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disableImageScroll || images.length <= 1 || !carouselRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const segmentWidth = rect.width / images.length
    const targetIndex = Math.min(Math.max(0, Math.floor(x / segmentWidth)), images.length - 1)
    if (targetIndex !== activeDot) {
      setActiveDot(targetIndex)
      const el = carouselRef.current
      el.scrollTo({ left: targetIndex * el.clientWidth, behavior: 'instant' as ScrollBehavior })
    }
  }

  const handleMouseLeave = () => {
    if (disableImageScroll || images.length <= 1 || !carouselRef.current) return
    setActiveDot(0)
    carouselRef.current.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleCardClick = () => {
    const slug = product ? product.slug : (part?.slug || '')
    const id = product ? product.id : (part?.id || placeholderData?.id || 0)
    if (slug || id) {
      window.open(`/product/${slug ? `${slug}-` : ''}${id}`, '_blank')
    }
  }

  const handleImageContainerClick = (e: React.MouseEvent) => {
    if (isSwipingRef.current) {
      e.stopPropagation()
      return
    }
    handleCardClick()
  }

  const prevActiveRef = useRef(activeDot)

  useEffect(() => {
    const total = placeholderData?.dots || images.length
    const maxVisible = 4

    if (total <= maxVisible) {
      setWindowStart(0)
      prevActiveRef.current = activeDot
      return
    }

    const prev = prevActiveRef.current
    prevActiveRef.current = activeDot

    setWindowStart((current) => {
      let nextStart = current

      if (activeDot > prev) {
        if (activeDot >= current + maxVisible - 1) {
          nextStart = activeDot - (maxVisible - 2)
        }
      } else if (activeDot < prev) {
        if (activeDot <= current) {
          nextStart = activeDot - 1
        }
      }

      return Math.max(0, Math.min(total - maxVisible, nextStart))
    })
  }, [activeDot, images.length, placeholderData?.dots])

  const renderDots = (totalCount: number, currentActive: number) => {
    if (totalCount <= 1) return null

    const maxVisible = 4
    const isMoreThanMax = totalCount > maxVisible
    const dotSpacing = 7
    const translateX = isMoreThanMax ? -(windowStart * dotSpacing) : 0
    const containerWidth = isMoreThanMax
      ? 34
      : (totalCount - 1) * 4 + (totalCount - 1) * 3 + 13

    return (
      <div
        className={styles.dotsContainer}
        style={{ width: `${containerWidth}px` }}
      >
        <div className={styles.dotsViewport}>
          <div
            className={styles.dotsTrack}
            style={{ transform: `translateX(${translateX}px)` }}
          >
            {Array.from({ length: totalCount }).map((_, idx) => {
              const isActive = idx === currentActive
              let dotClass = styles.dot
              if (isActive) {
                dotClass = `${styles.dot} ${styles.dotActive}`
              } else {
                dotClass = `${styles.dot} ${styles.dotNonActive}`
              }

              return (
                <span
                  key={idx}
                  className={dotClass}
                />
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat('ru-RU').format(p)
  }

  const handleFavClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsAnimating(true)
    setTimeout(() => {
      setIsAnimating(false)
    }, 400)

    if (onFavClick) {
      onFavClick(targetId)
      return
    }

    if (isFav) {
      removeItem(targetId)
    } else {
      if (product) {
        const partCompatible = {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.min_price || 0,
          brand: product.brand,
          marking: product.sku || product.oem || '',
          supplier: product.seller,
          pictures: (product.images || []).map((img, idx) => ({
            id: idx,
            image: img,
            width: 400,
            height: 300,
            content_type: 'image/jpeg',
            ordering: idx,
            absolute_url: img
          }))
        }
        addItem(partCompatible)
      } else if (part) {
        addItem(part)
      }
    }
  }

  const brandName = placeholderData
    ? (typeof placeholderData.brand === 'object' && placeholderData.brand !== null
        ? (placeholderData.brand).name || ''
        : String(placeholderData.brand || ''))
    : (product?.brand?.name || part?.brand?.name || '')

  const article = placeholderData?.article || product?.sku || product?.oem || part?.marking || ''
  const name = placeholderData?.name || product?.name || part?.name || ''
  const price = placeholderData ? placeholderData.price : (product ? (product.min_price || 0) : (part?.price || 0))
  const oldPrice = placeholderData?.oldPrice || (product)?.old_price || (part)?.old_price

  const city = placeholderData?.city || product?.seller?.city?.name || product?.stock_items?.[0]?.warehouse?.city?.name || part?.supplier?.city?.name || 'Владивосток'

  const productCityId = product?.seller?.city?.id || product?.stock_items?.[0]?.warehouse?.city?.id
  const productCityName = product?.seller?.city?.name || product?.stock_items?.[0]?.warehouse?.city?.name
  const isLocal = placeholderData
    ? (placeholderData.cityStatus === 'local')
    : (product
      ? Boolean(selectedCity && (
          (productCityId && productCityId === selectedCity.id) ||
          (productCityName && selectedCity.name && productCityName.toLowerCase() === selectedCity.name.toLowerCase())
        ))
      : Boolean(selectedCity && (part?.supplier?.city?.id === selectedCity.id || (part?.supplier?.city?.name && selectedCity.name && part.supplier.city.name.toLowerCase() === selectedCity.name.toLowerCase()))))

  const cityStatus = isLocal ? 'local' : 'delivery'

  return (
    <div className={styles.card}>
      <div className={styles.imageWrapperOuter}>
        <div
          className={styles.imageContainer}
          onClick={handleImageContainerClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className={`${styles.favIcon} ${isAnimating ? styles.favIconClick : ''}`} onClick={handleFavClick}>
            {favIconType === 'crossed' ? <CrossedHeartIcon /> : <CardFav isFav={isFav} />}
          </div>

          {hasImages ? (
            disableImageScroll || images.length <= 1 ? (
              <div className={styles.imageWrapper}>
                <Image
                  width={400}
                  height={300}
                  src={images[0]}
                  alt={name}
                  className={`${styles.image} ${placeholderData?.isContain ? styles.imageContain : ''}`}
                  priority
                  unoptimized
                />
              </div>
            ) : (
              <div
                ref={carouselRef}
                className={styles.carouselContainer}
                onScroll={handleCarouselScroll}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
              >
                {images.map((img, index) => (
                  <div key={index} className={styles.carouselSlide}>
                    <div className={styles.imageWrapper}>
                      <Image
                        width={400}
                        height={300}
                        src={img}
                        alt={name}
                        className={`${styles.image} ${placeholderData?.isContain ? styles.imageContain : ''}`}
                        priority={index === 0}
                        loading={index <= 1 ? 'eager' : 'lazy'}
                        decoding="async"
                        sizes="(max-width: 1200px) 25vw, 236px"
                        unoptimized
                      />
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className={styles.imagePlaceholder}>
              <NoPhotoCamera width={60} height={60} />
            </div>
          )}
        </div>

        {!disableImageScroll && (
          placeholderData && placeholderData.dots > 1
            ? renderDots(placeholderData.dots, activeDot)
            : hasImages && images.length > 1 && renderDots(images.length, activeDot)
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.priceRow}>
          {oldPrice && oldPrice > price ? (
            <>
              <span className={styles.priceWithDiscount}>{formatPrice(price)} ₽</span>
              <span className={styles.oldPrice}>{formatPrice(oldPrice)} ₽</span>
            </>
          ) : (
            <span className={styles.price}>
              {price > 0 ? `${formatPrice(price)} ₽` : 'Нет в наличии'}
            </span>
          )}
        </div>

        {(brandName || article) && (
          <div className={styles.brandRow} onClick={handleCardClick}>
            {brandName && <span className={styles.brandName}>{brandName}</span>}
            {article && (
              <>
                <span className={styles.separator}>
                  <BrandChevron />
                </span>
                <span className={styles.articleName}>{article}</span>
              </>
            )}
          </div>
        )}

        <div className={styles.name} onClick={handleCardClick} title={name}>
          {name}
        </div>

        <div className={styles.locationRow}>
          <span className={`${styles.statusDot} ${cityStatus === 'local' ? styles.statusLocal : styles.statusDelivery}`} />
          <span className={styles.locationText}>{city}</span>
        </div>
      </div>
    </div>
  )
}

export default MainCard
