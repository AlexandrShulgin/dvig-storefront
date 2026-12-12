'use client'

import React, { useState, useEffect } from 'react'
import styles from './MobileCancelOrderModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'
import TypingDots from '@/ui/TypingDots'

const CANCELLATION_REASONS = [
  'Слишком долго ждать',
  'Нашёл дешевле',
  'Указал неверный адрес',
  'Нет нужной причины',
]

interface MobileCancelOrderModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirmCancel: (reason: string) => Promise<void> | void
}

export const MobileCancelOrderModal: React.FC<MobileCancelOrderModalProps> = ({
  isOpen,
  onClose,
  onConfirmCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedReason, setSelectedReason] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setSelectedReason(null)
      setIsSubmitting(false)
    }
  }, [isOpen])

  const handleContinueClick = async () => {
    if (!selectedReason || isSubmitting) return

    try {
      setIsSubmitting(true)
      await onConfirmCancel(selectedReason)
    } finally {
      setIsSubmitting(false)
    }
  }

  const footerContent = step === 1 ? (
    <div className={styles.actionsRow}>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.closeBtn}`}
        onClick={onClose}
      >
        Закрыть
      </button>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.cancelConfirmBtn}`}
        onClick={() => setStep(2)}
      >
        Отменить
      </button>
    </div>
  ) : (
    <button
      type="button"
      disabled={!selectedReason || isSubmitting}
      className={`${styles.continueBtn} ${
        selectedReason ? styles.continueBtnActive : styles.continueBtnDisabled
      }`}
      onClick={handleContinueClick}
    >
      {isSubmitting ? <TypingDots /> : 'Продолжить'}
    </button>
  )

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={99999}
      ariaLabel="Отмена заказа"
      footer={footerContent}
    >
      {step === 1 ? (
        <>
          <h2 className={styles.modalTitle}>Отмена заказа</h2>
          <p className={styles.modalDescription}>
            Наличие и стоимость товара может измениться. Вы уверены, что хотите отменить заказ?
          </p>
        </>
      ) : (
        <>
          <h2 className={styles.modalTitle}>Выберите причину</h2>

          <div className={styles.reasonsList}>
            {CANCELLATION_REASONS.map((reason) => {
              const isSelected = selectedReason === reason
              return (
                <div
                  key={reason}
                  className={styles.reasonItem}
                  onClick={() => setSelectedReason(reason)}
                >
                  <div
                    className={`${styles.radioCircle} ${
                      isSelected ? styles.radioCircleActive : ''
                    }`}
                  />
                  <span className={styles.reasonLabel}>{reason}</span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </BottomSheet>
  )
}

export default MobileCancelOrderModal
