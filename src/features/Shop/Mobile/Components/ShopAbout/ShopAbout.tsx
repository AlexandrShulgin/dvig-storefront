'use client'

import React from 'react'
import styles from './ShopAbout.module.css'
import { SellerDetail } from '@/app/api/seller'

interface ShopAboutProps {
  seller?: SellerDetail | null
  description?: string
  phone?: string
  legalInfo?: string
}

const DEFAULT_LEGAL =
  'ООО «Двиг.Ру», Юридический адрес: 692910, Приморский край, г Находка, тер. снт Зеленый Сад, Строительная ул, д. 46., ИНН: 2508152896, ОГРН: 1252500023346'

const ShopAbout: React.FC<ShopAboutProps> = ({
  seller,
  legalInfo,
}) => {
  const activeLegalInfo = React.useMemo(() => {
    if (legalInfo) return legalInfo
    if (!seller) return DEFAULT_LEGAL
    const parts: string[] = []
    if (seller.name) {
      parts.push(`${seller.type_display || seller.type || 'ООО'} «${seller.name}»`)
    }
    if (seller.legal_address) {
      parts.push(`Юридический адрес: ${seller.legal_address}`)
    }
    if (seller.inn) {
      parts.push(`ИНН: ${seller.inn}`)
    }
    if (seller.ogrn) {
      parts.push(`ОГРН: ${seller.ogrn}`)
    }
    return parts.length > 0 ? parts.join(', ') : DEFAULT_LEGAL
  }, [legalInfo, seller])

  return (
    <div className={styles.container}>
      <div className={styles.legalSection}>
        <h2 className={styles.legalTitle}>Юридическая информация</h2>
        <p className={styles.legalText}>{activeLegalInfo}</p>
      </div>
    </div>
  )
}

export default ShopAbout
