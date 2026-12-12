import { Metadata } from 'next'
import CartClient from './CartClient'

export const metadata: Metadata = {
  title: 'Корзина — Двиг.ру',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function CartPage() {
  return (
    <CartClient />
  )
}
