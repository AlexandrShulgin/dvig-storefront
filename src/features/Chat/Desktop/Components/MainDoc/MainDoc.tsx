import type { LongPressEvent } from '@/hooks/useLongPress';
import React from 'react';
import styles from './MainDoc.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import BlobTail from '../BlobTail/BlobTail';

interface MainDocProps {
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  isFromMe?: boolean;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
}

import { useLongPress } from '../../../../../hooks/useLongPress';

const MainDoc: React.FC<MainDocProps> = ({ 
  fileName, 
  fileSize, 
  fileUrl,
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
        <a 
          href={fileUrl || '#'} 
          target={fileUrl ? "_blank" : undefined}
          rel="noopener noreferrer"
          download={fileName}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <div className={styles.container} {...longPressProps}>
            <div className={styles.iconContainer}>
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.3614 7.07609L13.5489 2.26359C13.485 2.19977 13.4092 2.14916 13.3257 2.11466C13.2423 2.08015 13.1528 2.06243 13.0625 2.0625H4.8125C4.44783 2.0625 4.09809 2.20737 3.84023 2.46523C3.58237 2.72309 3.4375 3.07283 3.4375 3.4375V18.5625C3.4375 18.9272 3.58237 19.2769 3.84023 19.5348C4.09809 19.7926 4.44783 19.9375 4.8125 19.9375H17.1875C17.5522 19.9375 17.9019 19.7926 18.1598 19.5348C18.4176 19.2769 18.5625 18.9272 18.5625 18.5625V7.5625C18.5626 7.47219 18.5448 7.38275 18.5103 7.29929C18.4758 7.21583 18.4252 7.13999 18.3614 7.07609ZM13.5489 14.2364L11.4864 16.2989C11.4226 16.3628 11.3467 16.4135 11.2633 16.4481C11.1798 16.4827 11.0903 16.5005 11 16.5005C10.9097 16.5005 10.8202 16.4827 10.7367 16.4481C10.6533 16.4135 10.5774 16.3628 10.5136 16.2989L8.45109 14.2364C8.32209 14.1074 8.24962 13.9324 8.24962 13.75C8.24962 13.5676 8.32209 13.3926 8.45109 13.2636C8.5801 13.1346 8.75506 13.0621 8.9375 13.0621C9.11994 13.0621 9.2949 13.1346 9.42391 13.2636L10.3125 14.153V10.3125C10.3125 10.1302 10.3849 9.9553 10.5139 9.82636C10.6428 9.69743 10.8177 9.625 11 9.625C11.1823 9.625 11.3572 9.69743 11.4861 9.82636C11.6151 9.9553 11.6875 10.1302 11.6875 10.3125V14.153L12.5761 13.2636C12.7051 13.1346 12.8801 13.0621 13.0625 13.0621C13.2449 13.0621 13.4199 13.1346 13.5489 13.2636C13.6779 13.3926 13.7504 13.5676 13.7504 13.75C13.7504 13.9324 13.6779 14.1074 13.5489 14.2364ZM13.0625 7.5625V3.78125L16.8438 7.5625H13.0625Z" fill="white" />
              </svg>
            </div>
              
              <div className={styles.info}>
                <div className={styles.fileName}>{fileName}</div>
                <div className={styles.fileSize}>{fileSize}</div>
              </div>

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
        </a>
        <SwipeIndicator 
          side={isFromMe ? 'left' : 'right'} 
          onClick={onReply || (() => {})} 
          mirror={!isFromMe}
        />
      </div>
    </div>
  );
};

export default MainDoc;
