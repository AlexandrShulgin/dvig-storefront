import React from 'react'
import styles from './Checkbox.module.css'

interface CheckboxProps {
  label?: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
  style?: React.CSSProperties
  gap?: string
  activeBgColor?: string
  borderColor?: string
  inactiveBgColor?: string
  disableHover?: boolean
  hoverBgColor?: string
  hoverBorderColor?: string
  borderRadius?: string
}

const Checkbox = ({ label, checked, onChange, className, style, gap, activeBgColor, borderColor, inactiveBgColor, disableHover, hoverBgColor, hoverBorderColor, borderRadius }: CheckboxProps) => {
  const customStyles = {
    ...style,
    '--active-bg-color': activeBgColor,
    '--border-color': borderColor,
    '--inactive-bg-color': inactiveBgColor,
    '--hover-bg-color': disableHover ? activeBgColor : hoverBgColor,
    '--hover-border-color': hoverBorderColor,
    '--border-radius': borderRadius,
    gap: gap
  } as React.CSSProperties

  return (
    <label className={`${styles.checkboxWrapper} ${className || ''}`} style={customStyles}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className={styles.checkmark}>
        <div className={styles.checkmarkIcon}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clipPath="url(#clip0_368_30254)">
              <path d="M1.875 6.75L4.5 9.375L10.5 3.375" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <defs>
              <clipPath id="clip0_368_30254">
                <rect width="12" height="12" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>
      </div>
      <span className={styles.label} style={style}>{label}</span>
    </label>
  )
}

export default Checkbox
