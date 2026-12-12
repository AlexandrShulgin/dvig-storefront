'use client'

import React, { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './BarcodeModal.module.css'
import { BarcodeCloseIcon } from '@/ui/IconsV3/BarcodeIcons'
import type { OrderDetailSchema } from '@/app/api/orders'
import OrderBarcode from '../OrderBarcode/OrderBarcode'

interface BarcodeModalProps {
  isOpen: boolean
  onClose: () => void
  orderId?: string | number | null
  order?: Partial<Pick<OrderDetailSchema, 'id' | 'pickup_code' | 'barcode_number' | 'number'>>
}

export const BarcodeModal: React.FC<BarcodeModalProps> = ({
  isOpen,
  onClose,
  orderId,
  order,
}) => {
  const [mounted, setMounted] = useState(false)
  const rotateWrapRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const rawId = orderId ?? order?.id

  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const updateDims = () => {
      if (rotateWrapRef.current) {
        const { clientWidth, clientHeight } = rotateWrapRef.current
        if (clientWidth > 0 && clientHeight > 0) {
          setDimensions({ width: clientWidth, height: clientHeight })
        }
      }
    }

    updateDims()
    const timer = setTimeout(updateDims, 50)
    const timer2 = setTimeout(updateDims, 200)
    window.addEventListener('resize', updateDims)

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', updateDims)
      clearTimeout(timer)
      clearTimeout(timer2)
    }
  }, [isOpen, onClose])

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.modalWrapper}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 400) {
                onClose()
              }
            }}
          >
            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Закрыть штрих-код"
            >
              <BarcodeCloseIcon />
            </button>

            <div className={styles.card}>
              <div ref={rotateWrapRef} className={styles.barcodeRotateWrap}>
                <div
                  className={styles.rotatedBarcode}
                  style={
                    dimensions.width > 0 && dimensions.height > 0
                      ? {
                          width: `${dimensions.height}px`,
                          height: `${dimensions.width}px`,
                        }
                      : undefined
                  }
                >
                  <OrderBarcode
                    orderId={rawId}
                    className={styles.barcodeImage}
                    alt={`Штрих-код заказа ${order?.number || rawId || ''}`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}

export default BarcodeModal
