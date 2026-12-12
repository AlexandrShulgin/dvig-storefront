'use client'

import React from 'react'
import styles from './ConditionModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface ConditionOption {
  id: string
  label: string
  value: string | null
}

const CONDITION_OPTIONS: ConditionOption[] = [
  { id: 'any', label: 'Любое', value: null },
  { id: 'new', label: 'Новые', value: 'new' },
  { id: 'used', label: 'С пробегом', value: 'used' },
]

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (value: string | null) => void
  currentValue: string | null
  availableConditions?: Array<'new' | 'used'>
}

export const ConditionModal = ({ isOpen, onClose, onSelect, currentValue, availableConditions }: Props) => {
  const options = availableConditions
    ? CONDITION_OPTIONS.filter(
        (opt) => opt.id === 'any' || availableConditions.includes(opt.id as 'new' | 'used')
      )
    : CONDITION_OPTIONS

  const isOptionActive = (option: ConditionOption) => {
    if (option.value === null) {
      return !currentValue || currentValue === 'any'
    }
    return currentValue === option.value
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Состояние"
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
      <h2 className={styles.title}>Состояние</h2>

      <div className={styles.chipsContainer}>
        {options.map((option) => {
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

export default ConditionModal
