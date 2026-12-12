import React from 'react'
import styles from './TypingDots.module.css'

export interface TypingDotsProps {
  color?: string
  size?: number
  gap?: number
  className?: string
}

export const TypingDots: React.FC<TypingDotsProps> = ({
  color,
  size = 6,
  gap = 4,
  className = '',
}) => {
  return (
    <span
      className={`${styles.typingDotsContainer} ${className}`}
      style={{
        gap: `${gap}px`,
        ...(color ? { color } : {}),
      }}
      aria-label="Загрузка"
      role="status"
    >
      <span
        className={styles.typingDot}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      <span
        className={styles.typingDot}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      <span
        className={styles.typingDot}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    </span>
  )
}

export default TypingDots
