'use client'

import React, { useEffect, useState } from 'react'
import styles from './SideModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface Props {
  isOpen: boolean
  onClose: () => void
  onApply: (sideFr: string | null, sideRl: string | null) => void
  currentSideFr?: string | null
  currentSideRl?: string | null
  availableSides?: Array<'Левая' | 'Правая' | 'Передняя' | 'Задняя'>
}

export const SideModal = ({
  isOpen,
  onClose,
  onApply,
  currentSideFr,
  currentSideRl,
  availableSides,
}: Props) => {
  const canShow = (label: 'Левая' | 'Правая' | 'Передняя' | 'Задняя') =>
    !availableSides || availableSides.includes(label)
  const [selectedSideFr, setSelectedSideFr] = useState<string | null>(null)
  const [selectedSideRl, setSelectedSideRl] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setSelectedSideFr(currentSideFr || null)
      setSelectedSideRl(currentSideRl || null)
    }
  }, [isOpen, currentSideFr, currentSideRl])

  const handleApply = () => {
    onApply(selectedSideFr, selectedSideRl)
    onClose()
  }

  const handleReset = () => {
    setSelectedSideFr(null)
    setSelectedSideRl(null)
    onApply(null, null)
    onClose()
  }

  const hasSelection = Boolean(selectedSideFr || selectedSideRl)

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Сторона установки"
      footer={
        <div className={styles.buttonContainer}>
          {hasSelection ? (
            <button
              type="button"
              className={styles.closeButton}
              onClick={handleReset}
            >
              Сбросить
            </button>
          ) : (
            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
            >
              Закрыть
            </button>
          )}

          <button
            type="button"
            className={styles.applyButton}
            onClick={handleApply}
          >
            Применить
          </button>
        </div>
      }
    >
      <h2 className={styles.title}>Сторона установки</h2>

      <div className={styles.chipsContainer}>
        {canShow('Передняя') && (
          <button
            type="button"
            className={`${styles.chip} ${selectedSideFr === 'F' ? styles.chipActive : ''}`}
            onClick={() => setSelectedSideFr((prev) => (prev === 'F' ? null : 'F'))}
          >
            Передняя
          </button>
        )}

        {canShow('Задняя') && (
          <button
            type="button"
            className={`${styles.chip} ${selectedSideFr === 'R' ? styles.chipActive : ''}`}
            onClick={() => setSelectedSideFr((prev) => (prev === 'R' ? null : 'R'))}
          >
            Задняя
          </button>
        )}

        {canShow('Левая') && (
          <button
            type="button"
            className={`${styles.chip} ${selectedSideRl === 'L' ? styles.chipActive : ''}`}
            onClick={() => setSelectedSideRl((prev) => (prev === 'L' ? null : 'L'))}
          >
            Левая
          </button>
        )}

        {canShow('Правая') && (
          <button
            type="button"
            className={`${styles.chip} ${selectedSideRl === 'R' ? styles.chipActive : ''}`}
            onClick={() => setSelectedSideRl((prev) => (prev === 'R' ? null : 'R'))}
          >
            Правая
          </button>
        )}
      </div>
    </BottomSheet>
  )
}

export default SideModal

