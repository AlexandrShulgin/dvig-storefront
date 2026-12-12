'use client'
import React, { useState } from 'react'
import styles from './ConditionFilterModal.module.css'
import { useFilterStore } from '@/store/filterStore'
import ModalV2 from '@/ui/ModalV2/ModalV2'

interface ConditionFilterModalProps {
  isOpen: boolean
  onClose: () => void
}

const CONDITIONS = [
  { id: 'all', label: 'Все' },
  { id: 'used', label: 'Только с пробегом' },
  { id: 'new', label: 'Только новые' },
]

const ConditionFilterModal = ({ isOpen, onClose }: ConditionFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const [selectedCondition, setSelectedCondition] = useState<string>(stagedFilters.condition || 'all')

  const handleApply = () => {
    setStagedFilter('condition', selectedCondition)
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
          <span className={styles.title}>Состояние</span>
        </div>

        <div className={styles.optionsList}>
          {CONDITIONS.map(condition => (
            <div 
              key={condition.id} 
              className={styles.optionItem}
              onClick={() => setSelectedCondition(condition.id)}
            >
              <div className={`${styles.radio} ${selectedCondition === condition.id ? styles.radioActive : ''}`} />
              <span className={styles.optionLabel}>{condition.label}</span>
            </div>
          ))}
        </div>
      </div>
    </ModalV2>
  )
}

export default ConditionFilterModal
