'use client'

import React from 'react'
import styles from './DeliveryModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface DeliveryOption {
  id: string
  label: string
  value: string | null
}

const ROW_1_OPTIONS: DeliveryOption[] = [
  { id: 'any', label: 'Любой', value: null },
  { id: 'today', label: 'Сегодня', value: 'today' },
  { id: 'tomorrow', label: 'Завтра', value: 'tomorrow' },
]

const ROW_2_OPTIONS: DeliveryOption[] = [
  { id: 'up_to_3_days', label: 'До 3 дней', value: 'up_to_3_days' },
  { id: 'up_to_5_days', label: 'До 5 дней', value: 'up_to_5_days' },
]

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (value: string | null) => void
  currentValue: string | null
}

export const DeliveryModal = ({ isOpen, onClose, onSelect, currentValue }: Props) => {
  const isOptionActive = (option: DeliveryOption) => {
    if (option.value === null) {
      return !currentValue || currentValue === 'any'
    }
    return currentValue === option.value
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Срок получения"
      footer={
        <div className={styles.buttonContainer}>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>
      }
    >
      <h2 className={styles.title}>Срок получения</h2>

      <div className={styles.chipsContainer}>
        <div className={styles.chipsRow}>
          {ROW_1_OPTIONS.map((option) => {
            const active = isOptionActive(option)
            return (
              <button
                key={option.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                onClick={() => {
                  onSelect(option.value)
                  onClose()
                }}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <div className={styles.chipsRow}>
          {ROW_2_OPTIONS.map((option) => {
            const active = isOptionActive(option)
            return (
              <button
                key={option.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                onClick={() => {
                  onSelect(option.value)
                  onClose()
                }}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>
    </BottomSheet>
  )
}

export default DeliveryModal
