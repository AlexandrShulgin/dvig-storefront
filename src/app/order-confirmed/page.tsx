import React from 'react'
import { Metadata } from 'next'
import styles from './page.module.css'
import OrderConfirmed from '@/features/OrderConfirmed/OrderConfirmed'

export const metadata: Metadata = {
  title: 'Заказ оформлен — Двиг.ру',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function OrderConfirmedPage() {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <OrderConfirmed />
      </div>
    </div>
  )
}
