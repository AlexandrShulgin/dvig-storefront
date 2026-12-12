'use client'
import React from 'react'
import Image from 'next/image'
import styles from './MobileOrderDeliveryGroup.module.css'
import { SmallCheckmarkIcon, StoreDeliveryIcon } from '../Icons'
import placeholderImg from '@/ui/IconsV3/placeholder.png'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'

interface Props {
  onClick?: () => void
}

const MobileOrderDeliveryGroup = ({ onClick }: Props) => {
  return (
    <section className={styles.section} onClick={onClick}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <StoreDeliveryIcon />
        </div>
        <div className={styles.headerTextGroup}>
          <span className={styles.timeTitle}>30 мин — 60 мин</span>
          <span className={styles.methodSubtitle}>Забрать из ПВЗ</span>
        </div>
      </div>

      <div className={styles.itemList}>
        <div className={styles.itemRow}>
          <div className={styles.imageContainer}>
            <Image 
              src={placeholderImg} 
              alt="ARNEZI" 
              className={styles.productImage}
              width={75}
              height={75}
            />
            <div className={styles.countBadge}>2 шт</div>
          </div>

          <div className={styles.infoCol}>
            <div className={styles.headerRow}>
              <span className={styles.brand}>ARNEZI</span>
              <span className={styles.separator}>
                <BrandChevron />
              </span>
              <span className={styles.sku}>A0103017</span>
            </div>
            <div className={styles.title}>
              Щетка для зачистки клемм аккумулятора
            </div>
            <div className={styles.price}>
              243 ₽
            </div>
          </div>
        </div>

        <div className={styles.itemDivider} />

        <div className={styles.itemRow}>
          <div className={styles.imageContainer}>
            <Image 
              src={placeholderImg} 
              alt="MANN-FILTER" 
              className={styles.productImage}
              width={75}
              height={75}
            />
          </div>

          <div className={styles.infoCol}>
            <div className={styles.headerRow}>
              <span className={styles.brand}>MANN-FILTER</span>
              <span className={styles.separator}>
                <BrandChevron />
              </span>
              <span className={styles.sku}>H1017N</span>
            </div>
            <div className={styles.title}>
              Фильтр масляный
            </div>
            <div className={styles.price}>
              559 ₽
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MobileOrderDeliveryGroup
