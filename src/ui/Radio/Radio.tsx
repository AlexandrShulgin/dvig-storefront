import React from 'react'
import styles from './Radio.module.css'

interface RadioProps {
  label: string
  checked: boolean
  onChange: () => void
  name: string
  value: string
  className?: string
}

const Radio = ({ label, checked, onChange, name, value, className }: RadioProps) => {
  return (
    <label className={`${styles.radioWrapper} ${className || ''} ${checked ? styles.checked : ''}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className={styles.input}
      />
      <div className={styles.radio}>
        {checked && <div className={styles.radioInner} />}
      </div>
      <span className={styles.label}>{label}</span>
    </label>
  )
}

export default Radio
