'use client'

import React, { useEffect } from 'react'
import styles from './ModalV2.module.css'
import CookieClose from '@/ui/IconsV2/Desktop/CookieClose'
import { BottomSheet } from '@/ui/BottomSheet'

interface ModalV2Props {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  maxWidth?: string
  width?: string
  paddingR?: string
  background?: string
  overlayPaddingTop?: string
  variant?: 'default' | 'bottom-sheet'
  footer?: React.ReactNode
}

const ModalV2 = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth,
  width,
  paddingR,
  background,
  overlayPaddingTop,
  variant = 'default',
  footer,
}: ModalV2Props) => {
  useEffect(() => {
    if (isOpen && variant !== 'bottom-sheet') {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
        document.documentElement.style.overflow = ''
      }
    }
  }, [isOpen, variant])

  if (variant === 'bottom-sheet') {
    return (
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        footer={footer}
        style={{
          ...(maxWidth ? { maxWidth } : {}),
          ...(width ? { width } : {}),
        }}
      >
        <div className={styles.modalContent} style={{ paddingRight: paddingR }}>
          {title && <h2 className={styles.modalTitle}>{title}</h2>}
          <div className={styles.modalBody}>
            {children}
          </div>
        </div>
      </BottomSheet>
    )
  }

  return (
    <div
      className={`${styles.modalOverlay} ${isOpen ? styles.open : ''}`}
      onClick={onClose}
      style={{
        ...(background ? { background: background } : {}),
        ...(overlayPaddingTop ? { paddingTop: overlayPaddingTop } : {})
      }}
    >
      <div
        className={styles.modalWrapper}
        style={maxWidth ? { maxWidth, width } : { width }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.closeButton} onClick={onClose}>
          <CookieClose />
        </button>

        <div className={styles.modalContent} style={{ paddingRight: paddingR }}>
          {title && <h2 className={styles.modalTitle}>{title}</h2>}
          <div className={styles.modalBody}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ModalV2
