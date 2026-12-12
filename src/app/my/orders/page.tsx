import { Suspense } from 'react'
import OrdersContainer from '@/features/Orders/OrdersContainer'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Заказы | DVIG',
  description: 'Список ваших заказов',
}

export default function MyOrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersContainer />
    </Suspense>
  )
}
