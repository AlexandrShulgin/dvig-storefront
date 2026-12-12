'use client'

import React, { useEffect, useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import styles from './BottomSheet.module.css'

export interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  type?: 'default' | 'small'
  showHandle?: boolean
  className?: string
  overlayClassName?: string
  contentClassName?: string
  closeOnOverlayClick?: boolean
  zIndex?: number
  maxHeight?: string
  style?: React.CSSProperties
  ariaLabel?: string
  rawContent?: boolean
  interactiveBackground?: boolean
  disableSwipeDownClose?: boolean
  footer?: React.ReactNode
  footerClassName?: string
  scrollToTopOnClose?: boolean
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  children,
  type = 'default',
  showHandle = true,
  className = '',
  overlayClassName = '',
  contentClassName = '',
  closeOnOverlayClick = true,
  zIndex,
  maxHeight,
  style,
  ariaLabel = 'Диалоговое окно',
  rawContent = false,
  interactiveBackground = false,
  disableSwipeDownClose = false,
  footer,
  footerClassName = '',
  scrollToTopOnClose = false,
}) => {
  const [mounted, setMounted] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [shouldRender, setShouldRender] = useState(isOpen)
  const prevIsOpen = useRef(isOpen)
  const isClosingRef = useRef(false)

  const bodyRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const touchStartYRef = useRef(0)
  const touchStartXRef = useRef(0)
  const touchStartTimeRef = useRef(0)
  const currentDeltaYRef = useRef(0)
  const isTrackingRef = useRef(false)
  const isDraggingRef = useRef(false)
  const dragOccurredRef = useRef(false)
  const isFooterDragRef = useRef(false)
  const dragBodyHeightRef = useRef(0)
  const dragSheetHeightRef = useRef(0)
  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const rafId = useRef<number | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isSmall = type === 'small'
  const hasButton = Boolean(footer)

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setIsClosing(true)

    const bodyEl = bodyRef.current
    const sheetEl = sheetRef.current
    const currentBodyH = bodyEl ? bodyEl.offsetHeight : 0
    const currentSheetH = sheetEl ? sheetEl.offsetHeight : 0
    const footerH = Math.max(0, currentSheetH - currentBodyH)

    if (sheetEl) {
      sheetEl.style.animation = 'none'
    }

    if (!isSmall && hasButton && bodyEl && sheetEl) {
      if (isFooterDragRef.current) {
        sheetEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1) 0s'
        sheetEl.style.transform = 'translate3d(0, 100%, 0)'
      } else {
        const alreadyCollapsed = currentBodyH <= 2
        if (!alreadyCollapsed) {
          bodyEl.style.transition = 'max-height 0.18s cubic-bezier(0.16, 1, 0.3, 1) 0s'
          bodyEl.style.maxHeight = `${currentBodyH}px`
          void bodyEl.offsetHeight
          bodyEl.style.maxHeight = '0px'
          bodyEl.style.overflow = 'hidden'

          sheetEl.style.transition = 'height 0.18s cubic-bezier(0.16, 1, 0.3, 1) 0s, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1) 0.16s'
          sheetEl.style.height = `${currentSheetH}px`
          void sheetEl.offsetHeight
          sheetEl.style.height = `${footerH}px`

          sheetEl.style.transform = 'translate3d(0, 100%, 0)'
        } else {
          sheetEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1) 0s'
          sheetEl.style.transform = 'translate3d(0, 100%, 0)'
        }
      }
    } else if (sheetEl) {
      sheetEl.style.transition = 'transform 0.24s cubic-bezier(0.16, 1, 0.3, 1) 0s'
      sheetEl.style.transform = 'translate3d(0, 100%, 0)'
    }

    const duration = (!isSmall && hasButton) ? 380 : 250
    setTimeout(() => {
      onClose()
      setShouldRender(false)
      setIsClosing(false)
      isClosingRef.current = false
      isFooterDragRef.current = false
      if (bodyEl) {
        bodyEl.style.maxHeight = ''
        bodyEl.style.overflow = ''
        bodyEl.style.transition = ''
      }
      if (sheetEl) {
        sheetEl.style.height = ''
        sheetEl.style.transform = ''
        sheetEl.style.transition = ''
      }
    }, duration)
  }, [hasButton, isSmall, onClose])

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      setIsClosing(false)
      isClosingRef.current = false
      isFooterDragRef.current = false
      if (bodyRef.current) {
        bodyRef.current.style.maxHeight = ''
        bodyRef.current.style.overflow = ''
        bodyRef.current.style.transition = ''
      }
      if (sheetRef.current) {
        sheetRef.current.style.height = ''
        sheetRef.current.style.transform = ''
        sheetRef.current.style.transition = ''
      }
    } else if (prevIsOpen.current && !isOpen && !isClosingRef.current) {
      handleClose()
    }
    prevIsOpen.current = isOpen
  }, [isOpen, handleClose])

  useEffect(() => {
    if (!shouldRender || interactiveBackground) return

    const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop
    const origBodyStyle = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
    }
    const origHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.width = '100%'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = origBodyStyle.overflow
      document.body.style.position = origBodyStyle.position
      document.body.style.top = origBodyStyle.top
      document.body.style.left = origBodyStyle.left
      document.body.style.right = origBodyStyle.right
      document.body.style.width = origBodyStyle.width
      document.documentElement.style.overflow = origHtmlOverflow

      if (scrollToTopOnClose) {
        window.scrollTo(0, 0)
      } else {
        window.scrollTo(0, scrollY)
      }
    }
  }, [shouldRender, interactiveBackground, scrollToTopOnClose])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shouldRender && !isClosing) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shouldRender, isClosing, handleClose])

  useEffect(() => {
    const el = sheetRef.current
    if (!el || !shouldRender || disableSwipeDownClose) return

    const startDrag = (clientY: number, clientX: number, target: HTMLElement | null) => {
      if (isClosingRef.current) return
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.closest('input, textarea, [data-no-drag]'))
      ) {
        return
      }

      touchStartYRef.current = clientY
      touchStartXRef.current = clientX
      touchStartTimeRef.current = Date.now()
      currentDeltaYRef.current = 0
      isTrackingRef.current = true
      isDraggingRef.current = false
      dragOccurredRef.current = false
      scrollContainerRef.current = null

      const isFooter = Boolean(footerRef.current && target && footerRef.current.contains(target))
      isFooterDragRef.current = isFooter

      const bodyEl = bodyRef.current
      const sheetEl = sheetRef.current
      dragBodyHeightRef.current = bodyEl ? bodyEl.offsetHeight : 0
      dragSheetHeightRef.current = sheetEl ? sheetEl.offsetHeight : 0

      if (sheetEl) {
        sheetEl.style.animation = 'none'
      }

      if (target && el) {
        let curr: HTMLElement | null = target
        while (curr && curr !== el) {
          const style = window.getComputedStyle(curr)
          if (
            (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
            curr.scrollHeight > curr.clientHeight + 4
          ) {
            scrollContainerRef.current = curr
            break
          }
          curr = curr.parentElement
        }
      }
    }

    const moveDrag = (clientY: number, clientX: number, e?: Event) => {
      if (!isTrackingRef.current || isClosingRef.current) return

      const deltaY = clientY - touchStartYRef.current
      const deltaX = clientX - touchStartXRef.current

      if (!isDraggingRef.current) {
        if (Math.abs(deltaX) > Math.abs(deltaY) && deltaY < 8) {
          return
        }
        if (scrollContainerRef.current) {
          if (scrollContainerRef.current.scrollTop > 0) return
          if (deltaY < 0) return
        }
        const minDragDistance = isFooterDragRef.current ? 12 : 8
        if (Math.abs(deltaY) > minDragDistance) {
          isDraggingRef.current = true
          dragOccurredRef.current = true
        } else {
          return
        }
      }

      if (e && e.cancelable && deltaY > 0) {
        e.preventDefault()
      }

      currentDeltaYRef.current = deltaY

      if (rafId.current === null) {
        rafId.current = requestAnimationFrame(() => {
          const bodyEl = bodyRef.current
          const sheetEl = sheetRef.current
          if (!sheetEl || !isTrackingRef.current) {
            rafId.current = null
            return
          }

          const currentY = currentDeltaYRef.current
          const bodyMax = dragBodyHeightRef.current || (bodyEl ? bodyEl.offsetHeight : 150)
          const sheetMax = dragSheetHeightRef.current || (sheetEl ? sheetEl.offsetHeight : 200)
          const footerH = Math.max(0, sheetMax - bodyMax)

          if (isSmall || isFooterDragRef.current) {
            sheetEl.style.transition = 'none'
            if (currentY > 0) {
              sheetEl.style.transform = `translate3d(0, ${currentY}px, 0)`
            } else {
              sheetEl.style.transform = `translate3d(0, ${currentY * 0.15}px, 0)`
            }
          } else if (hasButton && bodyEl && sheetEl) {
            if (currentY > 0) {
              if (currentY <= bodyMax) {
                const newBodyH = Math.max(0, bodyMax - currentY)
                bodyEl.style.transition = 'none'
                bodyEl.style.maxHeight = `${newBodyH}px`
                bodyEl.style.overflow = 'hidden'
                sheetEl.style.transition = 'none'
                sheetEl.style.height = `${footerH + newBodyH}px`
                sheetEl.style.transform = 'translate3d(0, 0, 0)'
              } else {
                bodyEl.style.transition = 'none'
                bodyEl.style.maxHeight = '0px'
                bodyEl.style.overflow = 'hidden'
                sheetEl.style.transition = 'none'
                sheetEl.style.height = `${footerH}px`
                sheetEl.style.transform = `translate3d(0, ${currentY - bodyMax}px, 0)`
              }
            } else {
              bodyEl.style.transition = 'none'
              bodyEl.style.maxHeight = ''
              sheetEl.style.transition = 'none'
              sheetEl.style.height = ''
              sheetEl.style.transform = `translate3d(0, ${currentY * 0.15}px, 0)`
            }
          } else if (sheetEl) {
            sheetEl.style.transition = 'none'
            if (currentY > 0) {
              sheetEl.style.transform = `translate3d(0, ${currentY}px, 0)`
            } else {
              sheetEl.style.transform = `translate3d(0, ${currentY * 0.15}px, 0)`
            }
          }
          rafId.current = null
        })
      }
    }

    const endDrag = () => {
      if (!isTrackingRef.current) return
      isTrackingRef.current = false
      const wasDragging = isDraggingRef.current
      isDraggingRef.current = false

      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }

      if (!wasDragging || isClosingRef.current) {
        dragOccurredRef.current = false
        return
      }

      const deltaY = currentDeltaYRef.current
      const bodyEl = bodyRef.current
      const sheetEl = sheetRef.current
      const elapsed = Math.max(1, Date.now() - touchStartTimeRef.current)
      const velocity = deltaY / elapsed
      const isFlickDown = deltaY > 15 && velocity > 0.2

      if (isSmall) {
        if (deltaY > 25 || isFlickDown) {
          handleClose()
        } else {
          dragOccurredRef.current = false
          if (sheetEl) {
            sheetEl.style.transition = 'transform 0.20s cubic-bezier(0.16, 1, 0.3, 1)'
            sheetEl.style.transform = 'translate3d(0, 0, 0)'
          }
          setTimeout(() => {
            if (!isClosingRef.current && sheetEl) {
              sheetEl.style.transform = ''
              sheetEl.style.transition = ''
            }
          }, 200)
        }
        return
      }

      const bodyMax = dragBodyHeightRef.current || (bodyEl ? bodyEl.offsetHeight : 150)
      const sheetMax = dragSheetHeightRef.current || (sheetEl ? sheetEl.offsetHeight : 200)
      const threshold = hasButton ? Math.min(45, Math.max(25, bodyMax * 0.3)) : 40

      if (deltaY > threshold || isFlickDown) {
        handleClose()
      } else {
        dragOccurredRef.current = false
        if (bodyEl) {
          bodyEl.style.transition = 'max-height 0.20s cubic-bezier(0.16, 1, 0.3, 1)'
          bodyEl.style.maxHeight = `${bodyMax}px`
        }
        if (sheetEl) {
          sheetEl.style.transition = 'height 0.20s cubic-bezier(0.16, 1, 0.3, 1), transform 0.20s cubic-bezier(0.16, 1, 0.3, 1)'
          sheetEl.style.height = `${sheetMax}px`
          sheetEl.style.transform = ''
        }
        setTimeout(() => {
          if (!isClosingRef.current) {
            isFooterDragRef.current = false
            if (bodyEl) {
              bodyEl.style.maxHeight = ''
              bodyEl.style.overflow = ''
              bodyEl.style.transition = ''
            }
            if (sheetEl) {
              sheetEl.style.height = ''
              sheetEl.style.transform = ''
              sheetEl.style.transition = ''
            }
          }
        }, 200)
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (e.button !== 0) return
      startDrag(e.clientY, e.clientX, e.target as HTMLElement | null)
      if (isTrackingRef.current) {
        try {
          el.setPointerCapture(e.pointerId)
        } catch (_) {}
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      moveDrag(e.clientY, e.clientX)
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      try {
        el.releasePointerCapture(e.pointerId)
      } catch (_) {}
      endDrag()
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      startDrag(e.touches[0].clientY, e.touches[0].clientX, e.target as HTMLElement | null)
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      moveDrag(e.touches[0].clientY, e.touches[0].clientX, e)
    }

    const onTouchEnd = () => {
      endDrag()
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchEnd, { passive: true })

    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)

      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [mounted, shouldRender, disableSwipeDownClose, hasButton, isSmall, handleClose])

  if (!mounted || !shouldRender) return null

  return createPortal(
    <div
      ref={overlayRef}
      className={`${styles.overlay} ${interactiveBackground ? styles.overlayInteractive : ''} ${isClosing ? styles.overlayClosing : ''} ${overlayClassName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && closeOnOverlayClick && !interactiveBackground) {
          handleClose()
        }
      }}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault()
        }
      }}
      role="dialog"
      aria-modal={!interactiveBackground}
      aria-label={ariaLabel}
      style={zIndex ? { zIndex } : undefined}
    >
      <div
        ref={sheetRef}
        className={`${styles.sheet} ${className}`}
        style={{
          ...(maxHeight ? { maxHeight } : {}),
          ...style,
        }}
        onClick={(e) => e.stopPropagation()}
        onClickCapture={(e) => {
          if (dragOccurredRef.current) {
            e.preventDefault()
            e.stopPropagation()
            dragOccurredRef.current = false
          }
        }}
      >
        {showHandle && (
          <div className={styles.handleArea}>
            <div className={styles.handleBar} />
          </div>
        )}

        <div ref={bodyRef} className={styles.sheetBody}>
          {rawContent ? (
            children
          ) : (
            <div
              className={`${styles.content} ${hasButton ? styles.contentWithFooter : ''} ${contentClassName}`}
            >
              {children}
            </div>
          )}
        </div>

        {footer && (
          <div ref={footerRef} className={`${styles.sheetFooter} ${footerClassName}`}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export default BottomSheet
