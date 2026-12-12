'use client'

import React, { useEffect } from 'react'
import styles from './MobileReturnPolicyModal.module.css'

const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M20 5H8"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20 12H4"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20 19H12"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

interface MobileReturnPolicyModalProps {
  isOpen: boolean
  onClose: () => void
}

export const MobileReturnPolicyModal: React.FC<MobileReturnPolicyModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className={styles.fullscreenOverlay} role="dialog" aria-modal="true">
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CancelIcon />
        </button>

        <h1 className={styles.topBarTitle}>Условия возврата</h1>

        <div className={styles.menuIconWrapper}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => {}}
            aria-label="Меню"
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      <main className={styles.contentContainer}>
        <h2 className={styles.contentTitle}>Отказ от товара</h2>
        <p className={styles.contentText}>Тут будут условия возврата</p>
      </main>
    </div>
  )
}

export default MobileReturnPolicyModal
