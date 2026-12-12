'use client'

import React, { useEffect } from 'react'
import styles from './DesktopReturnModal.module.css'
import { useModalAnimation } from '@/hooks/useModalAnimation'

interface DesktopReturnModalProps {
  isOpen: boolean
  onClose: () => void
}

const CancelIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.5 5.5L5.5 16.5M5.5 5.5L16.5 16.5"
      stroke="#161C19"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const DesktopReturnModal: React.FC<DesktopReturnModalProps> = ({
  isOpen,
  onClose
}) => {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen, onClose])

  const { isRendered, isClosing } = useModalAnimation(isOpen)

  if (!isRendered) return null

  return (
    <div className={`${styles.overlay} ${isClosing ? styles.closing : ''}`} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="return-modal-title">
      <div className={`${styles.modalWrapper} ${isClosing ? styles.closing : ''}`} onClick={(e) => e.stopPropagation()}>

        <button
          type="button"
          className={styles.topCloseBtn}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CancelIcon />
        </button>


        <div className={styles.modalCard}>
          <div className={styles.headerBlock}>
            <h2 id="return-modal-title" className={styles.title}>
              Возврат
            </h2>
            <div className={styles.textBlock}>
              <p className={styles.textParagraph}>
                После получения товара возврат возможен только через заявку — решение по ней принимает продавец.
              </p>
              <p className={styles.textParagraph}>
                При получении заказа от него можно отказаться по любой причине.
              </p>
            </div>
          </div>

          <div className={styles.actionsBlock}>
            <button
              type="button"
              className={styles.submitBtn}
              onClick={onClose}
            >
              Понятно
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopReturnModal
