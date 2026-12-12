'use client'

import React from 'react'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './SortModal.module.css'

interface SortModalProps {
  isOpen: boolean
  onClose: () => void
  currentSort: string
  onSelect: (sortId: string) => void
}

const SORT_OPTIONS = [
  { id: 'recent', name: 'Недавние' },
  { id: 'price_asc', name: 'Подешевле' },
  { id: 'price_desc', name: 'Подороже' }
]

const SortModal = ({ isOpen, onClose, currentSort, onSelect }: SortModalProps) => {
  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      footer={
        <button className={styles.cancelButton} onClick={onClose}>
          Отменить
        </button>
      }
    >
      <div className={styles.container}>
        <div className={styles.optionsList}>
          {SORT_OPTIONS.map((option) => (
            <div 
              key={option.id} 
              className={styles.optionItem}
              onClick={() => {
                onSelect(option.id)
                onClose()
              }}
            >
              <div className={`${styles.radioButton} ${currentSort === option.id ? styles.active : ''}`}>
                <div className={styles.innerCircle} />
              </div>
              <span className={styles.optionName}>{option.name}</span>
            </div>
          ))}
        </div>
      </div>
    </ModalV2>
  )
}

export default SortModal
