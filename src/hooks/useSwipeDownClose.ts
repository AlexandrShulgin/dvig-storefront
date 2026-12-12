'use client'

import { useRef, useCallback, useEffect } from 'react'

interface UseSwipeDownCloseOptions {
  onClose: () => void
  threshold?: number
  isOpen?: boolean
  onClosingStart?: () => void
}

export function useSwipeDownClose<T extends HTMLElement = HTMLDivElement>({
  onClose,
  threshold = 70,
  isOpen = true,
  onClosingStart,
}: UseSwipeDownCloseOptions) {
  const sheetRef = useRef<T>(null)
  const startY = useRef<number>(0)
  const startX = useRef<number>(0)
  const currentY = useRef<number>(0)
  const isScrollLockedRef = useRef(false)
  const isClosingRef = useRef(false)
  const isTrackingRef = useRef(false)
  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const rafId = useRef<number | null>(null)

  useEffect(() => {
    if (isOpen) {
      isClosingRef.current = false
      if (sheetRef.current) {
        sheetRef.current.style.transform = ''
        sheetRef.current.style.transition = ''
      }
    }
  }, [isOpen])

  const closeWithAnimation = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    onClosingStart?.()

    if (sheetRef.current) {
      sheetRef.current.style.transition = 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)'
      sheetRef.current.style.transform = 'translate3d(0, 100%, 0)'
    }

    setTimeout(() => {
      onClose()
      if (sheetRef.current) {
        sheetRef.current.style.transform = ''
        sheetRef.current.style.transition = ''
      }
      isClosingRef.current = false
    }, 300)
  }, [onClose, onClosingStart])

  useEffect(() => {
    const el = sheetRef.current
    if (!el || !isOpen) return

    const onNativeTouchStart = (e: TouchEvent) => {
      if (isClosingRef.current || e.touches.length !== 1) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return
      }

      const touch = e.touches[0]
      startY.current = touch.clientY
      startX.current = touch.clientX
      currentY.current = 0
      isTrackingRef.current = true
      isScrollLockedRef.current = false
      scrollContainerRef.current = null

      if (target && el) {
        let curr: HTMLElement | null = target
        while (curr && curr !== el) {
          const style = window.getComputedStyle(curr)
          if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && curr.scrollHeight > curr.clientHeight + 4) {
            scrollContainerRef.current = curr
            break
          }
          curr = curr.parentElement
        }
      }
    }

    const onNativeTouchMove = (e: TouchEvent) => {
      if (!isTrackingRef.current || isClosingRef.current) return

      const touch = e.touches[0]
      const deltaY = touch.clientY - startY.current
      const deltaX = touch.clientX - startX.current

      if (Math.abs(deltaX) > Math.abs(deltaY) && deltaY < 12) {
        return
      }

      if (scrollContainerRef.current) {
        if (scrollContainerRef.current.scrollTop > 0) {
          return
        }
        if (deltaY < 0) {
          return
        }
      }

      if (deltaY > 0) {
        if (e.cancelable) e.preventDefault()
        currentY.current = deltaY

        if (rafId.current === null) {
          rafId.current = requestAnimationFrame(() => {
            if (el && isTrackingRef.current) {
              el.style.transition = 'none'
              el.style.transform = `translate3d(0, ${currentY.current}px, 0)`
            }
            rafId.current = null
          })
        }
      }
    }

    const onNativeTouchEnd = () => {
      if (!isTrackingRef.current) return
      isTrackingRef.current = false

      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }

      if (isClosingRef.current) return

      if (currentY.current > threshold) {
        closeWithAnimation()
      } else {
        if (el) {
          el.style.transition = 'transform 0.28s cubic-bezier(0.2, 0.9, 0.3, 1)'
          el.style.transform = ''
        }
      }
      currentY.current = 0
    }

    el.addEventListener('touchstart', onNativeTouchStart, { passive: true })
    el.addEventListener('touchmove', onNativeTouchMove, { passive: false })
    el.addEventListener('touchend', onNativeTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onNativeTouchEnd, { passive: true })

    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }
      el.removeEventListener('touchstart', onNativeTouchStart)
      el.removeEventListener('touchmove', onNativeTouchMove)
      el.removeEventListener('touchend', onNativeTouchEnd)
      el.removeEventListener('touchcancel', onNativeTouchEnd)
    }
  }, [isOpen, threshold, closeWithAnimation])

  return {
    sheetRef,
    isDragging: false,
    closeWithAnimation,
    handleTouchStart: () => {},
    handleTouchMove: () => {},
    handleTouchEnd: () => {},
    swipeHandlers: {},
  }
}
