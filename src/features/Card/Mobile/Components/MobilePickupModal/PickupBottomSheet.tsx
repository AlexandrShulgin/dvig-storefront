'use client'

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { PickupPoint, getPickupMethodTitle } from './pickupPointsData'
import { formatDisplayAddress } from '@/utils/formatAddress'
import styles from './PickupBottomSheet.module.css'

export type PickupSnapState = 'minimized' | 'base' | 'expanded'

interface PickupBottomSheetProps {
  isOpen: boolean
  onClose: () => void
  point: PickupPoint | null
  onSelectPoint: (point: PickupPoint) => void
  snapState?: PickupSnapState | 'compact'
  onSnapChange?: (state: PickupSnapState) => void
  sellerName?: string
}

const PickupBottomSheet: React.FC<PickupBottomSheetProps> = ({
  isOpen,
  onClose,
  point,
  onSelectPoint,
  snapState: controlledSnapState,
  onSnapChange,
  sellerName,
}) => {
  const [mounted, setMounted] = useState(false)
  const [internalSnapState, setInternalSnapState] = useState<PickupSnapState>('base')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const rawSnap = controlledSnapState !== undefined ? controlledSnapState : internalSnapState
  const snapState: PickupSnapState =
    rawSnap === 'compact' ? 'base' : rawSnap

  const setSnap = (newSnap: PickupSnapState) => {
    setInternalSnapState(newSnap)
    onSnapChange?.(newSnap)
  }

  const handleClose = useCallback(() => {
    setSnap('minimized')
    setTimeout(() => {
      onClose?.()
    }, 220)
  }, [onClose])

  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const lastPointRef = useRef(point)
  if (point) {
    lastPointRef.current = point
  }
  const currentPoint = point || lastPointRef.current

  const prevPointIdRef = useRef<string | undefined>(point?.id)
  useEffect(() => {
    if (point?.id && point.id !== prevPointIdRef.current) {
      prevPointIdRef.current = point.id
      setSnap('base')
    }
    setIsSubmitting(false)
  }, [point?.id, isOpen])

  useEffect(() => {
    setMounted(true)
  }, [])

  const isMinimized = snapState === 'minimized'
  const isExpanded = snapState === 'expanded'

  const baseBodyRef = useRef<HTMLDivElement>(null)
  const howToFindInnerRef = useRef<HTMLDivElement>(null)
  const [baseBodyHeight, setBaseBodyHeight] = useState<number>(230)
  const [howToFindHeight, setHowToFindHeight] = useState<number>(200)

  useLayoutEffect(() => {
    if (baseBodyRef.current) {
      const h = baseBodyRef.current.scrollHeight
      if (h > 0) {
        setBaseBodyHeight(h)
      }
    }
    if (howToFindInnerRef.current) {
      const h = howToFindInnerRef.current.scrollHeight
      if (h > 0) {
        setHowToFindHeight(h)
      }
    }
  }, [currentPoint, isScheduleOpen])

  const touchStartYRef = useRef(0)
  const touchDeltaYRef = useRef(0)
  const isDraggingRef = useRef(false)
  const [isDragging, setIsDragging] = useState(false)
  const dragStartSnapRef = useRef<PickupSnapState>('base')
  const lastTouchTimeRef = useRef(0)

  const [dragTranslateY, setDragTranslateY] = useState<number | null>(null)
  const [dragBodyMaxHeight, setDragBodyMaxHeight] = useState<number | null>(null)
  const [dragAccordionHeight, setDragAccordionHeight] = useState<number | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation()
    if (e.touches.length !== 1) return
    touchStartYRef.current = e.touches[0].clientY
    touchDeltaYRef.current = 0
    isDraggingRef.current = true
    setIsDragging(true)
    dragStartSnapRef.current = snapState
    lastTouchTimeRef.current = Date.now()
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.stopPropagation()
    if (!isDraggingRef.current) return
    const deltaY = e.touches[0].clientY - touchStartYRef.current
    touchDeltaYRef.current = deltaY
    const startSnap = dragStartSnapRef.current
    const accordionMax = howToFindHeight || 200
    const bodyMax = baseBodyHeight || 230

    if (startSnap === 'base') {
      if (deltaY > 0) {
        if (deltaY <= bodyMax) {
          setDragBodyMaxHeight(Math.max(0, bodyMax - deltaY))
          setDragTranslateY(0)
          setDragAccordionHeight(0)
        } else {
          setDragBodyMaxHeight(0)
          setDragTranslateY(deltaY - bodyMax)
          setDragAccordionHeight(0)
        }
      } else {
        const pullUp = Math.abs(deltaY)
        setDragAccordionHeight(Math.min(accordionMax, pullUp))
        setDragBodyMaxHeight(null)
        setDragTranslateY(0)
      }
    } else if (startSnap === 'expanded') {
      if (deltaY > 0) {
        if (deltaY <= accordionMax) {
          setDragAccordionHeight(accordionMax - deltaY)
          setDragBodyMaxHeight(null)
          setDragTranslateY(0)
        } else if (deltaY <= accordionMax + bodyMax) {
          setDragAccordionHeight(0)
          setDragBodyMaxHeight(Math.max(0, bodyMax - (deltaY - accordionMax)))
          setDragTranslateY(0)
        } else {
          setDragAccordionHeight(0)
          setDragBodyMaxHeight(0)
          setDragTranslateY(deltaY - accordionMax - bodyMax)
        }
      } else {
        setDragAccordionHeight(accordionMax + Math.abs(deltaY) * 0.15)
        setDragBodyMaxHeight(null)
        setDragTranslateY(0)
      }
    } else if (startSnap === 'minimized') {
      if (deltaY < 0) {
        const pullUp = Math.abs(deltaY)
        const footerH = 64
        if (pullUp <= footerH) {
          setDragBodyMaxHeight(0)
          setDragTranslateY(-pullUp)
          setDragAccordionHeight(0)
        } else {
          setDragTranslateY(-footerH)
          setDragBodyMaxHeight(Math.min(bodyMax, pullUp - footerH))
          setDragAccordionHeight(0)
        }
      } else {
        setDragTranslateY(deltaY * 0.2)
        setDragBodyMaxHeight(0)
        setDragAccordionHeight(0)
      }
    }
  }

  const handleTouchEnd = (e?: React.TouchEvent) => {
    e?.stopPropagation()
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    setIsDragging(false)
    const deltaY = touchDeltaYRef.current
    const startSnap = dragStartSnapRef.current
    const accordionMax = howToFindHeight || 200
    const bodyMax = baseBodyHeight || 230

    setDragTranslateY(null)
    setDragBodyMaxHeight(null)
    setDragAccordionHeight(null)
    lastTouchTimeRef.current = Date.now()

    if (Math.abs(deltaY) < 8) {
      if (startSnap === 'minimized') {
        setSnap('base')
      } else if (startSnap === 'base') {
        setSnap('expanded')
      } else if (startSnap === 'expanded') {
        setSnap('base')
      }
      return
    }

    if (startSnap === 'expanded') {
      if (deltaY > accordionMax + bodyMax * 0.4) {
        handleClose()
      } else if (deltaY > 25) {
        setSnap('base')
      } else {
        setSnap('expanded')
      }
    } else if (startSnap === 'base') {
      if (deltaY > 30) {
        handleClose()
      } else if (deltaY < -25) {
        setSnap('expanded')
      } else {
        setSnap('base')
      }
    } else if (startSnap === 'minimized') {
      if (deltaY < -160) {
        setSnap('expanded')
      } else if (deltaY < -20) {
        setSnap('base')
      } else {
        handleClose()
      }
    }
  }

  const handleHandleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (Date.now() - lastTouchTimeRef.current < 450) return

    if (isMinimized) {
      setSnap('base')
    } else if (snapState === 'base') {
      setSnap('expanded')
    } else if (isExpanded) {
      setSnap('base')
    }
  }

  if (!mounted || !isOpen || !currentPoint) return null

  const methodTitle = getPickupMethodTitle(currentPoint, sellerName)
  const isDvig = currentPoint.type === 'dvig' || currentPoint.type === 'seller'
  const isSelectable = currentPoint.selectable !== false
  const actionButtonText = !isSelectable
    ? currentPoint.unavailableReason || 'Недоступно для выбора'
    : isDvig
      ? 'Заберу отсюда'
      : 'Доставить сюда'

  const howToFindDirections =
    currentPoint.howToFind?.directions ||
    (currentPoint.name && currentPoint.name !== methodTitle && currentPoint.name !== currentPoint.address
      ? currentPoint.name
      : '') ||
    'Вход со стороны главной улицы'

  let currentAccordionMaxHeight = isExpanded ? `${howToFindHeight}px` : '0px'
  let currentAccordionOpacity = isExpanded ? 1 : 0

  if (dragAccordionHeight !== null) {
    currentAccordionMaxHeight = `${Math.round(dragAccordionHeight)}px`
    currentAccordionOpacity = Math.min(1, Math.max(0, dragAccordionHeight / (howToFindHeight || 200)))
  }

  const bodyStyle: React.CSSProperties = {}
  if (dragBodyMaxHeight !== null) {
    bodyStyle.maxHeight = `${Math.round(dragBodyMaxHeight)}px`
    if (dragBodyMaxHeight <= 4) {
      bodyStyle.paddingTop = 0
      bodyStyle.paddingBottom = 0
    }
    bodyStyle.transition = 'none'
  }

  const sheetStyle: React.CSSProperties = {}
  if (dragTranslateY !== null) {
    if (isMinimized) {
      sheetStyle.transform = `translate3d(0, calc(100% + ${dragTranslateY}px), 0)`
    } else {
      sheetStyle.transform = `translate3d(0, ${Math.max(0, dragTranslateY)}px, 0)`
    }
    sheetStyle.transition = 'none'
  }

  return createPortal(
    <div
      className={`${styles.pickupSheet} ${isMinimized ? styles.pickupSheetMinimized : ''} ${isExpanded ? styles.pickupSheetExpanded : ''} ${isDragging ? styles.pickupSheetDragging : ''}`}
      style={sheetStyle}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={styles.handleArea}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onClick={handleHandleClick}
      >
        <div className={styles.handleBar} />
      </div>

      <div
        className={styles.sheetBody}
        style={bodyStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div ref={baseBodyRef}>
          <h2 className={styles.title}>{methodTitle}</h2>

          <div className={styles.infoList}>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.3481 17.8059C10.9867 18.1442 10.5037 18.3334 10.0009 18.3334C9.49817 18.3334 9.01517 18.1442 8.65375 17.8059C5.34418 14.6884 0.908967 11.2058 3.07189 6.14974C4.24136 3.41599 7.04862 1.66669 10.0009 1.66669C12.9532 1.66669 15.7605 3.41599 16.93 6.14974C19.0902 11.1994 14.6658 14.6991 11.3481 17.8059Z" stroke="#161C1A" strokeWidth="1.5" />
                  <path d="M12.9173 9.16667C12.9173 10.7775 11.6115 12.0833 10.0007 12.0833C8.38982 12.0833 7.08398 10.7775 7.08398 9.16667C7.08398 7.55583 8.38982 6.25 10.0007 6.25C11.6115 6.25 12.9173 7.55583 12.9173 9.16667Z" stroke="#161C1A" strokeWidth="1.5" />
                </svg>
              </div>
              <div className={styles.infoText}>{formatDisplayAddress(currentPoint.address, currentPoint.city)}</div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 18.3333C9.31817 18.3333 8.66683 18.0581 7.36411 17.5079C4.12137 16.1381 2.5 15.4531 2.5 14.3011C2.5 13.9785 2.5 8.38706 2.5 5.83331M10 18.3333C10.6818 18.3333 11.3332 18.0581 12.6359 17.5079C15.8787 16.1381 17.5 15.4531 17.5 14.3011V5.83331M10 18.3333V9.46231" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M6.93827 8.07617L4.50393 6.89823C3.16797 6.25177 2.5 5.92855 2.5 5.41669C2.5 4.90483 3.16797 4.5816 4.50393 3.93515L6.93827 2.7572C8.44067 2.0302 9.19192 1.66669 10 1.66669C10.8081 1.66669 11.5593 2.03019 13.0617 2.7572L15.4961 3.93515C16.832 4.5816 17.5 4.90483 17.5 5.41669C17.5 5.92855 16.832 6.25177 15.4961 6.89823L13.0617 8.07617C11.5593 8.80319 10.8081 9.16669 10 9.16669C9.19192 9.16669 8.44067 8.80319 6.93827 8.07617Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 10L6.66667 10.8333" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M14.1673 3.33331L5.83398 7.49998" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className={styles.infoText}>{currentPoint.deliveryTime}</div>
            </div>

            <div className={`${styles.scheduleRowWrapper} ${isScheduleOpen ? styles.scheduleRowWrapperOpen : ''}`}>
              <div className={styles.infoRowBetween}>
                <div className={styles.infoRowLeft}>
                  <div className={styles.infoIcon}>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10 18.3333C5.39763 18.3333 1.66699 14.6027 1.66699 10C1.66699 5.39733 5.39763 1.66667 10 1.66667C14.6024 1.66667 18.3333 5.39733 18.3333 10C18.3333 14.6027 14.6024 18.3333 10 18.3333Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M10 5V10H13.3333" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className={styles.infoText}>{currentPoint.statusText || 'Сейчас открыто'}</div>
                </div>

                <button
                  type="button"
                  className={styles.scheduleToggleBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsScheduleOpen((prev) => !prev)
                  }}
                >
                  <span className={styles.scheduleToggleLabel}>График</span>
                  <svg
                    className={`${styles.scheduleChevron} ${isScheduleOpen ? styles.scheduleChevronOpen : ''}`}
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M4.5 7L9 11.5L13.5 7" stroke="#7A8580" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              {isScheduleOpen && (
                <div className={styles.scheduleBody}>
                  <div className={styles.scheduleItem}>
                    <span className={styles.scheduleDay}>Будни</span>
                    <svg className={styles.scheduleDots} height="10" preserveAspectRatio="none">
                      <line x1="0" y1="9.5" x2="100%" y2="9.5" stroke="#7A8580" strokeWidth="0.5" strokeDasharray="1 2" strokeLinecap="round" />
                    </svg>
                    <span className={styles.scheduleTime}>{currentPoint.schedule.weekdays}</span>
                  </div>
                  <div className={styles.scheduleItem}>
                    <span className={styles.scheduleDay}>Суббота</span>
                    <svg className={styles.scheduleDots} height="10" preserveAspectRatio="none">
                      <line x1="0" y1="9.5" x2="100%" y2="9.5" stroke="#7A8580" strokeWidth="0.5" strokeDasharray="1 2" strokeLinecap="round" />
                    </svg>
                    <span className={styles.scheduleTime}>{currentPoint.schedule.saturday}</span>
                  </div>
                  <div className={styles.scheduleItem}>
                    <span className={styles.scheduleDay}>Воскресенье</span>
                    <svg className={styles.scheduleDots} height="10" preserveAspectRatio="none">
                      <line x1="0" y1="9.5" x2="100%" y2="9.5" stroke="#7A8580" strokeWidth="0.5" strokeDasharray="1 2" strokeLinecap="round" />
                    </svg>
                    <span className={styles.scheduleTime}>{currentPoint.schedule.sunday}</span>
                  </div>
                </div>
              )}
            </div>

            {currentPoint.storageDays && (
              <div className={styles.infoRow}>
                <div className={styles.infoIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3.33398 2.5H16.6673" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.58398 2.5V4.19199C4.58398 5.22689 5.06467 6.20308 5.88495 6.83407L10.0007 10L14.1163 6.83407C14.9367 6.20309 15.4173 5.22689 15.4173 4.19199V2.5" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.58398 17.5V15.808C4.58398 14.7731 5.06467 13.7969 5.88495 13.1659L10.0007 10L14.1163 13.1659C14.9367 13.7969 15.4173 14.7731 15.4173 15.808V17.5" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.33398 17.5H16.6673" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className={styles.infoText}>
                  {`Срок хранения — ${currentPoint.storageDays} ${
                    currentPoint.storageDays === 1 ? 'день' : currentPoint.storageDays < 5 ? 'дня' : 'дней'
                  }`}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className={styles.howToFindSection}
          style={{
            maxHeight: currentAccordionMaxHeight,
            opacity: currentAccordionOpacity,
            pointerEvents: isExpanded ? 'auto' : 'none',
            transition: isDragging
              ? 'none'
              : 'max-height 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div ref={howToFindInnerRef} className={styles.howToFindInner}>
            <h3 className={styles.howToFindTitle}>Как добраться</h3>
            <div className={styles.directionsRow}>
              <div className={styles.infoIcon}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 6.66669C16.3807 6.66669 17.5 5.5474 17.5 4.16669C17.5 2.78598 16.3807 1.66669 15 1.66669C13.6193 1.66669 12.5 2.78598 12.5 4.16669C12.5 5.5474 13.6193 6.66669 15 6.66669Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 18.3333C6.38071 18.3333 7.5 17.214 7.5 15.8333C7.5 14.4526 6.38071 13.3333 5 13.3333C3.61929 13.3333 2.5 14.4526 2.5 15.8333C2.5 17.214 3.61929 18.3333 5 18.3333Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9.99935 4.16669H7.08268C5.47185 4.16669 4.16602 5.47252 4.16602 7.08335C4.16602 8.69419 5.47185 10 7.08268 10H12.916C14.5268 10 15.8327 11.3059 15.8327 12.9167C15.8327 14.5275 14.5268 15.8334 12.916 15.8334H9.99935" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className={styles.infoText}>{howToFindDirections}</div>
            </div>

            {currentPoint.howToFind?.photos && currentPoint.howToFind.photos.length > 0 && (
              <div
                className={styles.photosScroll}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
              >
                {currentPoint.howToFind.photos.map((url, idx) => (
                  <div key={idx} className={styles.photoThumbnail}>
                    <Image
                      src={url}
                      alt={`Фото входа ${idx + 1}`}
                      width={120}
                      height={120}
                      className={styles.photoImage}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.sheetFooter}>
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => {
            if (isSelectable && !isSubmitting) {
              setIsSubmitting(true)
              onSelectPoint(currentPoint)
            }
          }}
          disabled={!isSelectable || isSubmitting}
          style={!isSelectable ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
        >
          {isSubmitting ? 'Переход к оформлению...' : actionButtonText}
        </button>
      </div>
    </div>,
    document.body
  )
}

export default PickupBottomSheet
