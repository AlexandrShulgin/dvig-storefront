'use client'

import React, { useMemo, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Swiper as SwiperType } from 'swiper'
import 'swiper/css'
import styles from './CatalogCard.module.css'
import CardFav from '@/ui/IconsV2/Desktop/CardFav'
import RatingStar from '@/ui/IconsV2/Desktop/RatingStar'

import { Part } from '@/app/api/used_parts/parts'
import { usePartImages } from '@/hooks/usePartImages'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useCurrentFavourites } from '@/store/favouriteStore'
import { useAppStore } from '@/store/appStore'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { FallbackImage } from '@/ui/Shared/FallbackImage/FallbackImage'
import { useGetSellers } from '@/app/api/seller'
import { useGetChatRooms } from '@/app/api/chat'
import { useLocation } from '@/hooks/useLocation'
import { isLocalProduct, normalizeCityStem } from '@/utils/productSorting'
import { formatSide } from '@/utils/formatSide'
import { getAttributeFormattedValue } from '@/app/api/catalog/products'

interface CatalogCardProps {
  part: Part
  viewMode?: 'grid' | 'list'
  nodel?: boolean
}

const formatReviewsDeclension = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod100 >= 11 && mod100 <= 19) return `${count} отзывов`
  if (mod10 === 1) return `${count} отзыв`
  if (mod10 >= 2 && mod10 <= 4) return `${count} отзыва`
  return `${count} отзывов`
}

const CatalogCard = ({ part, viewMode = 'list', nodel }: CatalogCardProps) => {
  const swiperRef = useRef<SwiperType>(null)
  const [activeSlideIndex, setActiveSlideIndex] = useState(0)
  const isMobile = useIsMobile()
  const { items, addItem, removeItem } = useCurrentFavourites()
  const isFav = useMemo(() => items.some((item) => item.id === part.id), [items, part.id])
  const openChat = useAppStore((state) => state.openChat)
  const { data: chatRooms } = useGetChatRooms()
  const { selectedCity } = useLocation()

  const images = usePartImages(part.pictures).slice(0, 5)
  const hasImages = images.length > 0

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!swiperRef.current || images.length <= 1) return
    const { left, width } = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - left
    const segmentWidth = width / images.length
    const targetIndex = Math.floor(x / segmentWidth)
    const safeIndex = Math.max(0, Math.min(targetIndex, images.length - 1))
    if (safeIndex !== activeSlideIndex) {
      setActiveSlideIndex(safeIndex)
      swiperRef.current.slideTo(safeIndex, 0)
    }
  }

  const productHref = '/product/' + part.slug + '-' + part.id

  const handleCardClick = () => {
    window.open(productHref, '_blank')
  }

  const handleFavClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isFav) {
      removeItem(part.id)
    } else {
      addItem(part)
    }
  }

  const { data: sellers } = useGetSellers()
  const sellerId = part.supplier?.id || part?.seller_id || part?.seller?.id || 1
  const sellerFromApi = useMemo(() => {
    return sellers?.find((s) => Number(s.id) === Number(sellerId))
  }, [sellers, sellerId])

  const sellerName = part.supplier?.name || sellerFromApi?.name || 'Двиг.ру'
  const sellerPhone = (part.supplier)?.phone || sellerFromApi?.phone || '+7 (800) 777-89-39'
  const rawRating = sellerFromApi?.rating ?? part.supplier?.rating
  const ratingValue = rawRating != null ? Number(rawRating).toFixed(1) : (part.supplier?.rating != null ? Number(part.supplier.rating).toFixed(1) : '4.9')
  const reviewsCount =
    sellerFromApi?.reviews_count ??
    part.supplier?.reviews_count ??
    part.supplier?.reviewsCount ??
    part.supplier?.review_count ??
    part?.offers?.reviewsCount ??
    part?.offers?.reviews_count ??
    232

  const handleSellerClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    window.open(`/shop/${sellerId}`, '_blank')
  }

  const handleReviewsClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    window.open(`/shop/${sellerId}?tab=reviews`, '_blank')
  }

  const handleWriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    useAppStore.setState({ activePartId: part.id })
    const existingRoom = chatRooms?.find(
      (r) => r.product_id === part.id || r.product?.id === part.id
    )
    if (existingRoom?.id) {
      useAppStore.getState().setActiveChatId(existingRoom.id)
    }
    openChat()
  }

  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof window !== 'undefined') {
      window.location.href = `tel:${sellerPhone.replace(/[^0-9+]/g, '')}`
    }
  }

  const partCity = typeof part.city === 'object' ? part.city : undefined
  const selectedOffer = part.selected_offer
  const productCityId =
    selectedOffer?.city?.id ??
    part?.stock_items?.[0]?.warehouse?.city?.id ??
    part.supplier?.city?.id ??
    part?.seller?.city?.id ??
    partCity?.id

  const productCityName =
    selectedOffer?.city?.name ??
    part?.stock_items?.[0]?.warehouse?.city?.name ??
    part.supplier?.city?.name ??
    part?.seller?.city?.name ??
    partCity?.name ??
    (typeof part?.city === 'string' ? part?.city : undefined)

  const originCityName = productCityName || selectedOffer?.city?.name || part.supplier?.city?.name || 'Владивосток'
  const receivingCityName = selectedOffer?.receiving_city?.name

  const isLocal = useMemo(() => {
    if (typeof selectedOffer?.is_local === 'boolean') return selectedOffer.is_local
    if (typeof part?.is_local === 'boolean') return part.is_local

    if (!selectedCity || (!selectedCity.id && !selectedCity.name)) {
      if (part.supplier?.cityStatus === 'local' || part?.cityStatus === 'local') return true
      return false
    }

    if (selectedCity.id && productCityId) {
      if (Number(selectedCity.id) === Number(productCityId)) return true
    }

    const userCityName = selectedCity.name
    const cardCityName = originCityName || productCityName
    if (userCityName && cardCityName) {
      const stemUser = normalizeCityStem(userCityName)
      const stemCard = normalizeCityStem(cardCityName)
      if (stemUser && stemCard && (stemUser === stemCard || stemUser.includes(stemCard) || stemCard.includes(stemUser))) {
        return true
      }
    }

    return isLocalProduct(part, selectedCity)
  }, [part, selectedCity, selectedOffer, productCityId, productCityName, originCityName])

  const deliveryStatusText = isLocal ? 'от 30 минут' : 'от 1 дня'
  let locationText = isLocal
    ? `${originCityName} · ${deliveryStatusText}`
    : `Из ${originCityName}${receivingCityName && receivingCityName !== originCityName ? ` → ${receivingCityName}` : ''} · ${deliveryStatusText}`

  const brandName = (part).brand?.name || part.brand?.name || part.supplier?.name?.split(' ')[0] || ''
  const articleCode = part.marking || part?.article || part?.part_number || part?.sku || ''

  const side = formatSide(part.side_rl, part.side_fr, part.side_ud)
  const rawAttributes = part.attribute_values || []
  const dynamicAttrs = useMemo(() => {
    return rawAttributes
      .map((attr) => ({
        label: typeof attr.attribute === 'object' ? attr.attribute?.name || attr.attribute?.title : String(attr.attribute || ''),
        value: getAttributeFormattedValue(attr) || (String(attr.value || '') + (typeof attr.attribute?.unit === 'string' ? ` ${attr.attribute.unit}` : ''))
      }))
      .filter((item) => item.label && item.value)
  }, [rawAttributes])

  const specsList = useMemo(() => {
    const list: { label?: string; value: string }[] = []
    if (side) {
      list.push({ label: 'Сторона установки:', value: side })
    }
    if (dynamicAttrs.length > 0) {
      for (const attr of dynamicAttrs) {
        if (list.length < 3) {
          list.push({ label: `${attr.label}:`, value: attr.value })
        }
      }
    }
    if (list.length < 3 && part.model?.name) {
      list.push({ label: 'Модель:', value: part.model.name })
    }
    const engineName = (typeof part.engine === 'object' ? part.engine?.name : undefined) || part.engine_name
    if (list.length < 3 && engineName) {
      list.push({ label: 'Двигатель:', value: engineName })
    }
    if (list.length < 3 && (part.note || part.description)) {
      list.push({ value: (part.note || part.description)! })
    }
    return list.slice(0, 3)
  }, [side, dynamicAttrs, part.model, part.engine, part.engine_name, part.note, part.description])

  if (viewMode === 'list' && !isMobile) {
    return (
      <div className={`${styles.card} ${styles.listMode}`} onClick={handleCardClick}>
        <div
          className={styles.listImageContainer}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            setActiveSlideIndex(0)
            swiperRef.current?.slideTo(0, 0)
          }}
        >
          <div className={styles.listFavIcon} onClick={handleFavClick}>
            <CardFav isFav={isFav} />
          </div>

          <div className={styles.listImageInner}>
            {hasImages ? (
              <Swiper
                spaceBetween={0}
                slidesPerView={1}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper
                }}
                className={styles.swiperContainer}
                allowTouchMove={false}
              >
                {images.map((img, index) => (
                  <SwiperSlide key={index}>
                    <div style={{ position: 'relative', width: 230, height: 173 }}>
                      <FallbackImage
                        fill
                        src={img}
                        alt={part.name}
                        className={styles.listImage}
                        unoptimized
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className={styles.imagePlaceholder}>
                <NoPhotoCamera width={48} height={48} />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className={styles.carouselDots}>
              {images.slice(0, 3).map((_, idx) => (
                <div
                  key={idx}
                  className={idx === activeSlideIndex ? styles.dotActive : styles.dotInactive}
                />
              ))}
            </div>
          )}
        </div>

        <div className={styles.listContent}>
          <div className={styles.listMiddle}>
            <div className={styles.listTopHeader}>
              {(brandName || articleCode) && (
                <div className={styles.brandArticleLine}>
                  {brandName && <span className={styles.brandName}>{brandName}</span>}
                  {brandName && articleCode && <span className={styles.articleSeparator}>›</span>}
                  {articleCode && <span className={styles.articleCode}>{articleCode}</span>}
                </div>
              )}
              <a
                className={styles.listTitle}
                href={productHref}
                target="_blank"
                rel="noopener"
                onClick={(e) => e.stopPropagation()}
              >
                {part.name}
              </a>
            </div>

            <div className={styles.listSpecs}>
              {specsList.map((spec, idx) => (
                <div key={idx} className={styles.specRow}>
                  {spec.label && <span className={styles.specLabel}>{spec.label}</span>}
                  <span className={spec.label ? styles.specValue : styles.specNote}>{spec.value}</span>
                </div>
              ))}
            </div>

            {!nodel && (
              <div className={styles.listDelivery}>
                <div className={`${styles.deliveryDot} ${isLocal ? styles.dotGreen : styles.dotGrey}`} />
                <span className={styles.deliveryText}>{locationText}</span>
              </div>
            )}
          </div>

          <div className={styles.listRight}>
            <div className={styles.listPriceBlock}>
              <div className={styles.listPrice}>
                {formatPrice(part.price)}&nbsp;₽
              </div>
              <div className={styles.storeRatingBlock}>
                <span
                  className={styles.sellerName}
                  onClick={handleSellerClick}
                  title="Магазин продавца"
                >
                  {sellerName}
                </span>
                <div
                  className={styles.ratingRow}
                  onClick={handleReviewsClick}
                  title="Отзывы о продавце"
                >
                  <span className={styles.starIcon}>
                    <RatingStar />
                  </span>
                  <span className={styles.ratingText}>
                    {ratingValue} · {formatReviewsDeclension(reviewsCount)}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.hoverActionButtons}>
              <button
                type="button"
                className={styles.btnWrite}
                onClick={handleWriteClick}
              >
                Написать
              </button>
              <button
                type="button"
                className={styles.btnCall}
                onClick={handleCallClick}
              >
                Позвонить
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.card} ${styles.gridMode}`} onClick={handleCardClick}>
      <div
        className={styles.imageContainer}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setActiveSlideIndex(0)
          swiperRef.current?.slideTo(0, 0)
        }}
      >
        <div className={styles.favButton} onClick={handleFavClick}>
          <CardFav isFav={isFav} />
        </div>
        <div className={styles.imageInner}>
          {hasImages ? (
            <Swiper
              spaceBetween={0}
              slidesPerView={1}
              onSwiper={(swiper) => {
                swiperRef.current = swiper
              }}
              className={styles.swiperContainer}
              allowTouchMove={false}
            >
              {images.map((img, index) => (
                <SwiperSlide key={index}>
                  <div className={styles.imageWrapper}>
                    <FallbackImage
                      fill
                      src={img}
                      alt={part.name}
                      className={styles.image}
                      unoptimized
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className={styles.imagePlaceholder}>
              <NoPhotoCamera width={60} height={60} />
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className={styles.gridCarouselDots}>
            {images.slice(0, 3).map((_, idx) => (
              <div
                key={idx}
                className={idx === activeSlideIndex ? styles.dotActive : styles.dotInactive}
              />
            ))}
          </div>
        )}
      </div>

      <div className={styles.gridContent}>
        <div className={styles.gridPrice}>
          {formatPrice(part.price)}&nbsp;₽
        </div>
        {brandName ? (
          <div className={styles.gridBrand}>
            {brandName}
          </div>
        ) : null}
        <a
          className={styles.name}
          href={productHref}
          target="_blank"
          rel="noopener"
          onClick={(e) => e.stopPropagation()}
        >
          {part.name}
        </a>
        <div className={styles.gridDelivery}>
          <div className={`${styles.deliveryDot} ${isLocal ? styles.dotGreen : styles.dotGrey}`} />
          <span className={styles.gridDeliveryText}>{locationText}</span>
        </div>
      </div>
    </div>
  )
}

export default CatalogCard
