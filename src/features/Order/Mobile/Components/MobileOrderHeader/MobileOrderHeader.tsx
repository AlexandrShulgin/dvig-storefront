'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import styles from './MobileOrderHeader.module.css'

const CloseXIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.01123 22.9901L16.0014 16M16.0014 16L22.9915 9.00981M16.0014 16L9.01123 9.00981M16.0014 16L22.9915 22.9901" stroke="#161C19" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileOrderHeader = () => {
  const router = useRouter()

  const handleClose = () => {
    router.back()
  }

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Оформление</h1>
      <button className={styles.closeButton} onClick={handleClose} aria-label="Закрыть">
        <CloseXIcon />
      </button>
    </header>
  )
}

export default MobileOrderHeader
