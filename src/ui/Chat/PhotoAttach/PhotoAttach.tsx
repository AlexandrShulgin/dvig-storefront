import React, { useRef } from 'react';
import Image from 'next/image';
import styles from './PhotoAttach.module.css';
import ChatReadIcon from '@/ui/icons/Chat/ChatReadIcon';

interface PhotoAttachProps {
  message?: string;
  fromMe: boolean;
  time: string;
  hasReaden?: boolean;
  onLongPress?: () => void;
}

const PhotoAttach = ({ message, fromMe, time, hasReaden, onLongPress }: PhotoAttachProps) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const imageUrl = message && message.startsWith('http')
    ? message
    : 'https://images.unsplash.com/photo-1542044896530-05d3c054e27f?q=80&w=288&h=288&auto=format&fit=crop';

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
      className={`${styles.attachContainer} ${fromMe ? styles.fromMe : styles.toMe}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
    >
      <Image src={imageUrl} alt="Photo attachment" className={styles.media} width={288} height={288} unoptimized />
      <div className={styles.overlay}>
        <div className={styles.footer}>
          {fromMe && <ChatReadIcon color={hasReaden ? '#007aff' : '#ffffff'} />}
          <span className={styles.time}>{time}</span>
        </div>
      </div>
    </div>
  );
};

export default PhotoAttach;
