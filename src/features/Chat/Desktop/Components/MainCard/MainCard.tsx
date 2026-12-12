import type { LongPressEvent } from '@/hooks/useLongPress';
import React from 'react';
import styles from './MainCard.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import BlobTail from '../BlobTail/BlobTail';
import { useLongPress } from '../../../../../hooks/useLongPress';

interface MainCardProps {
  title: string;
  price: string;
  link: string;
  brand?: string;
  imageUrl?: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  isFromMe?: boolean;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
}

const MainCard: React.FC<MainCardProps> = ({
  title,
  price,
  link,
  brand = "LUZAR › LAC 0701",
  imageUrl = "/assets/imgs/chatph.png",
  time,
  status = 'sent',
  isFromMe = true,
  onReply,
  onLongPress
}) => {
  const longPressProps = useLongPress((e) => {
    if (onLongPress) onLongPress(e);
  });

  return (
    <div className={`${styles.wrapper} ${isFromMe ? styles.fromMe : styles.toMe}`}>
      <div 
        className={styles.blobContainer}
        data-message-bubble="true"
        onContextMenu={(e) => {
          e.preventDefault();
          if (onLongPress) onLongPress(e);
        }}
      >
        <div className={styles.container} {...longPressProps}>
          <a
            href={link}
            className={styles.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link}
          </a>

          <a
            href={link}
            className={styles.cardInner}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={imageUrl}
              alt={title}
              className={styles.image}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className={styles.info}>
              {brand && <div className={styles.brand}>{brand}</div>}
              <div className={styles.title}>{title}</div>
              <div className={styles.price}>{price}</div>
            </div>
          </a>

          <div className={styles.meta}>
            <span className={styles.time}>{time}</span>
            {isFromMe && (
              <div className={styles.status}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.3335 8.83955L3.05736 10.6379C3.5018 11.1016 3.72402 11.3334 4.00016 11.3334C4.2763 11.3334 4.49853 11.1016 4.94297 10.6379L10.6668 4.66669" stroke={status === 'read' ? "#34C759" : "#7A8580"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M14.6668 4.66669L8.66683 10.926C8.4851 11.1156 8.39423 11.2104 8.29616 11.261C8.10963 11.3575 7.8907 11.3575 7.70416 11.261C7.60616 11.2104 7.51523 11.1156 7.3335 10.926" stroke={status === 'read' ? "#34C759" : "#7A8580"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
          <BlobTail position={isFromMe ? 'right' : 'left'} color={isFromMe ? '#D9FDD3' : '#FFFFFF'} />
        </div>
        <SwipeIndicator
          side={isFromMe ? 'left' : 'right'}
          onClick={onReply || (() => { })}
          mirror={!isFromMe}
        />
      </div>
    </div>
  );
};

export default MainCard;
