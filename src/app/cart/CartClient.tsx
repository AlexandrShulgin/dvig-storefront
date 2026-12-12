'use client'

import React, { useEffect, useState } from 'react'
import MobileCart from '@/features/Cart/Mobile/MobileCart'
import SharedCartModal from '@/features/Cart/Mobile/Components/SharedCartModal/SharedCartModal'

const CartClient = () => {
  const [shareToken, setShareToken] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const param = urlParams.get('share') || urlParams.get('cart')
      if (param) {
        setShareToken(param)
      }
    }
  }, [])

  const handleCloseShareModal = () => {
    setShareToken(null)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      urlParams.delete('share')
      urlParams.delete('cart')
      const remainingQuery = urlParams.toString()
      const newUrl = window.location.pathname + (remainingQuery ? `?${remainingQuery}` : '')
      window.history.replaceState({}, '', newUrl)
    }
  }

  return (
    <>
      <MobileCart />
      {shareToken && (
        <SharedCartModal
          isOpen={Boolean(shareToken)}
          token={shareToken}
          onClose={handleCloseShareModal}
        />
      )}
    </>
  )
}

export default CartClient
