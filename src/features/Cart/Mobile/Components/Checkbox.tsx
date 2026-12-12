'use client'

import React from 'react'
import styles from './Checkbox.module.css'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M3.3335 8.66666L6.00016 11.3333L12.6668 4.66666" 
      stroke="white" 
      strokeWidth="1.75" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
)

const Checkbox: React.FC<CheckboxProps> = ({ checked, onChange }) => {
  return (
    <div
      className={`${styles.checkbox} ${checked ? styles.checkboxChecked : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!checked)
      }}
    >
      <div className={styles.iconWrapper}>
        <CheckIcon />
      </div>
    </div>
  )
}

export default Checkbox
