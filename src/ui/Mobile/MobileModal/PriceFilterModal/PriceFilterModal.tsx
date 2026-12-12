'use client'
import React, { useState } from 'react'
import styles from './PriceFilterModal.module.css'
import { useFilterStore } from '@/store/filterStore'

import ModalV2 from '@/ui/ModalV2/ModalV2'

interface PriceFilterModalProps {
  isOpen: boolean
  onClose: () => void
}

const PriceFilterModal = ({ isOpen, onClose }: PriceFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const [minPrice, setMinPrice] = useState<string>(stagedFilters.minPrice?.toString() || '')
  const [maxPrice, setMaxPrice] = useState<string>(stagedFilters.maxPrice?.toString() || '')
  
  const minInputRef = React.useRef<HTMLInputElement>(null)
  const maxInputRef = React.useRef<HTMLInputElement>(null)

  const handleApply = () => {
    setStagedFilter('minPrice', minPrice ? parseInt(minPrice) : undefined)
    setStagedFilter('maxPrice', maxPrice ? parseInt(maxPrice) : undefined)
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
          <span className={styles.title}>Цена, ₽</span>
        </div>

        <div className={styles.inputsRow}>
          <div className={styles.inputWrapper} onClick={() => minInputRef.current?.focus()}>
            <span className={styles.inputLabel}>От</span>
            <input 
              ref={minInputRef}
              type="text" 
              inputMode="numeric"
              pattern="[0-9]*"
              className={styles.input} 
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ''))}
            />
            {minPrice && <span className={styles.currencySymbol}>₽</span>}
          </div>
          <div className={styles.inputWrapper} onClick={() => maxInputRef.current?.focus()}>
            <span className={styles.inputLabel}>До</span>
            <input 
              ref={maxInputRef}
              type="text" 
              inputMode="numeric"
              pattern="[0-9]*"
              className={styles.input} 
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))}
            />
            {maxPrice && <span className={styles.currencySymbol}>₽</span>}
          </div>
        </div>
      </div>
    </ModalV2>
  )
}

export default PriceFilterModal
