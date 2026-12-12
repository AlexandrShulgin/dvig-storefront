import { Suspense } from 'react'
import ReturnsContainer from '@/features/Returns/ReturnsContainer'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Возвраты | DVIG',
  description: 'Список ваших возвратов',
}

export default function MyReturnsPage() {
  return (
    <Suspense fallback={null}>
      <ReturnsContainer />
    </Suspense>
  )
}
