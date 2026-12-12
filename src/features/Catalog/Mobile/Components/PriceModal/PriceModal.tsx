'use client'

import React, { useEffect, useState } from 'react'
import styles from './PriceModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface Props {
  isOpen: boolean
  onClose: () => void
  onApply: (minPrice?: number, maxPrice?: number) => void
  currentMinPrice?: number
  currentMaxPrice?: number
}

function formatNumber(val: string): string {
  const digits = val.replace(/\D/g, '')
  if (!digits) return ''
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

function parseNumber(val: string): number | undefined {
  const digits = val.replace(/\D/g, '')
  return digits ? parseInt(digits, 10) : undefined
}

export const PriceModal = ({
  isOpen,
  onClose,
  onApply,
  currentMinPrice,
  currentMaxPrice
}: Props) => {
  const [minVal, setMinVal] = useState('')
  const [maxVal, setMaxVal] = useState('')

  useEffect(() => {
    if (isOpen) {
      setMinVal(currentMinPrice ? formatNumber(String(currentMinPrice)) : '')
      setMaxVal(currentMaxPrice ? formatNumber(String(currentMaxPrice)) : '')
    }
  }, [isOpen, currentMinPrice, currentMaxPrice])

  const handleApply = () => {
    const min = parseNumber(minVal)
    const max = parseNumber(maxVal)
    onApply(min, max)
    onClose()
  }

  const hasValues = minVal.trim() !== '' || maxVal.trim() !== ''

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Цена"
      footer={
        <div className={styles.buttonsContainer}>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            Закрыть
          </button>

          {hasValues && (
            <button
              type="button"
              className={styles.applyButton}
              onClick={handleApply}
            >
              Применить
            </button>
          )}
        </div>
      }
    >
      <h2 className={styles.title}>Цена</h2>

      <div className={styles.inputsContainer}>
        <div className={styles.inputField}>
          <span className={styles.inputPrefix}>от</span>
          <input
            type="text"
            inputMode="numeric"
            className={styles.inputControl}
            placeholder="125"
            value={minVal}
            onChange={(e) => setMinVal(formatNumber(e.target.value))}
          />
        </div>

        <div className={styles.inputField}>
          <span className={styles.inputPrefix}>до</span>
          <input
            type="text"
            inputMode="numeric"
            className={styles.inputControl}
            placeholder="180 000"
            value={maxVal}
            onChange={(e) => setMaxVal(formatNumber(e.target.value))}
          />
        </div>
      </div>
    </BottomSheet>
  )
}

export default PriceModal
