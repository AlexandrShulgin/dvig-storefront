'use client'

import React, { useEffect, useState, useCallback } from 'react'
import styles from './Snackbar.module.css'
import { useSnackbarStore, Snackbar } from '@/store/snackbarStore'

const Cancel01Icon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.5 5.5L5.50081 17.4992M17.4992 17.5L5.5 5.50085"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

interface SnackbarItemProps {
  snackbar: Snackbar
}

const SnackbarItem: React.FC<SnackbarItemProps> = ({ snackbar }) => {
  const [isClosing, setIsClosing] = useState(false)
  const removeSnackbar = useSnackbarStore((state) => state.removeSnackbar)

  const handleClose = useCallback(() => {
    setIsClosing(true)
    setTimeout(() => {
      removeSnackbar(snackbar.id)
    }, 280)
  }, [snackbar.id, removeSnackbar])

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose()
    }, 3500)

    return () => clearTimeout(timer)
  }, [handleClose])

  const hasSubtitle = Boolean(snackbar.subtitle)

  return (
    <div
      className={`${styles.actionSnackbar} ${
        hasSubtitle ? styles.actionSnackbarMulti : styles.actionSnackbarSingle
      } ${isClosing ? styles.actionSnackbarOut : styles.actionSnackbarIn}`}
    >
      <div className={styles.leftSection}>
        {hasSubtitle ? (
          <div className={styles.multiTextColumn}>
            <span className={styles.reviewTitle}>{snackbar.title}</span>
            <span className={styles.reviewSubtitle}>{snackbar.subtitle}</span>
          </div>
        ) : (
          <span className={styles.singleTitle}>{snackbar.title}</span>
        )}
      </div>

      <button
        type="button"
        className={styles.closeButton}
        onClick={handleClose}
        aria-label="Закрыть"
      >
        <Cancel01Icon />
      </button>
    </div>
  )
}

export default SnackbarItem
