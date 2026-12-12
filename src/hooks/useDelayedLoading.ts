import { useState, useEffect } from 'react'

export const useDelayedLoading = (isLoading: boolean, delay: number = 500, isTyping: boolean = false) => {
  const [showSpinner, setShowSpinner] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout

    if (isLoading && !isTyping) {
      timer = setTimeout(() => {
        setShowSpinner(true)
      }, delay)
    } else {
      setTimeout(() => setShowSpinner(false), 0)
    }

    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [isLoading, delay, isTyping])

  return showSpinner
}
