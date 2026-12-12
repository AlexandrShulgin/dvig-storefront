import { useRef, useEffect } from 'react'

export function useDragScroll<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let isDown = false
    let startX = 0
    let scrollLeft = 0
    let isDragging = false

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      isDown = true
      isDragging = false
      startX = e.pageX - el.offsetLeft
      scrollLeft = el.scrollLeft
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return
      const x = e.pageX - el.offsetLeft
      const walk = (x - startX) * 1.2
      if (Math.abs(walk) > 4) {
        if (!isDragging) {
          isDragging = true
        }
        e.preventDefault()
      }
      el.scrollLeft = scrollLeft - walk
    }

    const handleMouseUp = () => {
      if (!isDown) return
      isDown = false
      if (isDragging) {
        const captureClick = (clickEvent: MouseEvent) => {
          clickEvent.stopPropagation()
          clickEvent.preventDefault()
          window.removeEventListener('click', captureClick, true)
        }
        window.addEventListener('click', captureClick, true)
        setTimeout(() => {
          window.removeEventListener('click', captureClick, true)
        }, 100)
      }
      isDragging = false
    }

    const handleMouseLeave = () => {
      isDown = false
      isDragging = false
    }

    el.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    el.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      el.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return ref
}
