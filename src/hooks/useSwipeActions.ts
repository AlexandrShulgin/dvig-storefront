'use client'

import { useRef, useEffect, useCallback } from 'react'

export interface UseSwipeActionsOptions {
  actionWidth?: number
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  direction?: 'left' | 'right'
  threshold?: number
}

export function useSwipeActions<T extends HTMLElement = HTMLDivElement>({
  actionWidth = 172,
  isOpen,
  onOpenChange,
}: UseSwipeActionsOptions) {
  const elementRef = useRef<T>(null)
  const isDraggingRef = useRef(false)
  const isInteractingRef = useRef(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const scrollSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen

  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange

  useEffect(() => {
    const el = elementRef.current
    if (!el || isInteractingRef.current) return

    const maxScroll = el.scrollWidth - el.clientWidth
    const targetLeft = isOpen ? (maxScroll > 0 ? maxScroll : actionWidth) : 0

    if (Math.abs(el.scrollLeft - targetLeft) > 10) {
      el.scrollTo({ left: targetLeft, behavior: 'smooth' })
    }
  }, [isOpen, actionWidth])

  const handleScroll = useCallback((e: React.UIEvent<T>) => {
    const el = e.currentTarget

    if (scrollSettleTimerRef.current) {
      clearTimeout(scrollSettleTimerRef.current)
    }

    scrollSettleTimerRef.current = setTimeout(() => {
      const maxScroll = el.scrollWidth - el.clientWidth
      if (maxScroll <= 0) return

      const isNowOpen = el.scrollLeft > maxScroll * 0.5
      if (isNowOpen !== isOpenRef.current) {
        isOpenRef.current = isNowOpen
        onOpenChangeRef.current(isNowOpen)
      }
    }, 60)
  }, [])

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    isInteractingRef.current = true
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    isDraggingRef.current = false
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return
    const touch = e.touches[0]
    const dx = Math.abs(touch.clientX - touchStartRef.current.x)
    const dy = Math.abs(touch.clientY - touchStartRef.current.y)
    if (dx > 8 || dy > 8) {
      isDraggingRef.current = true
    }
  }, [])

  const handleTouchEnd = useCallback(() => {
    isInteractingRef.current = false
    setTimeout(() => {
      isDraggingRef.current = false
    }, 200)
  }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return
    const el = elementRef.current
    if (!el) return

    const target = e.target as HTMLElement
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('[data-swipe-actions]') ||
      target.closest('[data-no-swipe]')
    ) {
      return
    }

    isInteractingRef.current = true
    const startX = e.clientX
    const startScrollLeft = el.scrollLeft
    let hasMoved = false

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX
      if (Math.abs(dx) > 5) {
        hasMoved = true
        isDraggingRef.current = true
        el.scrollLeft = startScrollLeft - dx
      }
    }

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      isInteractingRef.current = false

      if (hasMoved) {
        const maxScroll = el.scrollWidth - el.clientWidth
        const targetLeft = el.scrollLeft > maxScroll * 0.5 ? maxScroll : 0
        el.scrollTo({ left: targetLeft, behavior: 'smooth' })
        setTimeout(() => {
          isDraggingRef.current = false
        }, 150)
      }
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }, [])

  const handleItemClick = useCallback(
    (e: React.MouseEvent, defaultClick?: () => void) => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        e.preventDefault()
        e.stopPropagation()
        return
      }

      defaultClick?.()
    },
    []
  )

  const close = useCallback((onClosed?: () => void) => {
    const el = elementRef.current
    if (el) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
    }
    isOpenRef.current = false
    onOpenChangeRef.current(false)
    if (onClosed) {
      setTimeout(onClosed, el ? 280 : 0)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (scrollSettleTimerRef.current) {
        clearTimeout(scrollSettleTimerRef.current)
      }
    }
  }, [])

  return {
    ref: elementRef,
    handleScroll,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleItemClick,
    close,
  }
}
