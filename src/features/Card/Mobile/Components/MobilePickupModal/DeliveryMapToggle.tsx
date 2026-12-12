'use client'

import React from 'react'
import styles from './DeliveryMapToggle.module.css'

export type DeliveryMode = 'pickup' | 'courier'

interface DeliveryMapToggleProps {
  mode: DeliveryMode
  onChangeMode: (mode: DeliveryMode) => void
  onClose: () => void
}

const DeliveryMapToggle: React.FC<DeliveryMapToggleProps> = ({
  mode,
  onChangeMode,
  onClose,
}) => {
  return (
    <div className={styles.topBar}>
      <button 
        type="button" 
        className={styles.closeButton} 
        onClick={onClose}
        aria-label="Закрыть карту"
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.5 5.5L5.50074 16.4993M16.4993 16.5L5.5 5.50078" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className={styles.toggleContainer}>
        <button
          type="button"
          className={`${styles.toggleTab} ${mode === 'pickup' ? styles.toggleTabActive : ''}`}
          onClick={() => onChangeMode('pickup')}
        >
          Самовывоз
        </button>
        <button
          type="button"
          className={`${styles.toggleTab} ${styles.toggleTabDisabled}`}
          disabled
          aria-disabled="true"
        >
          Курьером
        </button>
      </div>
    </div>
  )
}

export default DeliveryMapToggle
