'use client'
import React, { Suspense, useEffect } from 'react'
import MobileOrder from '@/features/Order/Mobile/MobileOrder'
import { preloadYandexMaps } from '@/utils/preloadYmaps'

const OrderClient = () => {
  useEffect(() => {
    preloadYandexMaps()
  }, [])

  return (
    <Suspense fallback={null}>
      <MobileOrder />
    </Suspense>
  )
}

export default OrderClient
