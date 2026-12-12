'use client'

import React from 'react'
import styles from './SortModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface SortOption {
  id: string
  label: string
  value: string | null
}

const SORT_OPTIONS: SortOption[] = [
  { id: 'popular', label: 'Популярные', value: null },
  { id: 'fastest', label: 'Быстрее', value: 'delivery' },
  { id: 'cheapest', label: 'Дешевле', value: 'price' },
  { id: 'expensive', label: 'Дороже', value: '-price' },
  { id: 'rating', label: 'Магазины с высоким рейтингом', value: 'rating' }
]

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (value: string | null) => void
  currentValue: string | null
}

export const SortModal = ({ isOpen, onClose, onSelect, currentValue }: Props) => {
  const isOptionActive = (option: SortOption) => {
    if (option.value === null) {
      return !currentValue || currentValue === 'popular'
    }
    return currentValue === option.value
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Показать сначала"
    >
      <h2 className={styles.title}>Показать сначала</h2>

      <div className={styles.chipsContainer}>
        {SORT_OPTIONS.map((option) => {
          const active = isOptionActive(option)
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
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

export default SortModal
