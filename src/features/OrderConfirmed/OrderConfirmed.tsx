'use client'
import React, { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useAppStore } from '@/store/appStore'
import MobileOrderSuccess from '@/features/Order/Mobile/Components/MobileOrderSuccess/MobileOrderSuccess'

const OrderConfirmedContent = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderNumber = searchParams?.get('number')

  useEffect(() => {
    useAppStore.setState({ headerType: 'none', footerType: 'none' })

    return () => {
      useAppStore.setState({ headerType: 'default', footerType: 'default' })
    }
  }, [])

  const handleClose = () => {
    router.push('/')
  }

  return (
    <MobileOrderSuccess onClose={handleClose} orderNumber={orderNumber} />
  )
}

const OrderConfirmed = () => {
  return (
    <Suspense>
      <OrderConfirmedContent />
    </Suspense>
  )
}

export default OrderConfirmed