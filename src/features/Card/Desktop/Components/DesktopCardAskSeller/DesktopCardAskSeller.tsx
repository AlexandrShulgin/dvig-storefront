'use client'

import React, { useState, useRef, useEffect } from 'react'
import styles from './DesktopCardAskSeller.module.css'
import { DesktopCardAirplaneIcon } from '../DesktopCardIcons'

interface DesktopCardAskSellerProps {
  isSending: boolean
  chatError: string
  onSendMessage: (message: string) => void
}

interface QuickQuestion {
  display: string
  fullText: string
}

const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    display: 'Ещё в наличии?',
    fullText: 'Здравствуйте! Подскажите, этот товар ещё в наличии?'
  },
  {
    display: 'Где можно посмотреть?',
    fullText: 'Здравствуйте! Где и когда можно посмотреть?'
  },
  {
    display: 'Сделаете фото?',
    fullText: 'Здравствуйте! Сможете сделать дополнительные фотографии?'
  },
  {
    display: 'Проверите совместимость?',
    fullText: 'Здравствуйте! Поможете проверить совместимость с моим автомобилем?'
  }
]

const DesktopCardAskSeller: React.FC<DesktopCardAskSellerProps> = ({ onSendMessage, isSending, chatError }) => {
  const [selectedChip, setSelectedChip] = useState(0)
  const [customText, setCustomText] = useState('Здравствуйте! Подскажите, этот товар ещё в наличии?')

  const trackRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const hasMovedRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)

  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const updateScrollState = () => {
    const el = trackRef.current
    if (!el) return
    const hasOverflow = el.scrollWidth > el.clientWidth
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }


  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth > el.clientWidth) {
        if (e.deltaY !== 0 || e.deltaX !== 0) {
          e.preventDefault()
          el.scrollLeft += e.deltaY !== 0 ? e.deltaY : e.deltaX
          updateScrollState()
        }
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    el.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)
    updateScrollState()

    return () => {
      el.removeEventListener('wheel', handleWheel)
      el.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])


  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        setIsDragging(false)
      }
    }
    window.addEventListener('mouseup', handleGlobalMouseUp)
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp)
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current
    if (!el) return
    isDraggingRef.current = true
    hasMovedRef.current = false
    startXRef.current = e.pageX
    scrollLeftRef.current = el.scrollLeft
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !trackRef.current) return
    const diff = e.pageX - startXRef.current
    if (Math.abs(diff) > 4) {
      hasMovedRef.current = true
    }
    trackRef.current.scrollLeft = scrollLeftRef.current - diff
    updateScrollState()
  }

  const handleMouseUpOrLeave = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      setIsDragging(false)
    }
  }

  const handleChipClick = (index: number) => {
    if (hasMovedRef.current) return
    setSelectedChip(index)
    const q = QUICK_QUESTIONS[index]
    setCustomText(q.fullText)
  }

  const handleSend = () => {
    if (customText.trim()) {
      onSendMessage(customText.trim())
    }
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Спросите у продавца</h2>
      {chatError && <p role="alert">{chatError}</p>}

      <div className={styles.box}>
        <input
          type="text"
          className={styles.inputField}
          value={customText}
          onChange={(e) => {
            setCustomText(e.target.value)
            const matchedIndex = QUICK_QUESTIONS.findIndex(q => q.fullText === e.target.value)
            setSelectedChip(matchedIndex !== -1 ? matchedIndex : -1)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="Задайте вопрос продавцу..."
        />

        <div className={styles.bottomRow}>
          <div className={styles.chipsWrapper}>
            {canScrollLeft && <div className={styles.fadeMaskLeft} />}

            <div
              ref={trackRef}
              className={`${styles.chipsTrack} ${isDragging ? styles.chipsTrackDragging : ''}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
            >
              {QUICK_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`${styles.chip} ${selectedChip === idx ? styles.chipActive : ''}`}
                  onClick={() => handleChipClick(idx)}
                >
                  {q.display}
                </button>
              ))}
            </div>

            {canScrollRight && <div className={styles.fadeMask} />}
          </div>

          <button
            type="button"
            disabled={isSending || !customText.trim()}
            className={styles.sendBtn}
            onClick={handleSend}
            aria-label="Отправить сообщение"
          >
            <DesktopCardAirplaneIcon size={22} color="#161C19" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default DesktopCardAskSeller
