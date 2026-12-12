'use client'
import React from 'react'
import Image from 'next/image'
import styles from './MobileOrderStoreBlock.module.css'
import { SmallCheckmarkIcon, StoreDeliveryIcon } from '../Icons'
import placeholderImg from '@/ui/IconsV3/placeholder.png'

interface Props {
  onClick?: () => void
  sellerName?: string
  items?: Array<{
    id?: number
    product_name?: string
    product?: {
      images?: string[]
    }
    images?: string[]
    price?: number
    quantity?: number
    is_available?: boolean
    available_qty?: number
  }>
}

const MobileOrderStoreBlock = ({
  onClick,
  sellerName = 'Продавец',
  items = []
}: Props) => {
  const formatPrice = (val: number) => new Intl.NumberFormat('ru-RU').format(val)
  const availableItems = items.filter(i => i.is_available !== false)
  const displayItems = availableItems.length > 0 ? availableItems : items

  return (
    <section className={styles.section} onClick={onClick}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <StoreDeliveryIcon />
        </div>
        <div className={styles.headerTextGroup}>
          <span className={styles.dateTitle}>30 мин — 60 мин</span>
          <span className={styles.methodSubtitle}>Забрать из ПВЗ</span>
        </div>
      </div>

      {displayItems.map((item, idx) => {
        const itemImg = item.product?.images?.[0] || item.images?.[0]

        return (
          <div key={item.id || idx} className={styles.itemRow} style={{ marginBottom: idx < displayItems.length - 1 ? 12 : 0 }}>
            <div className={styles.imageContainer}>
              <Image 
                src={itemImg || placeholderImg} 
                alt={item.product_name || 'Автозапчасть'} 
                className={styles.productImage}
                width={100}
                height={75}
                unoptimized={Boolean(itemImg)}
              />
            </div>

            <div className={styles.infoCol}>
              <div className={styles.title}>
                {item.product_name} {(item.quantity && item.quantity > 1) ? `(${item.quantity} шт.)` : ''}
              </div>

              <div className={styles.price}>
                {formatPrice(item.price || 0)} ₽
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default MobileOrderStoreBlock
