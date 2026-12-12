import React, { useRef, useEffect, useState } from 'react'
import Image from 'next/image'
import styles from './Message.module.css'
import ChatReadIcon from '@/ui/icons/Chat/ChatReadIcon'

export interface QuoteInfo {
  name: string;
  text: string;
  image?: string;
}

interface MessageProps {
  message: string,
  fromMe: boolean,
  time: string,
  hasReaden?: boolean,
  quote?: QuoteInfo,
  onLongPress?: () => void,
}

const Message = ({ message, fromMe, time, hasReaden, quote, onLongPress }: MessageProps) => {
  const [isMultiLine, setIsMultiLine] = useState(false)
  const textRef = useRef<HTMLParagraphElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (textRef.current) {
      setIsMultiLine(textRef.current.clientHeight > 30)
      if (quote) {
        setIsMultiLine(true)
      }
    }
  }, [message, quote])

  const handleTouchStart = () => {
    if (onLongPress) {
      timerRef.current = setTimeout(() => {
        onLongPress();
      }, 500);
    }
  }

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  return (
    <div
      className={`${fromMe ? styles.messageFromMe : styles.messageToMe} ${isMultiLine ? styles.multiline : ''}`.trim()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
    >
      <div className={styles.messageContent}>
        <div className={styles.contentWrapper}>
          {quote && (
            <div className={styles.quoteBlock}>
              {quote.image && <Image src={quote.image} className={styles.quoteImage} alt="Quote thumbnail" width={40} height={40} unoptimized />}
              <div className={styles.quoteInfo}>
                <span className={styles.quoteName}>{quote.name}</span>
                <span className={styles.quoteText}>{quote.text}</span>
              </div>
            </div>
          )}
          <p ref={textRef} className={styles.messageText}>{message}</p>
        </div>
        <div className={styles.messageFooter}>
          {fromMe && <ChatReadIcon color={hasReaden ? '#007aff' : '#72859c'} />}
          <span className={styles.messageTime}>{time}</span>
        </div>
      </div>
    </div>
  )
}

export default Message