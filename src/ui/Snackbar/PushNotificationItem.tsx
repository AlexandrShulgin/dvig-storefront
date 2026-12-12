'use client'

import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Image from 'next/image'
import styles from './Snackbar.module.css'
import { useSnackbarStore, PushMessage } from '@/store/snackbarStore'

interface PushNotificationItemProps {
  push: PushMessage
}

const PushNotificationItem: React.FC<PushNotificationItemProps> = ({ push }) => {
  const router = useRouter()
  const pathname = usePathname() || ''
  const dismissPushMessage = useSnackbarStore((state) => state.dismissPushMessage)
  const [isClosing, setIsClosing] = useState(false)
  const [touchOffset, setTouchOffset] = useState<number | null>(null)

  const startYRef = useRef<number | null>(null)
  const isDraggingRef = useRef(false)

  const isExcludedPage = useMemo(() => {
    if (pathname.includes('/checkout')) return true
    if (pathname === `/chat/${push.chatId}`) return true
    return false
  }, [pathname, push.chatId])

  const handleClose = useCallback(() => {
    setIsClosing(true)
    setTimeout(() => {
      dismissPushMessage()
    }, 320)
  }, [dismissPushMessage])

  useEffect(() => {
    if (isExcludedPage) return

    setIsClosing(false)
    setTouchOffset(null)
    const timer = setTimeout(() => {
      handleClose()
    }, 3500)

    return () => clearTimeout(timer)
  }, [push.id, push.text, isExcludedPage, handleClose])

  if (isExcludedPage) {
    return null
  }

  const handleClick = (e: React.MouseEvent) => {
    if (isDraggingRef.current) return
    e.stopPropagation()
    handleClose()
    if (push.onClick) {
      push.onClick()
    } else {
      router.push(`/chat/${push.chatId}`)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY
    isDraggingRef.current = false
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return
    const currentY = e.touches[0].clientY
    const deltaY = currentY - startYRef.current

    if (deltaY < 0) {
      setTouchOffset(deltaY)
      if (Math.abs(deltaY) > 8) {
        isDraggingRef.current = true
      }
    } else {
      setTouchOffset(deltaY * 0.2)
    }
  }

  const handleTouchEnd = () => {
    if (touchOffset !== null && touchOffset < -24) {
      handleClose()
    } else {
      setTouchOffset(null)
    }
    startYRef.current = null
    setTimeout(() => {
      isDraggingRef.current = false
    }, 50)
  }

  const isLongMessage = push.text.length > 35 || push.text.includes('\n')

  const customStyle: React.CSSProperties = touchOffset !== null ? {
    transform: `translate3d(0, ${touchOffset}px, 0) scale(${Math.max(0.85, 1 + touchOffset / 300)})`,
    opacity: Math.max(0.2, 1 + touchOffset / 100),
    transition: 'none'
  } : {}

  return (
    <div
      className={`${styles.pushContainer} ${
        isLongMessage ? styles.pushContainerLong : styles.pushContainerShort
      } ${isClosing ? styles.pushOut : styles.pushIn}`}
      style={customStyle}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="button"
      tabIndex={0}
    >
      <div className={styles.pushAvatarWrapper}>
        {push.avatar ? (
          <Image
            src={push.avatar}
            alt={push.senderName}
            width={46}
            height={46}
            className={styles.pushAvatarImg}
          />
        ) : (
          <Image
            src="/assets/imgs/profile-avatar.png"
            alt={push.senderName}
            width={46}
            height={46}
            className={styles.pushAvatarImg}
          />
        )}
      </div>

      <div className={styles.pushContent}>
        <span className={styles.pushSenderName}>{push.senderName}</span>
        <span className={styles.pushMessageText}>{push.text}</span>
      </div>
    </div>
  )
}

export default PushNotificationItem
