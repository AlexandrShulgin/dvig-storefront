'use client'
import React, { useState } from 'react'
import styles from './SideFilterModal.module.css'
import { useFilterStore } from '@/store/filterStore'
import ModalV2 from '@/ui/ModalV2/ModalV2'

interface SideFilterModalProps {
  isOpen: boolean
  onClose: () => void
}

const SIDES = [
  { id: 'front', label: 'Передняя' },
  { id: 'rear', label: 'Задняя' },
  { id: 'left', label: 'Левая' },
  { id: 'right', label: 'Правая' },
]

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SideFilterModal = ({ isOpen, onClose }: SideFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const [selectedSides, setSelectedSides] = useState<string[]>(stagedFilters.sides || [])

  const toggleSide = (id: string) => {
    setSelectedSides(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const handleApply = () => {
    setStagedFilter('sides', selectedSides)
    onClose()
  }

  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      footer={
        <button className={styles.applyButton} onClick={handleApply}>
          Показать предложения
        </button>
      }
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.title}>Сторона установки</span>
        </div>

        <div className={styles.optionsList}>
          {SIDES.map(side => (
            <div 
              key={side.id} 
              className={styles.optionItem}
              onClick={() => toggleSide(side.id)}
            >
              <div className={`${styles.checkbox} ${selectedSides.includes(side.id) ? styles.checkboxActive : ''}`}>
                {selectedSides.includes(side.id) && <CheckIcon />}
              </div>
              <span className={styles.optionLabel}>{side.label}</span>
            </div>
          ))}
        </div>
      </div>
    </ModalV2>
  )
}

export default SideFilterModal
