'use client'

import React from 'react'
import styles from './MobileCharacteristicsModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

export interface CharacteristicItem {
  label: string
  value: string
}

interface MobileCharacteristicsModalProps {
  isOpen: boolean
  onClose: () => void
  characteristics?: CharacteristicItem[]
}

const DEFAULT_CHARACTERISTICS: CharacteristicItem[] = [
  { label: 'Артикул', value: '135791113' },
  { label: 'Бренд', value: 'Brembo' },
  { label: 'Модель', value: 'P 59 042' },
  { label: 'Страна-производитель', value: 'Италия' },
  { label: 'Оригинальность', value: 'Оригинал' },
  { label: 'Материал', value: 'Керамика' },
  { label: 'Толщина, мм', value: '17.8' },
  { label: 'Ширина, мм', value: '137.0' },
  { label: 'Высота, мм', value: '57.4' },
  { label: 'Вес, кг', value: '1.45' },
  { label: 'Датчик износа', value: 'Подготовлено' },
  { label: 'Тип тормозной системы', value: 'Дисковые' },
]

const MobileCharacteristicsModal: React.FC<MobileCharacteristicsModalProps> = ({
  isOpen,
  onClose,
  characteristics,
}) => {
  const items = characteristics && characteristics.length > 0
    ? characteristics
    : DEFAULT_CHARACTERISTICS

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      contentClassName={styles.content}
      ariaLabel="Все характеристики"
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
          <h2 className={styles.title}>Все характеристики</h2>
        </div>

        <div className={styles.listWrapper}>
          {items.map((item, index) => (
            <div key={index} className={styles.item}>
              <span className={styles.label}>{item.label}</span>
              <div className={styles.dots} />
              <span className={styles.value}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  )
}

export default MobileCharacteristicsModal
