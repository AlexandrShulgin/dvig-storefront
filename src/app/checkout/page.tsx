import React from 'react'
import { Metadata } from 'next'
import styles from './page.module.css'
import OrderClient from './OrderClient'

export const metadata: Metadata = {
  title: 'Оформление заказа — Двиг.ру',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function OrderPage() {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <OrderClient />
      </div>
    </div>
  )
}