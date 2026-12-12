'use client'

import React from 'react'
import ShopMobile from './Mobile/ShopMobile'

interface ShopPageProps {
  shopId: string | number
}

const ShopPage: React.FC<ShopPageProps> = ({ shopId }) => {
  return <ShopMobile shopId={shopId} />
}

export default ShopPage
