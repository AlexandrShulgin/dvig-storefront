'use client'

import { getSafeString } from '../../displayText'
import React, { useState } from 'react'
import styles from './DesktopCardSeller.module.css'
import { Part } from '@/app/api/used_parts/parts'
import {
  DesktopCardVerifiedBadgeIcon,
  DesktopCardStarIcon,
  DesktopCardPhoneIcon,
  DesktopCardInfoIcon,
  DesktopCardDvigWordmarkIcon
} from '../DesktopCardIcons'

interface DesktopCardSellerProps {
  part: Part
  onOpenShopInfo: () => void
}


const DesktopCardSeller: React.FC<DesktopCardSellerProps> = ({
  part,
  onOpenShopInfo
}) => {
  const [copiedPhone, setCopiedPhone] = useState(false)

  const seller = part.seller
  const sellerName = getSafeString(seller?.name, getSafeString(seller?.shop_name, 'Двиг.ру'))
  const sellerAvatar = typeof seller?.avatar === 'string' ? seller.avatar : (typeof seller?.logo === 'string' ? seller.logo : '')
  const sellerPhone = typeof seller?.phone === 'string' ? seller.phone : '+7 (800) 555-35-35'
  const isDvigShop = !sellerAvatar || sellerName === 'Двиг.ру' || sellerName.toLowerCase().includes('двиг')

  const handlePhoneClick = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(sellerPhone)
      setCopiedPhone(true)
      setTimeout(() => setCopiedPhone(false), 2000)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.topRow}>
        <div className={styles.sellerGroup}>
          <div className={styles.avatarWrapper}>
            <div className={styles.avatar}>
              {!isDvigShop && sellerAvatar ? (
                <img src={sellerAvatar} alt={sellerName} className={styles.avatarImg} />
              ) : (
                <DesktopCardDvigWordmarkIcon />
              )}
            </div>
            <div className={styles.onlineBadge} />
          </div>

          <div className={styles.infoCol}>
            <p className={styles.sellerName}>{sellerName}</p>
            <p className={styles.sellerType}>магазин</p>
          </div>
        </div>

        <div className={styles.actionsGroup}>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={handlePhoneClick}
            title={copiedPhone ? 'Номер скопирован!' : `Позвонить: ${sellerPhone}`}
            aria-label="Телефон продавца"
          >
            <DesktopCardPhoneIcon size={18} color="#161C19" />
          </button>

          <button
            type="button"
            className={styles.actionBtn}
            onClick={onOpenShopInfo}
            title="Информация о магазине"
            aria-label="Информация о магазине"
          >
            <DesktopCardInfoIcon size={18} color="#161C19" />
          </button>
        </div>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statItem}>
          <div className={styles.statHeader}>
            <DesktopCardVerifiedBadgeIcon size={14} />
            <p className={styles.statValue}>Топ магазин</p>
          </div>
          <p className={styles.statLabel}>Отличный сервис</p>
        </div>

        <div className={styles.statItem}>
          <div className={styles.statHeader}>
            <DesktopCardStarIcon size={14} color="#161C19" />
            <p className={styles.statValue}>4.9</p>
          </div>
          <p className={styles.statLabel}>2К оценок</p>
        </div>

        <div className={styles.statItem}>
          <p className={styles.statValue}>772</p>
          <p className={styles.statLabel}>заказа</p>
        </div>

        <div className={styles.statItem}>
          <p className={styles.statValue}>3 года</p>
          <p className={styles.statLabel}>на сайте</p>
        </div>

        <div className={styles.statItem}>
          <p className={styles.statValue}>202</p>
          <p className={styles.statLabel}>подписчика</p>
        </div>
      </div>
    </div>
  )
}

export default DesktopCardSeller
