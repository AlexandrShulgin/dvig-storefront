import type { LongPressEvent } from '@/hooks/useLongPress';
import React from 'react';
import styles from './WarnBlob.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import BlobTail from '../BlobTail/BlobTail';
import { useLongPress } from '../../../../../hooks/useLongPress';
import { useIsMobile } from '@/hooks/useIsMobile';

interface WarnBlobProps {
  text: string;
  time: string;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
}

const WarnBlob: React.FC<WarnBlobProps> = ({ text, time, onReply, onLongPress }) => {
  const isMobile = useIsMobile();
  const longPressProps = useLongPress((e) => {
    if (onLongPress) onLongPress(e);
  });

  return (
    <div className={styles.wrapper}>
      <div 
        className={styles.blobContainer}
        data-message-bubble="true"
        onContextMenu={(e) => {
          e.preventDefault();
          if (onLongPress) onLongPress(e);
        }}
      >
        <div className={styles.container} {...longPressProps}>
          <span className={styles.text}>
            {text}
            <span className={styles.meta}>
              <span className={styles.time}>{time}</span>
            </span>
          </span>
          <BlobTail position="left" color="#FFF1C7" />
        </div>
        {!isMobile && <SwipeIndicator side="right" onClick={onReply || (() => {})} mirror />}
      </div>
    </div>
  );
};

export default WarnBlob;
