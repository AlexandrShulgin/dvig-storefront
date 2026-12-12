'use client'

import React, { useState } from 'react'
import styles from './AddressSearchModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface AddressSuggestion {
  primary: string
  secondary: string
  coordinates: [number, number]
}

const MOCK_SUGGESTIONS: AddressSuggestion[] = [
  {
    primary: 'Войкова, 15',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6272, 56.8895],
  },
  {
    primary: 'Войкова, 22',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6290, 56.8910],
  },
  {
    primary: 'Войкова, 90',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6350, 56.8950],
  },
  {
    primary: 'Войкова, 101',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6370, 56.8970],
  },
  {
    primary: 'Промышленный проезд, 4',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6235, 56.8920],
  },
  {
    primary: 'Баумана, 1',
    secondary: 'Екатеринбург, Свердловская область',
    coordinates: [60.6180, 56.8950],
  },
]

interface AddressSearchModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectAddress: (address: string, coordinates: [number, number]) => void
}

const AddressSearchModal: React.FC<AddressSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectAddress,
}) => {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? MOCK_SUGGESTIONS.filter(
        (s) =>
          s.primary.toLowerCase().includes(query.toLowerCase()) ||
          s.secondary.toLowerCase().includes(query.toLowerCase())
      )
    : MOCK_SUGGESTIONS

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={10010}
      maxHeight="85vh"
      ariaLabel="Поиск адреса"
    >
      <div className={styles.searchHeader}>
        <button type="button" className={styles.backButton} onClick={onClose} aria-label="Назад">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>

        <div className={styles.inputWrapper}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Найти адрес"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      <div className={styles.resultsList}>
        {filtered.map((item, index) => (
          <div
            key={index}
            className={styles.resultItem}
            onClick={() => {
              onSelectAddress(`${item.secondary.split(',')[0].trim()}, ${item.primary}`, item.coordinates)
              onClose()
            }}
          >
            <span className={styles.resultPrimary}>{item.primary}</span>
            <span className={styles.resultSecondary}>{item.secondary}</span>
          </div>
        ))}
      </div>
    </BottomSheet>
  )
}

export default AddressSearchModal
