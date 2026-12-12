'use client'

import React from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import styles from './MobileCartSellerGroup.module.css'
import guaranteeIcon from '@/ui/IconsV3/gatantee.svg'

const DvigLogoIcon = () => (
  <svg width="23" height="12" viewBox="0 0 23 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.8 11.9074L13.8077 11.9614L13.8473 11.9923L18.7369 12L18.8622 11.9691L22.7351 6.40924L22.7579 6.36346L22.7502 6.28624L22.6407 6.23991H19.7332L18.0999 6.24764L17.8746 6.25543L17.7735 6.29396L15.8995 8.88832L14.9448 10.2833L14.1892 11.3123L13.8 11.9074Z"
      fill="#161C19"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M6.77905 11.8996L6.78703 11.9614L6.85973 12L11.961 11.9846L13.1728 10.3013L13.5298 9.76338L15.5645 6.96572L15.8507 6.52668L15.9715 6.38577L15.979 6.2708L15.9464 6.24764L12.1366 6.23991L10.9973 6.24764L10.8848 6.29396L6.77905 11.8996Z"
      fill="#161C19"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0 11.9074L0.023613 11.9768L0.11111 12H5.06904L5.17328 11.9686L5.44928 11.621L6.38097 10.2778L6.7286 9.8297L7.54776 8.65151L9.17668 6.40916L9.19998 6.28624L9.12796 6.24764L6.25454 6.23991L4.24064 6.24764L4.13797 6.28624L3.79042 6.71099L1.73111 9.52664L1.35861 9.99965L0.941408 10.6153L0 11.9074Z"
      fill="#161C19"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.8 0.0677768L13.8081 0.158148L14.1532 0.647046L17.8738 5.48996L17.9308 5.51255L18.9664 5.52008H22.9431L22.984 5.49749L23 5.42218L22.976 5.36947L20.0996 1.51392L18.9746 0.0527143L18.8292 0.00753127L14.8846 0L13.8812 0.0150602L13.8 0.0677768Z"
      fill="#161C19"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.021 0.0678694L7.06715 0.180383L8.17077 1.67412L9.6153 3.5738L10.9751 5.42899L11.0524 5.49693L11.8222 5.52008H15.9238L15.9789 5.48238L15.9482 5.36233L15.8218 5.22349L15.186 4.30544L14.6569 3.61799L13.7099 2.27688L12.0476 0.0301639L11.9612 0H7.65062L7.09084 0.0076152L7.03645 0.0301639L7.021 0.0678694Z"
      fill="#161C19"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0 0.0828394L0.0232329 0.157543L0.846497 1.17609L3.10675 4.16537L4.14943 5.49749L4.21266 5.52001L9.12015 5.52008L9.19207 5.48996L9.19998 5.40712L9.17627 5.36194L9.04933 5.21817L8.623 4.60133L8.10751 3.95119L7.82511 3.54008L5.18483 0.0451853L5.08904 0.00753127L1.3755 0L0.0710544 0.0150602L0 0.0828394Z"
      fill="#161C19"
    />
  </svg>
)

const StarIcon = ({ color = '#F5A623' }: { color?: string }) => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6.5 1.21875L7.97266 4.57031L11.5781 4.875L8.83594 7.21094L9.69922 10.7656L6.5 8.83594L3.30078 10.7656L4.16406 7.21094L1.42188 4.875L5.02734 4.57031L6.5 1.21875Z"
      fill={color}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export interface MobileCartSellerGroupProps {
  sellerId?: number | string
  sellerName?: string
  avatar?: string
  verified?: boolean
  rating?: number
  reviewsCount?: number
  ratingText?: string
  subtitle?: string
  totalPrice?: string
  itemCountText?: string
  isCheckoutActive?: boolean
  onCheckout?: () => void
  checkoutBtnRef?: React.Ref<HTMLButtonElement>
  children: React.ReactNode
}

const MobileCartSellerGroup: React.FC<MobileCartSellerGroupProps> = ({
  sellerId,
  sellerName = 'Двиг.ру',
  avatar,
  verified = false,
  rating,
  reviewsCount,
  ratingText,
  subtitle = 'Заказ у магазина',
  totalPrice = '0 ₽',
  itemCountText = 'Товары не выбраны',
  isCheckoutActive = false,
  onCheckout,
  checkoutBtnRef,
  children,
}) => {
  const router = useRouter()
  const [imgError, setImgError] = React.useState(false)

  React.useEffect(() => {
    setImgError(false)
  }, [avatar])

  const handleOpenShop = () => {
    router.push(`/shop/${sellerId || 1}`)
  }

  return (
    <section className={styles.groupCard}>
      <div className={styles.header}>
        <div className={styles.avatarWrapper} onClick={handleOpenShop} style={{ cursor: 'pointer' }}>
          {avatar && !imgError ? (
            <Image
              src={avatar}
              alt={sellerName}
              width={38}
              height={38}
              className={styles.avatarImg}
              unoptimized
              onError={() => setImgError(true)}
            />
          ) : (
            <DvigLogoIcon />
          )}
          {verified && (
            <div className={styles.verifiedBadge}>
              <Image src={guaranteeIcon} alt="Verified" width={15} height={15} />
            </div>
          )}
        </div>

        <div className={styles.sellerInfo}>
          <div className={styles.sellerNameRow} onClick={handleOpenShop} style={{ cursor: 'pointer' }}>
            <span className={styles.sellerName}>{sellerName}</span>
            <div className={styles.ratingRow}>
              {rating !== undefined && (
                <>
                  <div className={styles.starIcon}>
                    <StarIcon />
                  </div>
                  <span className={styles.ratingValue}>{rating}</span>
                  {reviewsCount !== undefined && reviewsCount > 0 && (
                    <span className={styles.reviewsCount}>({reviewsCount})</span>
                  )}
                </>
              )}
              {ratingText && (
                <>
                  <div className={styles.starIcon}>
                    <StarIcon />
                  </div>
                  <span className={styles.ratingNoScore}>{ratingText}</span>
                </>
              )}
            </div>
          </div>
          <span className={styles.subtitle}>{subtitle}</span>
        </div>
      </div>

      <div className={styles.itemsList}>{children}</div>

      <div className={styles.orderBar}>
        <div className={styles.orderSummaryLeft}>
          <span className={styles.orderCountLabel}>{itemCountText}</span>
          <span className={styles.orderTotalPrice}>{totalPrice}</span>
        </div>

        <button
          ref={checkoutBtnRef}
          type="button"
          data-cart-checkout-btn="true"
          data-checkout-active={isCheckoutActive ? 'true' : 'false'}
          className={`${styles.checkoutBtn} ${!isCheckoutActive ? styles.checkoutBtnDisabled : ''}`}
          onClick={isCheckoutActive ? onCheckout : undefined}
          disabled={!isCheckoutActive}
        >
          К оформлению
        </button>
      </div>
    </section>
  )
}

export default MobileCartSellerGroup
