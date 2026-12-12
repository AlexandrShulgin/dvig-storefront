'use client'
import React from 'react'
import Image from 'next/image'
import styles from './MobileOrderDeliveryGroup2.module.css'
import { SmallCheckmarkIcon, TruckDeliveryIcon } from '../Icons'
import placeholderImg from '@/ui/IconsV3/placeholder.png'

interface Props {
  onClick?: () => void
}

const MobileOrderDeliveryGroup2 = ({ onClick }: Props) => {
  return (
    <section className={styles.section} onClick={onClick}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <TruckDeliveryIcon />
        </div>
        <div className={styles.headerTextGroup}>
          <span className={styles.timeTitle}>31 фев — 2 мар</span>
          <span className={styles.methodSubtitle}>Доставка из Владивостока · Деловые Линии</span>
        </div>
      </div>

      <div className={styles.itemList}>
        <div className={styles.itemRow}>
          <div className={styles.imageContainer}>
            <Image 
              src={placeholderImg} 
              alt="MITSUBISHI" 
              className={styles.productImage}
              width={75}
              height={75}
            />
          </div>

          <div className={styles.infoCol}>
            <div className={styles.headerRow}>
              <span className={styles.brand}>MITSUBISHI</span>
            </div>
            <div className={styles.title}>
              Двигатель 8DC9 Mitsubishi Fuso 320 P.S
            </div>
            <div className={styles.price}>
              495 000 ₽
            </div>
          </div>
        </div>

        <div className={styles.itemDivider} />

        <div className={styles.itemRow}>
          <div className={styles.imageContainer}>
            <Image 
              src={placeholderImg} 
              alt="NISSAN" 
              className={styles.productImage}
              width={75}
              height={75}
            />
          </div>

          <div className={styles.infoCol}>
            <div className={styles.headerRow}>
              <span className={styles.brand}>NISSAN</span>
            </div>
            <div className={styles.title}>
              Крыша Nissan Leaf ZE1
            </div>
            <div className={styles.price}>
              15 000 ₽
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MobileOrderDeliveryGroup2
