'use client'

import React from 'react'
import styles from './LocationSwitch.module.css'

interface LocationSwitchProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

const LocationSwitch: React.FC<LocationSwitchProps> = ({ 
  checked, 
  onChange, 
  disabled = false,
  className = ''
}) => {
  const [internalChecked, setInternalChecked] = React.useState(false)
  const isChecked = checked !== undefined ? checked : internalChecked

  const handleToggle = () => {
    if (disabled) return
    
    if (onChange) {
      onChange(!isChecked)
    }
    
    if (checked === undefined) {
      setInternalChecked(!internalChecked)
    }
  }

  return (
    <div 
      className={`${styles.switch} ${isChecked ? styles.switchActive : ''} ${className}`}
      onClick={handleToggle}
      role="switch"
      aria-checked={isChecked}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          handleToggle()
        }
      }}
      style={{ opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}
    >
      <div className={`${styles.circle} ${isChecked ? styles.circleActive : ''}`} />
    </div>
  )
}

export default LocationSwitch