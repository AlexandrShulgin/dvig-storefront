'use client'

import React, { useEffect, useRef } from 'react'
import styles from './ChatDeleteModal.module.css'

interface ChatDeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

const ChatDeleteModal = ({ isOpen, onClose, onConfirm }: ChatDeleteModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      const originalHtmlOverflow = document.getElementsByTagName('html')[0].style.overflow
      document.getElementsByTagName('html')[0].style.overflow = 'hidden'

      return () => {
        document.getElementsByTagName('html')[0].style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.content}>
          <div className={styles.title}>Удалить чат?</div>
          <div className={styles.text}>
            Вы точно хотите удалить чат?<br />
            Отменить данное действие будет<br />
            невозможно.
          </div>
          <div className={styles.actions}>
            <button className={styles.deleteButton} onClick={onConfirm}>Удалить</button>
            <button className={styles.cancelButton} onClick={onClose}>Не удалять</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatDeleteModal
