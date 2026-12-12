import React, { useRef } from 'react'
import styles from './PartAttach.module.css'
import ChatReadIcon from '@/ui/icons/Chat/ChatReadIcon'

interface MessageProps {
  part: string,
  price: string,
  fromMe: boolean,
  time: string,
  hasReaden?: boolean,
  onLongPress?: () => void,
}

const PartAttach = ({ part, price, fromMe, time, hasReaden, onLongPress }: MessageProps) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = () => {
    if (onLongPress) {
      timerRef.current = setTimeout(() => {
        onLongPress();
      }, 500);
    }
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div
      className={`${fromMe ? `${styles.messageFromMe} ${styles.multiline}` : `${styles.messageToMe} ${styles.multiline}`}`.trim()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
    >
      <div className={styles.messageContent}>
        <div className={styles.img}></div>
        <div className={styles.info}>
          <p className={styles.part}>{part}</p>
          <p className={styles.price}>{price}</p>
        </div>
        <div className={styles.messageFooter}>
          {fromMe && <ChatReadIcon color={hasReaden ? '#007aff' : '#72859c'} />}
          <span className={styles.messageTime}>{time}</span>
        </div>
      </div>
    </div>
  )
}

export default PartAttach