'use client'

import React from 'react'
import styles from './DeleteConfirmModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface DeleteConfirmModalProps {
  isOpen?: boolean
  onClose?: () => void
  onConfirm: () => void
  onCancel?: () => void
  title?: string
  description?: string
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen = true,
  onClose,
  onConfirm,
  onCancel,
  title = 'Удалить всё из корзины?',
  description = 'Отменить данное действие будет невозможно',
}) => {
  const handleClose = () => {
    if (onCancel) {
      onCancel()
    } else if (onClose) {
      onClose()
    }
  }

  return (
    <BottomSheet
      type="small"
      isOpen={isOpen}
      onClose={handleClose}
      contentClassName={styles.content}
      ariaLabel={title}
      footer={
        <div className={styles.buttonsRow}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={handleClose}
          >
            Отмена
          </button>
          <button
            type="button"
            className={styles.deleteBtn}
            onClick={onConfirm}
          >
            Удалить
          </button>
        </div>
      }
    >
      <div className={styles.textBlock}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>{description}</p>
      </div>
    </BottomSheet>
  )
}

export default DeleteConfirmModal
