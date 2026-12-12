'use client'

import React from 'react'
import styles from './MobileAnalogueModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

export interface AnalogueItem {
  brand: string
  number: string
}

interface MobileAnalogueModalProps {
  isOpen: boolean
  onClose: () => void
  analogues?: AnalogueItem[]
}

const DEFAULT_ANALOGUES: AnalogueItem[] = [
  { brand: 'General Motors', number: '135791113' },
  { brand: 'Bosch', number: '0 986 424 000' },
  { brand: 'Brembo', number: 'P 59 042' },
  { brand: 'TRW', number: 'GDB1550' },
  { brand: 'Ferodo', number: 'FDB1444' },
  { brand: 'Ate', number: '13.0460-7179.2' },
  { brand: 'Textar', number: '2359901' },
]

const MobileAnalogueModal: React.FC<MobileAnalogueModalProps> = ({
  isOpen,
  onClose,
  analogues,
}) => {
  const items = analogues && analogues.length > 0
    ? analogues
    : DEFAULT_ANALOGUES

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      contentClassName={styles.content}
      ariaLabel="Номера аналогов"
      footer={
        <div className={styles.buttonSection}>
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
      <div className={styles.section}>
        <div className={styles.headerRow}>
          <h2 className={styles.title}>Номера аналогов</h2>
        </div>

        <div className={styles.listWrapper}>
          {items.map((item, index) => (
            <div key={index} className={styles.item}>
              <span className={styles.label}>{item.brand}</span>
              <div className={styles.dots} />
              <span className={styles.value}>{item.number}</span>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  )
}

export default MobileAnalogueModal
