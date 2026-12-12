'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import styles from './MobileOrderSuccess.module.css'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'

const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const RECOMMENDED_ITEMS = [
  {
    id: 301,
    price: 19993,
    brand: 'LUZAR',
    article: 'LAC 0701',
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ ...',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/cart/compressor.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 302,
    price: 243,
    brand: 'ARNEZI',
    article: 'A0103017',
    name: 'Щетка для зачистки клемм аккумулятора',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/cart/brush.png',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 303,
    price: 495000,
    brand: 'MITSUBISHI',
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/images/cart/engine.png',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 304,
    price: 559,
    brand: 'MANN-FILTER',
    article: 'H1017N',
    name: 'Фильтр масляный',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/cart/filter.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 305,
    price: 10000,
    oldPrice: 11000,
    brand: 'LEXUS',
    name: 'Редуктор задний Lexus RX450H GYL25 2GR',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/images/checkout/lexus.png',
    dots: 2,
    activeDot: 0,
  },
  {
    id: 306,
    price: 1747,
    brand: 'OSRAM',
    article: '5201DWP-1BL',
    name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 10X1 1шт',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/checkout/osram.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 307,
    price: 1500,
    brand: 'NISSAN',
    name: 'Бампер передний Nissan Skyline V36',
    city: 'Из Уссурийска',
    cityStatus: 'delivery' as const,
    image: '/images/cart/bumper.png',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 308,
    price: 15000,
    brand: 'NISSAN',
    name: 'Крыша Nissan Leaf ZE1',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/images/cart/roof.png',
    dots: 4,
    activeDot: 0,
  },
]

interface MobileOrderSuccessProps {
  onClose?: () => void
  orderNumber?: string | null
}

const MobileOrderSuccess: React.FC<MobileOrderSuccessProps> = ({ onClose, orderNumber }) => {
  return (
    <div className={styles.container}>
      <section className={styles.cardSuccess}>
        <div className={styles.headerBar}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Закрыть"
          >
            <CancelIcon />
          </button>
        </div>

        <div className={styles.successContent}>
          <div className={styles.successIconWrap}>
            <Image
              src="/images/order-success.png"
              alt="Заказ оформлен"
              width={58}
              height={58}
              priority
            />
          </div>

          <div className={styles.successTexts}>
            <h1 className={styles.successTitle}>Спасибо за заказ</h1>
            {orderNumber && (
              <div className={styles.orderNumberBlock}>
                <span className={styles.orderNumberLabel}>Заказ №</span>
                <span className={styles.orderNumber}>{orderNumber}</span>
              </div>
            )}
            <p className={styles.successDesc}>
              Следить за статусом можно{' '}
              <Link href="/my/orders" className={styles.descLink}>
                на странице заказа
              </Link>
              , а если появятся вопросы —{' '}
              <Link href={orderNumber ? `/chat?order_id=${orderNumber}` : '/chat'} className={styles.descLink}>
                написать продавцу в чат
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className={styles.cardRecommended}>
        <h2 className={styles.recommendedTitle}>Может быть интересно</h2>
        <div className={styles.recommendedGrid}>
          {RECOMMENDED_ITEMS.map((item) => (
            <MainCardM
              key={`rec-${item.id}`}
              placeholderData={item}
              type="part"
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default MobileOrderSuccess
