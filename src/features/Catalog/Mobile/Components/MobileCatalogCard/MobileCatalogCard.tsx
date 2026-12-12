'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styles from './MobileCatalogCard.module.css'
import type { Part, Supplier } from '@/app/api/used_parts/parts'
import { useLocation } from '@/hooks/useLocation'
import { FallbackImage } from '@/ui/Shared/FallbackImage/FallbackImage'
import { useAppStore } from '@/store/appStore'
import { useGetChatRooms } from '@/app/api/chat'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'
import { useGetSellers } from '@/app/api/seller'
import { useChatWsStore } from '@/store/chatWsStore'
import RatingStar from '@/ui/IconsV2/Desktop/RatingStar'
import { isLocalProduct, normalizeCityStem } from '@/utils/productSorting'

const CallIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8.39507 5.23615L8.02596 4.40567C7.78462 3.86266 7.66395 3.59115 7.48349 3.38336C7.25732 3.12297 6.96251 2.93138 6.6327 2.83047C6.36954 2.74994 6.07242 2.74994 5.47819 2.74994C4.60892 2.74994 4.17428 2.74994 3.80942 2.91704C3.37963 3.11387 2.99148 3.54128 2.83683 3.98799C2.70555 4.3672 2.74316 4.75692 2.81836 5.53633C3.61891 13.8326 8.16733 18.381 16.4636 19.1816C17.243 19.2568 17.6328 19.2944 18.0119 19.1631C18.4587 19.0084 18.886 18.6203 19.0829 18.1905C19.25 17.8257 19.25 17.391 19.25 16.5217C19.25 15.9275 19.25 15.6304 19.1695 15.3673C19.0686 15.0375 18.877 14.7427 18.6165 14.5164C18.4088 14.336 18.1373 14.2153 17.5943 13.9739L16.7638 13.6049C16.1757 13.3435 15.8817 13.2128 15.5829 13.1844C15.2969 13.1572 15.0086 13.1973 14.741 13.3016C14.4613 13.4105 14.2142 13.6164 13.7197 14.0285C13.2276 14.4385 12.9816 14.6436 12.6809 14.7534C12.4144 14.8508 12.062 14.8868 11.7813 14.8455C11.4646 14.7988 11.2222 14.6692 10.7372 14.4101C9.22832 13.6037 8.39623 12.7716 7.58988 11.2628C7.33071 10.7778 7.20113 10.5353 7.15446 10.2186C7.11309 9.93794 7.14915 9.58558 7.24652 9.31901C7.35636 9.01836 7.56141 8.77231 7.97151 8.28019C8.38348 7.78581 8.58948 7.53862 8.69839 7.25894C8.80261 6.9913 8.84273 6.70297 8.81554 6.41705C8.78711 6.11825 8.65643 5.82422 8.39507 5.23615Z"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
)

const ChatIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M11.0007 18.7917C17.5391 18.7917 20.1673 15.098 20.1673 10.5417C20.1673 5.98531 18.4557 2.29166 11.0007 2.29166C3.78906 2.29166 1.83398 5.98531 1.83398 10.5417C1.83398 12.4403 2.17346 14.1892 3.09129 15.5833C4.24739 17.4167 3.66047 19.0972 2.75065 19.7083C4.2315 19.7083 5.22759 19.237 5.86034 18.7702C6.30963 18.4387 6.88196 18.275 7.42418 18.408C8.4403 18.6572 9.62483 18.7917 11.0007 18.7917Z"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.1137 10.5417H10.9992M14.7806 10.5417H14.666M7.44727 10.5417H7.33268M11.2283 10.5417C11.2283 10.6683 11.1258 10.7708 10.9992 10.7708C10.8727 10.7708 10.77 10.6683 10.77 10.5417C10.77 10.4151 10.8727 10.3125 10.9992 10.3125C11.1258 10.3125 11.2283 10.4151 11.2283 10.5417ZM14.8952 10.5417C14.8952 10.6683 14.7926 10.7708 14.666 10.7708C14.5394 10.7708 14.4368 10.6683 14.4368 10.5417C14.4368 10.4151 14.5394 10.3125 14.666 10.3125C14.7926 10.3125 14.8952 10.4151 14.8952 10.5417ZM7.56185 10.5417C7.56185 10.6683 7.45925 10.7708 7.33268 10.7708C7.20612 10.7708 7.10352 10.6683 7.10352 10.5417C7.10352 10.4151 7.20612 10.3125 7.33268 10.3125C7.45925 10.3125 7.56185 10.4151 7.56185 10.5417Z"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export interface MobileCatalogPart extends Partial<Pick<Part, 'selected_offer' | 'stock_items' | 'seller' | 'seller_id' | 'city' | 'is_local' | 'cityStatus' | 'part_number'>> {
  id: number
  name: string
  price: number
  marking?: string
  brand?: { name?: string }
  pictures?: { image: string; absolute_url?: string | null }[]
  supplier?: Omit<Partial<Supplier>, 'city' | 'rating'> & {
    city?: { id?: number; name: string }
    rating?: number | string | null
    onSiteText?: string
  }
  offers?: { reviewsCount?: number; reviews_count?: number }
}

interface Props {
  part: MobileCatalogPart
  onClick?: () => void
  href?: string
  layout?: 'wide' | 'split'
  offers?: {
    price: number
    countText: string
    label: string
    rating: string
    reviewsCount?: number
  }
  oldPrice?: number
  specs?: string
  discountVariant?: 'red' | 'green'
}

const CardImage = ({ src, alt, priority, index = 0 }: { src: string | null; alt: string; priority: boolean; index?: number }) => {
  const [hasError, setHasError] = React.useState(false)

  if (!src || hasError) {
    return (
      <div className={styles.noPhotoPlaceholder}>
        <NoPhotoCamera width={52} height={52} color="#D9DEDA" />
      </div>
    )
  }

  return (
    <FallbackImage
      src={src}
      alt={alt}
      fill
      className={styles.image}
      priority={priority}
      loading={index <= 1 ? 'eager' : 'lazy'}
      decoding="async"
      sizes="293px"
      onError={() => setHasError(true)}
    />
  )
}

const MobileCatalogCard = ({ part, onClick, href, oldPrice, specs }: Props) => {
  const router = useRouter()
  const setActiveChatId = useAppStore((state) => state.setActiveChatId)
  const closeChat = useAppStore((state) => state.closeChat)
  const { data: chatRooms } = useGetChatRooms()
  const { selectedCity } = useLocation()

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

  const isLocal = React.useMemo(() => {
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

  const deliveryStatusText = isLocal ? '· от 30 минут' : '· от 1 дня'

  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null)
  const isDraggingRef = React.useRef(false)

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    isDraggingRef.current = false
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return
    const touch = e.touches[0]
    const dx = Math.abs(touch.clientX - touchStartRef.current.x)
    const dy = Math.abs(touch.clientY - touchStartRef.current.y)
    if (dx > 8 || dy > 8) {
      isDraggingRef.current = true
    }
  }

  const handleCardClick = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      return
    }
    onClick?.()
  }

  const rawImages = part.pictures?.map((p) => p.absolute_url || p.image).filter(Boolean) || []
  const photos: (string | null)[] = rawImages.length > 0 ? rawImages : [null]

  const brand = (part).brand?.name || part.brand?.name || part.supplier?.name?.split(' ')[0] || 'LUZAR'
  const marking = part.marking || part.part_number || 'LAC 0701'

  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    const phone = (part.supplier)?.phone || '+7 (966) 990-90-60'
    const tel = phone.replace(/[^\d+]/g, '') || '+79669909060'
    window.location.href = `tel:${tel}`
  }

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    closeChat()
    useAppStore.setState({ activePartId: part.id })
    const existingRoom = chatRooms?.find(
      (r) => r.product_id === part.id || r.product?.id === part.id
    )
    if (existingRoom?.id) {
      setActiveChatId(existingRoom.id)
      router.push(`/chat/${existingRoom.id}`)
      return
    }
    router.push(`/chat/new?part_id=${part.id}`)
  }

  const userPresence = useChatWsStore((state) => state.userPresence)
  const { data: sellers } = useGetSellers()
  const sellerId = part.supplier?.id || part?.seller_id || part?.seller?.id || 1
  const sellerFromApi = React.useMemo(() => {
    return sellers?.find((s) => Number(s.id) === Number(sellerId))
  }, [sellers, sellerId])

  const isSellerOnline = React.useMemo(() => {
    if (sellerFromApi && typeof sellerFromApi.is_online === 'boolean') {
      return sellerFromApi.is_online
    }
    if (sellers && sellers.length > 0) {
      const matched = sellers.find((s) => Number(s.id) === Number(sellerId)) || sellers[0]
      if (matched && typeof matched.is_online === 'boolean') {
        return matched.is_online
      }
    }
    const numId = Number(sellerId)
    if (numId && userPresence[numId] !== undefined) {
      return userPresence[numId]
    }
    if (typeof (part.supplier)?.is_online === 'boolean') {
      return (part.supplier).is_online
    }
    if (typeof part?.seller?.is_online === 'boolean') {
      return part.seller.is_online
    }
    return true
  }, [sellerId, userPresence, sellerFromApi, sellers, part.supplier, part?.seller])

  const sellerName = part.supplier?.name || sellerFromApi?.name || 'Двиг.ру'
  const rawRating = sellerFromApi?.rating ?? part.supplier?.rating
  const supplierRating = rawRating != null ? String(rawRating) : (part.supplier?.rating != null ? String(part.supplier.rating) : '5.0')
  const supplierReviewsCount =
    sellerFromApi?.reviews_count ??
    part.supplier?.reviews_count ??
    part.supplier?.reviewsCount ??
    part.supplier?.review_count ??
    part?.offers?.reviewsCount ??
    part?.offers?.reviews_count ??
    74

  const handleSellerClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push(`/shop/${sellerId}`)
  }

  const handleReviewsClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push(`/shop/${sellerId}?tab=reviews`)
  }

  return (
    <div
      className={styles.card}
      onClick={handleCardClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      <div className={styles.cardGallerySection}>
        <div className={styles.scrollContainer}>
          {photos.map((src, index) => (
            <div
              key={index}
              className={`${styles.slide} ${styles.photoSlide} ${
                index === 0 ? styles.firstSlide : styles.middleSlide
              }`}
            >
              <div className={styles.imageContainer}>
                <CardImage
                  src={src}
                  alt={`${part.name} - ${index + 1}`}
                  priority={index === 0}
                  index={index}
                />
              </div>
            </div>
          ))}

          <div
            className={`${styles.slide} ${styles.callSlide}`}
            onClick={handleCallClick}
          >
            <div className={styles.callContent}>
              <div className={styles.callIconBtn}>
                <CallIcon />
              </div>
              <div className={styles.callTextGroup}>
                <span className={styles.callTitle}>Позвонить</span>
                <span className={styles.callHours}>с 09:00 до 21:00</span>
              </div>
            </div>
          </div>

          <div
            className={`${styles.slide} ${styles.chatSlide}`}
            onClick={handleChatClick}
          >
            <div className={styles.chatContent}>
              <div className={styles.chatIconBtn}>
                <ChatIcon />
              </div>
              <div className={styles.chatTextGroup}>
                <span className={styles.chatTitle}>Написать</span>
                <span className={styles.chatStatus}>{isSellerOnline ? 'В сети' : 'Не в сети'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.info}>
        <div className={styles.priceRow}>
          <span className={`${styles.price} ${oldPrice ? styles.priceDiscountRed : ''}`}>
            {part.price != null && Number(part.price) > 0 ? `${Number(part.price).toLocaleString('ru-RU')} ₽` : 'Нет в наличии'}
          </span>
          {oldPrice != null && Number(oldPrice) > 0 && (
            <span className={styles.oldPrice}>
              {Number(oldPrice).toLocaleString('ru-RU')} ₽
            </span>
          )}
        </div>

        <div className={styles.brandMarkingRow}>
          <span className={styles.brandName}>{brand}</span>
          {marking && (
            <>
              <span className={styles.brandChevron}>
                <BrandChevron />
              </span>
              <span className={styles.markingCode}>{marking}</span>
            </>
          )}
        </div>

        <div className={styles.description}>
          {href ? <Link href={href} prefetch={false} onClick={(event) => event.stopPropagation()}>{specs || part.name}</Link> : (specs || part.name)}
        </div>

        <div className={styles.sellerRatingRow}>
          <span className={styles.sellerName} onClick={handleSellerClick}>
            {sellerName}
          </span>
          <div className={styles.ratingGroup} onClick={handleReviewsClick}>
            <span className={styles.starIcon}>
              <RatingStar />
            </span>
            <span className={styles.ratingValue}>
              {supplierRating ? supplierRating : 'нет оценок'}
            </span>
            {supplierReviewsCount !== undefined && supplierReviewsCount !== null && (
              <span className={styles.reviewsCount}>({supplierReviewsCount})</span>
            )}
          </div>
        </div>

        <div className={styles.deliveryRow}>
          <span
            className={`${styles.locationDot} ${
              isLocal ? styles.locationDotLocal : styles.locationDotDelivery
            }`}
          />
          <span className={styles.deliveryText}>
            {originCityName}
            {receivingCityName && receivingCityName !== originCityName ? ` → ${receivingCityName}` : ''}{' '}
            <span className={styles.deliveryDays}>
              {deliveryStatusText}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}

export default MobileCatalogCard
