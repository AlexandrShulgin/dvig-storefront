'use client'

import React from 'react'
import styles from './OriginModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface OriginOption {
  id: string
  label: string
  value: string | null
}

const ORIGIN_OPTIONS: OriginOption[] = [
  { id: 'all', label: 'Все', value: null },
  { id: 'original', label: 'Оригинал', value: 'original' },
  { id: 'analog', label: 'Аналог', value: 'analog' },
]

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (value: string | null) => void
  currentValue: string | null
}

export const OriginModal = ({ isOpen, onClose, onSelect, currentValue }: Props) => {
  const isOptionActive = (option: OriginOption) => {
    if (option.value === null) {
      return !currentValue || currentValue === 'all'
    }
    return currentValue === option.value
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Происхождение"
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
      <h2 className={styles.title}>Происхождение</h2>

      <div className={styles.chipsContainer}>
        {ORIGIN_OPTIONS.map((option) => {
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
    </BottomSheet>
  )
}

export default OriginModal
