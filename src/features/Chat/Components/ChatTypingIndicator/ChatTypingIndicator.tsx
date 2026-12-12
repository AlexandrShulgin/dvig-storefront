'use client'

import React from 'react'
import styles from './ChatTypingIndicator.module.css'

interface ChatTypingIndicatorProps {
  text?: string
  className?: string
  textClassName?: string
}

export const ChatTypingIndicator: React.FC<ChatTypingIndicatorProps> = ({
  text = 'печатает',
  className,
  textClassName,
}) => {
  return (
    <div className={`${styles.typingContainer} ${className || ''}`}>
      <svg
        width="19"
        height="8"
        viewBox="0 0 19 8"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.typingSvg}
        aria-hidden="true"
      >
        <circle cx="2.5" cy="4" r="2" fill="#5E686C" className={styles.dot1} />
        <circle cx="10" cy="4" r="2" fill="#5E686C" className={styles.dot2} />
        <circle cx="17" cy="4" r="2" fill="#5E686C" className={styles.dot3} />
      </svg>
      {text && <span className={`${styles.typingText} ${textClassName || ''}`}>{text}</span>}
    </div>
  )
}

export default ChatTypingIndicator

