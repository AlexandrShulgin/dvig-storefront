import React from 'react'
import OrdersContainer from '@/features/Orders/OrdersContainer'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Мои заказы | Двиг',
  robots: {
    index: false,
    follow: false,
  },
}

export default function OrdersPage() {
  return <OrdersContainer />
}
