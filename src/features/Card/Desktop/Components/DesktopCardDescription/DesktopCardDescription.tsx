'use client'

import React, { useState, useRef, useEffect } from 'react'
import styles from './DesktopCardDescription.module.css'

interface DesktopCardDescriptionProps {
  description?: string
}

const DesktopCardDescription: React.FC<DesktopCardDescriptionProps> = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [canExpand, setCanExpand] = useState(false)
  const textRef = useRef<HTMLParagraphElement>(null)

  const text = description?.replace(/\s+$/, '').trim() || ''

  useEffect(() => {
    const el = textRef.current
    if (!el) return

    const checkOverflow = () => {
      if (isExpanded) return


      if (text.length < 120 || el.scrollHeight <= 65) {
        setCanExpand(false)
        return
      }
      setCanExpand(el.scrollHeight > el.clientHeight + 2)
    }

    checkOverflow()

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        checkOverflow()
      })
      resizeObserver.observe(el)
    }

    return () => {
      resizeObserver?.disconnect()
    }
  }, [text, isExpanded])

  if (!text) {
    return null
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>О товаре</h2>

      <div className={styles.textWrapper}>
        <p
          ref={textRef}
          className={`${styles.text} ${!isExpanded ? styles.textClamped : ''}`}
        >
          {text}
        </p>

        {canExpand && (
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            {isExpanded ? 'Свернуть' : 'Читать полностью'}
          </button>
        )}
      </div>
    </div>
  )
}

export default DesktopCardDescription
