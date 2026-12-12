'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import styles from './BarcodePullButton.module.css'
import { BarcodeCarouselIcon } from '@/ui/IconsV3/BarcodeIcons'

interface BarcodePullButtonProps {
  onOpenModal: () => void
  externalStretch?: number
}

const BASE_WIDTH = 52
const MAX_STRETCH = 110
const TRIGGER_THRESHOLD = 35

export const BarcodePullButton: React.FC<BarcodePullButtonProps> = ({
  onOpenModal,
  externalStretch = 0,
}) => {
  const widthMv = useMotionValue(BASE_WIDTH)
  const springWidth = useSpring(widthMv, {
    stiffness: 450,
    damping: 30,
    mass: 0.6,
  })

  useEffect(() => {
    if (externalStretch > 0) {
      widthMv.set(BASE_WIDTH + externalStretch)
    } else {
      widthMv.set(BASE_WIDTH)
    }
  }, [externalStretch, widthMv])

  const startXRef = useRef<number | null>(null)
  const startYRef = useRef<number | null>(null)
  const lastDeltaXRef = useRef<number>(0)
  const lastDeltaYRef = useRef<number>(0)
  const isCapturedRef = useRef<boolean>(false)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    startXRef.current = e.clientX
    startYRef.current = e.clientY
    lastDeltaXRef.current = 0
    lastDeltaYRef.current = 0
    isCapturedRef.current = false
  }, [])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (startXRef.current === null || startYRef.current === null) return

      const deltaX = e.clientX - startXRef.current
      const deltaY = e.clientY - startYRef.current
      lastDeltaXRef.current = deltaX
      lastDeltaYRef.current = deltaY

      if (deltaX > 6 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (!isCapturedRef.current) {
          try {
            ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
            isCapturedRef.current = true
          } catch {
          }
        }
        if (e.cancelable) {
          e.preventDefault()
        }
        const stretch = Math.min(deltaX * 0.7, MAX_STRETCH)
        widthMv.set(BASE_WIDTH + stretch)
      } else if (deltaX < -5) {
        widthMv.set(BASE_WIDTH)
      }
    },
    [widthMv]
  )

  const handlePointerEnd = useCallback(
    (e: React.PointerEvent) => {
      if (startXRef.current === null) return

      const deltaX = lastDeltaXRef.current
      const deltaY = lastDeltaYRef.current
      const wasCaptured = isCapturedRef.current

      if (wasCaptured) {
        try {
          ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId)
        } catch {
        }
      }

      widthMv.set(BASE_WIDTH)
      startXRef.current = null
      startYRef.current = null
      isCapturedRef.current = false

      if (deltaX > TRIGGER_THRESHOLD) {
        onOpenModal()
        return
      }

      if (Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) {
        onOpenModal()
      }
    },
    [widthMv, onOpenModal]
  )

  return (
    <div className={styles.buttonWrapper}>
      <motion.div
        className={styles.button}
        style={{ width: springWidth }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        role="button"
        tabIndex={0}
        aria-label="Открыть штрих-код получения заказа"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onOpenModal()
          }
        }}
      >
        <div className={styles.iconWrap}>
          <BarcodeCarouselIcon />
        </div>
      </motion.div>
    </div>
  )
}

export default BarcodePullButton
