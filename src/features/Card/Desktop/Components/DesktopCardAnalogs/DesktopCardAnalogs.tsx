'use client'

import { getSafeString } from '../../displayText'
import React from 'react'
import styles from './DesktopCardAnalogs.module.css'

interface AnalogItem {
  brand: unknown
  number: unknown
}

interface DesktopCardAnalogsProps {
  analogs?: AnalogItem[]
}

const DEFAULT_ANALOGS: AnalogItem[] = [
  { brand: 'LUZAR', number: 'LAC 0701' },
  { brand: 'OSRAM', number: '5201DWP-1BL' },
  { brand: 'ARNEZI', number: 'A0103017' },
  { brand: 'PATRON', number: 'PRS0124' },
  { brand: 'STELLOX', number: '10-02540-SX' },
  { brand: 'MILES', number: 'ACR014' },
]


const DesktopCardAnalogs: React.FC<DesktopCardAnalogsProps> = ({ analogs = DEFAULT_ANALOGS }) => {
  const items = analogs && analogs.length > 0 ? analogs : DEFAULT_ANALOGS


  const col1 = items.slice(0, 2)
  const col2 = items.slice(2, 4)
  const col3 = items.slice(4, 6)

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Номера аналогов</h2>

      <div className={styles.columnsGrid}>
        <div className={styles.column}>
          {col1.map((item, idx) => (
            <div key={idx} className={styles.analogRow}>
              <span className={styles.brandLabel}>{getSafeString(item.brand)}</span>
              <div className={styles.dots} />
              <span className={styles.analogNumber}>{getSafeString(item.number)}</span>
            </div>
          ))}
        </div>

        <div className={styles.column}>
          {col2.map((item, idx) => (
            <div key={idx} className={styles.analogRow}>
              <span className={styles.brandLabel}>{getSafeString(item.brand)}</span>
              <div className={styles.dots} />
              <span className={styles.analogNumber}>{getSafeString(item.number)}</span>
            </div>
          ))}
        </div>

        <div className={styles.column}>
          {col3.map((item, idx) => (
            <div key={idx} className={styles.analogRow}>
              <span className={styles.brandLabel}>{getSafeString(item.brand)}</span>
              <div className={styles.dots} />
              <span className={styles.analogNumber}>{getSafeString(item.number)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DesktopCardAnalogs
