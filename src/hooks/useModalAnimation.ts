'use client'

import { useEffect, useState } from 'react'

export function useModalAnimation(isOpen: boolean, exitDuration = 250) {
  const [isRendered, setIsRendered] = useState(isOpen)
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true)
      setIsClosing(false)
    } else if (isRendered) {
      setIsClosing(true)
      const timer = setTimeout(() => {
        setIsRendered(false)
        setIsClosing(false)
      }, exitDuration)
      return () => clearTimeout(timer)
    }
  }, [isOpen, exitDuration, isRendered])

  return { isRendered, isClosing }
}
