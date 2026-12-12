'use client'

import { useState, useEffect, useRef } from 'react'

export const useScrollVisibility = (thresholdDown = 60, thresholdUp = 15) => {
  const [isVisible, setIsVisible] = useState(true)
  const lastScrollY = useRef(0)
  const directionAccumulator = useRef(0)
  const ticking = useRef(false)

  useEffect(() => {
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const scrollY = Math.max(0, window.scrollY)
          const delta = scrollY - lastScrollY.current

          if (delta === 0) {
            ticking.current = false
            return
          }

          if (scrollY < 120) {
            setIsVisible(true)
            directionAccumulator.current = 0
            lastScrollY.current = scrollY
            ticking.current = false
            return
          }

          const isScrollingDown = delta > 0
          const wasScrollingDown = directionAccumulator.current >= 0

          if (isScrollingDown !== wasScrollingDown) {
            directionAccumulator.current = 0
          }

          directionAccumulator.current += delta

          if (isScrollingDown && directionAccumulator.current > thresholdDown) {
            setIsVisible(false)
          } else if (!isScrollingDown && Math.abs(directionAccumulator.current) > thresholdUp) {
            setIsVisible(true)
          }

          lastScrollY.current = scrollY
          ticking.current = false
        })
        ticking.current = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [thresholdDown, thresholdUp])

  return isVisible
}
