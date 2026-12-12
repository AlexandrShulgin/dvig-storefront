'use client'

import React, { useState, useRef, useEffect } from 'react'
import styles from './MobileCardShop.module.css'
import { Supplier } from '@/app/api/used_parts/parts'
import { useRouter } from 'next/navigation'
import MobileShopInfoModal from '../MobileShopInfoModal/MobileShopInfoModal'
import { useChatWsStore } from '@/store/chatWsStore'
import { useGetSellerById, type SellerDetail } from '@/app/api/seller'

interface MobileCardShopProps {
  supplier: Supplier | undefined
  onInfoClick?: () => void
  isAvailable?: boolean
}

const MobileCardShop = ({ supplier, onInfoClick, isAvailable = true }: MobileCardShopProps) => {
  const router = useRouter()
  const [showPhone, setShowPhone] = useState(false)
  const [isShopModalOpen, setIsShopModalOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const left = el.scrollLeft
    const maxScroll = el.scrollWidth - el.clientWidth
    setCanScrollLeft(left > 2)
    setCanScrollRight(left < maxScroll - 2)
  }

  useEffect(() => {
    checkScroll()
    const el = scrollRef.current
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true })
      window.addEventListener('resize', checkScroll)
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScroll)
      window.removeEventListener('resize', checkScroll)
    }
  }, [])

  const formatOrders = (count?: number | null) => {
    if (count === undefined || count === null) return { val: '772', label: 'заказа' }
    const abs = Math.abs(count)
    const mod10 = abs % 10
    const mod100 = abs % 100
    let label = 'заказов'
    if (mod100 < 11 || mod100 > 19) {
      if (mod10 === 1) label = 'заказ'
      else if (mod10 >= 2 && mod10 <= 4) label = 'заказа'
    }
    return { val: count.toLocaleString('ru-RU'), label }
  }

  const formatFollowers = (count?: number | null) => {
    if (count === undefined || count === null) return { val: '202', label: 'подписчика' }
    const abs = Math.abs(count)
    const mod10 = abs % 10
    const mod100 = abs % 100
    let label = 'подписчиков'
    if (mod100 < 11 || mod100 > 19) {
      if (mod10 === 1) label = 'подписчик'
      else if (mod10 >= 2 && mod10 <= 4) label = 'подписчика'
    }
    return { val: count.toLocaleString('ru-RU'), label }
  }

  const formatReviews = (count?: number | null) => {
    if (count === undefined || count === null) return '27К оценок'
    if (count >= 1000) {
      const k = (count / 1000).toFixed(count % 1000 === 0 ? 0 : 1)
      return `${k}К оценок`
    }
    const abs = Math.abs(count)
    const mod10 = abs % 10
    const mod100 = abs % 100
    let label = 'оценок'
    if (mod100 < 11 || mod100 > 19) {
      if (mod10 === 1) label = 'оценка'
      else if (mod10 >= 2 && mod10 <= 4) label = 'оценки'
    }
    return `${count} ${label}`
  }

  const name = supplier?.name || 'Двиг.ру'
  const displayRating = supplier?.rating != null ? String(supplier.rating) : (supplier ? '—' : '4.9')
  const reviewsCount = formatReviews(supplier?.reviews_count)
  const ordersInfo = formatOrders(supplier?.orders_count)
  const onSiteDisplay = supplier?.on_site_display || '3 года'
  const followersInfo = formatFollowers(supplier?.followers_count)
  const shopId = supplier?.id ? String(supplier.id) : '1'

  const getLegalInfo = (s?: Supplier, sd?: SellerDetail) => {
    const target = s || sd
    if (!target) return undefined
    const parts: string[] = []
    const entityName = target.name || name
    const entityType = target.type_display || sd?.type_display || 'Юридическое лицо'
    const inn = target.inn || sd?.inn
    const ogrn = target.ogrn || sd?.ogrn
    const kpp = target.kpp || sd?.kpp
    const legal_address = target.legal_address || sd?.legal_address
    if (inn || ogrn) {
      const taxDetails = [
        inn ? `ИНН ${inn}` : '',
        ogrn ? `ОГРН ${ogrn}` : '',
        kpp ? `КПП ${kpp}` : ''
      ].filter(Boolean).join(', ')
      parts.push(`${entityType} «${entityName}», ${taxDetails}`)
    }
    if (legal_address) {
      parts.push(`Юридический адрес: ${legal_address}`)
    }
    return parts.length > 0 ? parts.join('\n') : undefined
  }

  const handleOpenShop = () => {
    router.push(`/shop/${shopId}`)
  }

  const sellerId = supplier?.id || (supplier)?.seller_id || 1
  const { data: sellerDetail } = useGetSellerById(sellerId, true)
  const isWsOnline = useChatWsStore((state) => (sellerId ? state.isUserOnline(sellerId) : false))
  const isOnline = sellerDetail !== undefined
    ? Boolean(sellerDetail.is_online)
    : Boolean(supplier?.is_online ?? isWsOnline)

  return (
    <div className={styles.container}>
      <div className={styles.shopHeader}>
        <div className={styles.leftGroup} onClick={handleOpenShop} style={{ cursor: 'pointer' }}>
          <div className={styles.logoWrapper}>
            {supplier?.logo ? (
              <img
                src={supplier.logo}
                alt={name}
                className={styles.logoImg}
              />
            ) : (
              <span className={styles.logoFallback}>{name.charAt(0)}</span>
            )}
            {isOnline && <div className={styles.onlineBadge} />}
          </div>
          <div className={styles.shopTitleCol}>
            <div className={styles.shopName}>{name}</div>
            <div className={styles.shopSub}>магазин</div>
          </div>
        </div>

        <div className={styles.rightActions}>
          {isAvailable && (
            <a
              href={`tel:${supplier?.phone || sellerDetail?.phone || '+70006562654'}`}
              className={styles.circleBtn}
              title="Позвонить в магазин"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6.86869 4.28411L6.5667 3.60463C6.36924 3.16035 6.27051 2.9382 6.12286 2.7682C5.93781 2.55514 5.6966 2.39839 5.42676 2.31583C5.21144 2.24994 4.96834 2.24994 4.48216 2.24994C3.77093 2.24994 3.41532 2.24994 3.1168 2.38666C2.76515 2.5477 2.44758 2.8974 2.32105 3.26289C2.21363 3.57316 2.2444 3.89201 2.30593 4.52971C2.96093 11.3176 6.68236 15.039 13.4702 15.694C14.1079 15.7555 14.4268 15.7863 14.737 15.6789C15.1026 15.5524 15.4522 15.2348 15.6133 14.8831C15.75 14.5846 15.75 14.229 15.75 13.5178C15.75 13.0316 15.75 12.7885 15.6841 12.5732C15.6015 12.3034 15.4448 12.0622 15.2317 11.8771C15.0618 11.7295 14.8396 11.6307 14.3953 11.4332L13.7158 11.1313C13.2347 10.9174 12.9941 10.8105 12.7497 10.7872C12.5157 10.765 12.2798 10.7978 12.0608 10.8831C11.832 10.9722 11.6298 11.1407 11.2252 11.4778C10.8226 11.8133 10.6213 11.9811 10.3753 12.0709C10.1572 12.1507 9.86892 12.1801 9.63927 12.1463C9.38014 12.1081 9.18177 12.0021 8.78494 11.7901C7.55044 11.1303 6.86965 10.4495 6.2099 9.21501C5.99785 8.81818 5.89183 8.61981 5.85365 8.36068C5.8198 8.13103 5.84931 7.84273 5.92897 7.62463C6.01884 7.37865 6.18661 7.17733 6.52214 6.77469C6.85921 6.3702 7.02775 6.16795 7.11686 5.93912C7.20214 5.72014 7.23496 5.48424 7.21271 5.2503C7.18945 5.00583 7.08253 4.76526 6.86869 4.28411Z" strokeWidth="1.4" strokeLinecap="round" stroke="#161C19" />
              </svg>
            </a>
          )}

          <button
            type="button"
            className={styles.circleBtn}
            title="О магазине"
            onClick={() => {
              if (onInfoClick) {
                onInfoClick()
              } else {
                setIsShopModalOpen(true)
              }
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16.5 8.99994C16.5 13.1421 13.1421 16.4999 9 16.4999C4.85786 16.4999 1.5 13.1421 1.5 8.99994C1.5 4.8578 4.85786 1.49994 9 1.49994C13.1421 1.49994 16.5 4.8578 16.5 8.99994Z" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" stroke="#161C19" />
              <path d="M9 11.9999V8.99994" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" stroke="#161C19" />
              <path d="M8.90625 6.18744H9M8.8125 6.18744C8.8125 6.08389 8.89643 5.99994 9 5.99994C9.10357 5.99994 9.1875 6.08389 9.1875 6.18744C9.1875 6.29099 9.10357 6.37494 9 6.37494C8.89643 6.37494 8.8125 6.29099 8.8125 6.18744Z" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" stroke="#161C19" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.metricsWrapper}>
        <div className={styles.metricsScrollContainer} ref={scrollRef}>
          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_760_610)">
                  <path d="M2.97828 11.0217C2.47516 10.5186 2.80875 9.46148 2.55281 8.84242C2.28703 8.20312 1.3125 7.68359 1.3125 7C1.3125 6.31641 2.28703 5.79688 2.55281 5.15758C2.80875 4.53906 2.47516 3.48141 2.97828 2.97828C3.48141 2.47516 4.53906 2.80875 5.15758 2.55281C5.79961 2.28703 6.31641 1.3125 7 1.3125C7.68359 1.3125 8.20312 2.28703 8.84242 2.55281C9.46148 2.80875 10.5186 2.47516 11.0217 2.97828C11.5248 3.48141 11.1913 4.53852 11.4472 5.15758C11.713 5.79961 12.6875 6.31641 12.6875 7C12.6875 7.68359 11.713 8.20312 11.4472 8.84242C11.1913 9.46148 11.5248 10.5186 11.0217 11.0217C10.5186 11.5248 9.46148 11.1913 8.84242 11.4472C8.20312 11.713 7.68359 12.6875 7 12.6875C6.31641 12.6875 5.79688 11.713 5.15758 11.4472C4.53906 11.1913 3.48141 11.5248 2.97828 11.0217Z" fill="#161C19" stroke="#161C19" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4.8125 7.4375L6.125 8.75L9.1875 5.6875" stroke="white" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <defs>
                  <clipPath id="clip0_760_610">
                    <rect width="14" height="14" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              <span className={styles.metricValBold}>Топ магазин</span>
            </div>
            <span className={styles.metricSub}>Отличный сервис</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_760_618)">
                  <path d="M12.8127 6.28085L10.3518 8.40436L11.1015 11.5801C11.1429 11.7525 11.1322 11.9332 11.0709 12.0996C11.0096 12.2659 10.9003 12.4104 10.757 12.5147C10.6136 12.6189 10.4425 12.6784 10.2654 12.6855C10.0882 12.6926 9.91296 12.6471 9.76168 12.5546L6.99997 10.8549L4.23661 12.5546C4.08536 12.6465 3.91029 12.6916 3.73345 12.6843C3.55661 12.6769 3.3859 12.6174 3.24283 12.5132C3.09975 12.409 2.9907 12.2648 2.92941 12.0987C2.86812 11.9327 2.85734 11.7522 2.8984 11.5801L3.6509 8.40436L1.18997 6.28085C1.05614 6.16519 0.959362 6.01267 0.911706 5.84233C0.86405 5.672 0.867632 5.4914 0.922005 5.32309C0.976378 5.15478 1.07913 5.00621 1.21743 4.89595C1.35574 4.78569 1.52346 4.71862 1.69965 4.70311L4.92622 4.4428L6.1709 1.43061C6.23828 1.26645 6.35294 1.12603 6.50032 1.0272C6.64771 0.928378 6.82115 0.87561 6.9986 0.87561C7.17605 0.87561 7.34949 0.928378 7.49687 1.0272C7.64426 1.12603 7.75892 1.26645 7.82629 1.43061L9.07043 4.4428L12.297 4.70311C12.4735 4.71804 12.6418 4.78474 12.7806 4.89485C12.9194 5.00496 13.0226 5.15358 13.0773 5.3221C13.132 5.49061 13.1358 5.67152 13.0881 5.84217C13.0405 6.01282 12.9435 6.1656 12.8094 6.28139L12.8127 6.28085Z" fill="#161C19" />
                </g>
                <defs>
                  <clipPath id="clip0_760_618">
                    <rect width="14" height="14" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              <span className={styles.metricValBold}>{displayRating}</span>
            </div>
            <span className={styles.metricSub}>{reviewsCount}</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{ordersInfo.val}</span>
            </div>
            <span className={styles.metricSub}>{ordersInfo.label}</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{onSiteDisplay}</span>
            </div>
            <span className={styles.metricSub}>на сайте</span>
          </div>

          <div className={styles.metricItem}>
            <div className={styles.metricLabelRow}>
              <span className={styles.metricValBold}>{followersInfo.val}</span>
            </div>
            <span className={styles.metricSub}>{followersInfo.label}</span>
          </div>
        </div>
        <div className={`${styles.metricsFadeRight} ${canScrollRight ? styles.visible : ''}`} />
      </div>

      <MobileShopInfoModal
        isOpen={isShopModalOpen}
        onClose={() => setIsShopModalOpen(false)}
        shopName={name}
        rating={displayRating}
        completedOrders={ordersInfo.val}
        yearsWithDvig={onSiteDisplay}
        subscribers={followersInfo.val}
        legalInfo={getLegalInfo(supplier, sellerDetail)}
      />
    </div>
  )
}

export default MobileCardShop
