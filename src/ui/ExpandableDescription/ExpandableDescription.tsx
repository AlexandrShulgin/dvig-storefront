'use client'

import React, { useState, useRef, useEffect } from 'react'
import styles from './ExpandableDescription.module.css'

interface ExpandableDescriptionProps {
  text: string
  className?: string
  title?: string
}

const ExpandableDescription = ({ text, className, title }: ExpandableDescriptionProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [shouldShowButton, setShouldShowButton] = useState(false)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        const hasOverflow = textRef.current.scrollHeight > textRef.current.clientHeight
        setShouldShowButton(hasOverflow)
      }
    }

    checkOverflow()
    window.addEventListener('resize', checkOverflow)
    return () => window.removeEventListener('resize', checkOverflow)
  }, [text])

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {title && <div className={styles.title}>{title}</div>}
      <div
        ref={textRef}
        className={`${styles.text} ${isExpanded ? styles.expanded : styles.clamped}`}
      >
        {text}
      </div>
      {shouldShowButton && !isExpanded && (
        <div
          className={styles.expandButton}
          onClick={() => setIsExpanded(true)}
        >
          Развернуть
        </div>
      )}
    </div>
  )
}

export default ExpandableDescription
