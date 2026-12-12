'use client'

import React, { useEffect } from 'react'
import { preloadYandexMaps } from '@/utils/preloadYmaps'
import { useIsMobile } from '@/hooks/useIsMobile'
import DesktopCard from './Desktop/Card'
import MobileCard from './Mobile/MobileCard'

interface CardWrapperProps {
  partId: number
}

const CardWrapper = ({ partId }: CardWrapperProps) => {
  const isMobile = useIsMobile()
  useEffect(() => {
    preloadYandexMaps()
  }, [])

  if (isMobile === null) return null
  return isMobile ? <MobileCard partId={partId} /> : <DesktopCard partId={partId} />
}

export default CardWrapper
