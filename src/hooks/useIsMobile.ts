'use client'
import { useDevice } from '@/providers/DeviceProvider'

export const useIsMobile = () => {
  const { isMobile } = useDevice()
  return isMobile
}
