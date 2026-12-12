'use client'

import React, { useEffect } from 'react'
import Image from 'next/image'
import styles from './DesktopShopInfoModal.module.css'
import { useModalAnimation } from '@/hooks/useModalAnimation'

interface DesktopShopInfoModalProps {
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

const StarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 1.875L12.2656 7.03125L17.8125 7.5L13.5938 11.0938L14.9219 16.5625L10 13.5938L5.07812 16.5625L6.40625 11.0938L2.1875 7.5L7.73438 7.03125L10 1.875Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const PackageIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 18.3333C9.31829 18.3333 8.66708 18.0583 7.36484 17.5082L7.36411 17.5079C4.12137 16.1381 2.5 15.4532 2.5 14.3011V5.83333M10 18.3333C10.6817 18.3333 11.3329 18.0583 12.6351 17.5083L12.6359 17.5079C15.8787 16.1381 17.5 15.4532 17.5 14.3011V5.83333M10 18.3333V9.46233"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.93827 8.07615L4.50393 6.89821C3.16797 6.25175 2.5 5.92852 2.5 5.41667C2.5 4.90481 3.16797 4.58158 4.50393 3.93512L6.93827 2.75718C8.44067 2.03017 9.19192 1.66667 10 1.66667C10.8081 1.66667 11.5593 2.03017 13.0617 2.75718L15.4961 3.93512C16.832 4.58158 17.5 4.90481 17.5 5.41667C17.5 5.92852 16.832 6.25175 15.4961 6.89821L13.0617 8.07615C11.5593 8.80317 10.8081 9.16667 10 9.16667C9.19192 9.16667 8.44067 8.80317 6.93827 8.07615Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 10L6.66667 10.8333"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.1667 3.33333L5.83333 7.5"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3333 10C18.3333 14.6024 14.6024 18.3333 10 18.3333C5.39763 18.3333 1.66667 14.6024 1.66667 10C1.66667 5.39763 5.39763 1.66667 10 1.66667C14.6024 1.66667 18.3333 5.39763 18.3333 10Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 4.9998V9.99983H13.3333"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.08343 3.09002C6.82824 2.97852 6.54639 2.91667 6.2501 2.91667C5.09951 2.91667 4.16677 3.84941 4.16677 5C4.16677 5.6815 4.49399 6.28657 4.9999 6.66667"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.8126 13.75C2.17977 13.75 1.66677 13.2157 1.66677 12.5564C1.66677 11.2154 3.05547 9.87433 5.41677 9.61683"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.9166 3.08961C13.1717 2.97812 13.4536 2.91626 13.7499 2.91626C14.9005 2.91626 15.8333 3.849 15.8333 4.99959C15.8333 5.68109 15.506 6.28617 15.0001 6.66626"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.1874 13.7496C17.8203 13.7496 18.3333 13.2152 18.3333 12.556C18.3333 11.215 16.9446 9.874 14.5834 9.61642"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.5001 7.08333C12.5001 8.46405 11.3808 9.58333 10.0001 9.58333C8.61937 9.58333 7.50008 8.46405 7.50008 7.08333C7.50008 5.70262 8.61937 4.58333 10.0001 4.58333C11.3808 4.58333 12.5001 5.70262 12.5001 7.08333Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.0001 12.0833C6.8751 12.0833 5.0001 13.8691 5.0001 15.6547C5.0001 16.4437 5.55974 17.0833 6.2501 17.0833H13.7501C14.4404 17.0833 15.0001 16.4437 15.0001 15.6547C15.0001 13.8691 13.1251 12.0833 10.0001 12.0833Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CancelIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.5 5.5L5.50074 16.4993M16.4993 16.5L5.5 5.50078"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const DesktopShopInfoModal: React.FC<DesktopShopInfoModalProps> = ({
  isOpen,
  onClose,
  shopName = 'Двиг.ру',
  rating = '4.9',
  completedOrders = '772',
  yearsWithDvig = '3 года',
  subscribers = '202',
  legalInfo = 'ООО «Двиг.ру», ИНН 2508152896, ОГРН 1252500023346\nЮридический адрес: 692910, Приморский край, г. Находка, тер. снт Зеленый Сад, Строительная ул., д. 46',
  onComplain
}) => {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen, onClose])

  const { isRendered, isClosing } = useModalAnimation(isOpen)

  if (!isRendered) return null

  const handleComplainClick = () => {
    if (onComplain) {
      onComplain()
    } else {
      alert('Жалоба отправлена')
      onClose()
    }
  }

  return (
    <div className={`${styles.overlay} ${isClosing ? styles.closing : ''}`} onClick={onClose}>
      <div className={`${styles.modalWrapper} ${isClosing ? styles.closing : ''}`} onClick={(e) => e.stopPropagation()}>

        <button
          type="button"
          className={styles.topCloseBtn}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CancelIcon />
        </button>


        <div className={styles.modalCard}>
          <div className={styles.titleSection}>
            <h2 className={styles.title}>{shopName}</h2>
          </div>

          <div className={styles.contentSection}>

            <div className={styles.banner}>
              <h3 className={styles.bannerTitle}>Топ-магазин</h3>
              <p className={styles.bannerDesc}>
                {'Покупатели высоко оценивают качество\nтоваров продавца и его работу'}
              </p>
              <div className={styles.bannerBadgeWrapper}>
                <Image
                  src="/images/top_shop_badge.png"
                  alt="Топ-магазин"
                  width={84}
                  height={84}
                  className={styles.bannerBadge}
                  priority
                />
              </div>
            </div>


            <div className={styles.metricsList}>
              <div className={styles.metricRow}>
                <div className={styles.metricLeft}>
                  <StarIcon />
                  <span className={styles.metricLabel}>Cредняя оценка магазина</span>
                </div>
                <span className={styles.metricValue}>{rating}</span>
              </div>

              <div className={styles.metricRow}>
                <div className={styles.metricLeft}>
                  <PackageIcon />
                  <span className={styles.metricLabel}>Завершённые заказы</span>
                </div>
                <span className={styles.metricValue}>{completedOrders}</span>
              </div>

              <div className={styles.metricRow}>
                <div className={styles.metricLeft}>
                  <ClockIcon />
                  <span className={styles.metricLabel}>Вместе с Двигом</span>
                </div>
                <span className={styles.metricValue}>{yearsWithDvig}</span>
              </div>

              <div className={styles.metricRow}>
                <div className={styles.metricLeft}>
                  <UsersIcon />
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


          <div className={styles.footerActions}>
            <button
              type="button"
              className={styles.complainBtn}
              onClick={handleComplainClick}
            >
              Пожаловаться
            </button>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopShopInfoModal
