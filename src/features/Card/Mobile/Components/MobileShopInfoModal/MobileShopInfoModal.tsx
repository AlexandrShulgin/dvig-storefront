'use client'

import React from 'react'
import Image from 'next/image'
import styles from './MobileShopInfoModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface MobileShopInfoModalProps {
  isOpen: boolean
  onClose: () => void
  shopName?: string
  rating?: string | number
  completedOrders?: string | number
  yearsWithDvig?: string
  subscribers?: string | number
  legalInfo?: string
  onComplain?: () => void
}

const MobileShopInfoModal: React.FC<MobileShopInfoModalProps> = ({
  isOpen,
  onClose,
  shopName = 'Двиг.ру',
  rating = '4.9',
  completedOrders = '772',
  yearsWithDvig = '3 года',
  subscribers = '202',
  legalInfo = 'ООО «Двиг.ру», ИНН 2508152896, ОГРН 1252500023346\nЮридический адрес: 692910, Приморский край, г. Находка, тер. снт Зеленый Сад, Строительная ул., д. 46',
  onComplain,
}) => {
  const handleComplainClick = () => {
    if (onComplain) {
      onComplain()
    } else {
      alert('Жалоба отправлена')
      onClose()
    }
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      contentClassName={styles.content}
      ariaLabel={shopName}
      footer={
        <div className={styles.actionsRow}>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.complainBtn}`}
            onClick={handleComplainClick}
          >
            Пожаловаться
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.closeBtn}`}
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>
      }
    >
      <div className={styles.topSection}>
        <h2 className={styles.title}>{shopName}</h2>

        <div className={styles.detailsBlock}>
          <div className={styles.topShopBanner}>
            <h3 className={styles.bannerTitle}>Топ-магазин</h3>
            <p className={styles.bannerDesc}>
              Покупатели высоко оценивают качество товаров продавца и его работу
            </p>
            <Image
              src="/images/shop/top-shop-badge.png"
              alt="Топ-магазин"
              width={84}
              height={84}
              className={styles.bannerBadge}
              priority
            />
          </div>

          <div className={styles.metricsList}>
            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <span className={styles.metricIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 1.875L12.2656 7.03125L17.8125 7.5L13.5938 11.0938L14.9219 16.5625L10 13.5938L5.07812 16.5625L6.40625 11.0938L2.1875 7.5L7.73438 7.03125L10 1.875Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={styles.metricLabel}>Cредняя оценка магазина</span>
              </div>
              <span className={styles.metricValue}>{rating}</span>
            </div>

            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <span className={styles.metricIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 18.3333C9.31817 18.3333 8.66683 18.0581 7.36411 17.5079C4.12137 16.1381 2.5 15.4531 2.5 14.3011C2.5 13.9785 2.5 8.38706 2.5 5.83331M10 18.3333C10.6818 18.3333 11.3332 18.0581 12.6359 17.5079C15.8787 16.1381 17.5 15.4531 17.5 14.3011V5.83331M10 18.3333V9.46231" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M6.93827 8.07617L4.50393 6.89823C3.16797 6.25177 2.5 5.92855 2.5 5.41669C2.5 4.90483 3.16797 4.5816 4.50393 3.93515L6.93827 2.7572C8.44067 2.0302 9.19192 1.66669 10 1.66669C10.8081 1.66669 11.5593 2.03019 13.0617 2.7572L15.4961 3.93515C16.832 4.5816 17.5 4.90483 17.5 5.41669C17.5 5.92855 16.832 6.25177 15.4961 6.89823L13.0617 8.07617C11.5593 8.80319 10.8081 9.16669 10 9.16669C9.19192 9.16669 8.44067 8.80319 6.93827 8.07617Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5 10L6.66667 10.8333" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M14.1673 3.33331L5.83398 7.49998" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={styles.metricLabel}>Завершённые заказы</span>
              </div>
              <span className={styles.metricValue}>{completedOrders}</span>
            </div>

            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <span className={styles.metricIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.99935 18.3334C14.6017 18.3334 18.3327 14.6024 18.3327 10C18.3327 5.39765 14.6017 1.66669 9.99935 1.66669C5.39698 1.66669 1.66602 5.39765 1.66602 10C1.66602 14.6024 5.39698 18.3334 9.99935 18.3334Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10 4.99982V9.99985H13.3333" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={styles.metricLabel}>Вместе с Двигом</span>
              </div>
              <span className={styles.metricValue}>{yearsWithDvig}</span>
            </div>

            <div className={styles.metricRow}>
              <div className={styles.metricLeft}>
                <span className={styles.metricIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.08268 3.09004C6.82749 2.97854 6.54564 2.91669 6.24935 2.91669C5.09876 2.91669 4.16602 3.84943 4.16602 5.00002C4.16602 5.68152 4.49324 6.2866 4.99915 6.66669" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2.81185 13.75C2.17902 13.75 1.66602 13.2157 1.66602 12.5564C1.66602 11.2154 3.05472 9.87432 5.41602 9.61682" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12.916 3.08961C13.1712 2.97812 13.453 2.91626 13.7493 2.91626C14.8999 2.91626 15.8327 3.849 15.8327 4.99959C15.8327 5.68109 15.5054 6.28617 14.9995 6.66626" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M17.188 13.7496C17.8208 13.7496 18.3338 13.2151 18.3338 12.556C18.3338 11.215 16.9452 9.87398 14.584 9.61639" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10 9.58331C11.3807 9.58331 12.5 8.46402 12.5 7.08331C12.5 5.7026 11.3807 4.58331 10 4.58331C8.61929 4.58331 7.5 5.7026 7.5 7.08331C7.5 8.46402 8.61929 9.58331 10 9.58331Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.99998 12.0833C6.875 12.0833 5 13.8691 5 15.6547C5 16.4437 5.55964 17.0833 6.25 17.0833H13.75C14.4403 17.0833 15 16.4437 15 15.6547C15 13.8691 13.125 12.0833 9.99998 12.0833Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={styles.metricLabel}>Подписчиков</span>
              </div>
              <span className={styles.metricValue}>{subscribers}</span>
            </div>
          </div>

          <div className={styles.legalSection}>
            <h4 className={styles.legalTitle}>Юридическая информация</h4>
            <p className={styles.legalText}>{legalInfo}</p>
          </div>
        </div>
      </div>
    </BottomSheet>
  )
}

export default MobileShopInfoModal
