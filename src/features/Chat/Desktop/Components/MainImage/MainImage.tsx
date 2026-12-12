import type { LongPressEvent } from '@/hooks/useLongPress';
import React, { useState, useEffect } from 'react';
import styles from './MainImage.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import { useLongPress } from '../../../../../hooks/useLongPress';

interface MainImageProps {
  images?: string[];
  imageUrl?: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  isFromMe?: boolean;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
  onImageClick?: (index: number) => void;
  hasLimitNotice?: boolean;
  expectedCount?: number;
  isUploading?: boolean;
}

const MainImage: React.FC<MainImageProps> = ({ 
  images,
  imageUrl, 
  time, 
  status = 'sent', 
  isFromMe = true,
  onReply,
  onLongPress,
  onImageClick,
  hasLimitNotice,
  expectedCount,
  isUploading
}) => {
  const displayImages = images || (imageUrl ? [imageUrl] : []);
  const rawExpected = expectedCount ?? displayImages.length;
  const targetCount = Math.min(9, Math.max(1, rawExpected, displayImages.length));
  const isMulti = targetCount > 1;
  const gridCount = targetCount;

  const [loadedMap, setLoadedMap] = useState<Record<number, boolean>>({});

  const imagesKey = displayImages.join('|');
  useEffect(() => {
    if (displayImages.length === 0) return;
  }, [imagesKey]);

  useEffect(() => {
    if (!isUploading && displayImages.length > 0) {
      const timer = setTimeout(() => {
        setLoadedMap((prev) => {
          const next = { ...prev };
          for (let i = 0; i < targetCount; i++) next[i] = true;
          return next;
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isUploading, displayImages.length, targetCount]);

  const allUploaded = !isUploading && displayImages.length >= targetCount;
  const allLoaded = isMulti
    ? allUploaded && Array.from({ length: targetCount }).every((_, i) => loadedMap[i])
    : !isUploading && (displayImages.length > 0 ? Boolean(loadedMap[0]) : true);

  const isSkeleton = isMulti ? !allLoaded : Boolean(isUploading && displayImages.length === 0);

  const longPressProps = useLongPress((e) => {
    if (!isSkeleton && onLongPress) onLongPress(e);
  });

  const slots = Array.from({ length: targetCount });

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
        <div 
          className={`${styles.container} ${styles[`grid${gridCount}`]}`}
          {...(!isSkeleton ? longPressProps : {})}
        >
          {slots.map((_, index) => {
            const img = displayImages[index];
            const isItemLoaded = Boolean(loadedMap[index]);
            return (
              <div 
                key={index} 
                className={`${styles.imageItem} ${!isItemLoaded ? styles.itemDisabled : ''}`} 
                onClick={() => {
                  if (isItemLoaded || !isSkeleton) {
                    onImageClick?.(index);
                  }
                }}
              >
                {!isItemLoaded && <div className={styles.skeletonShimmer} />}

                {img && (
                  <img
                    ref={(el) => {
                      if (el && el.complete && el.naturalWidth > 0) {
                        setLoadedMap((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
                      }
                    }}
                    src={img}
                    alt={`Фото ${index + 1}`}
                    className={styles.imageInner}
                    style={{
                      opacity: isItemLoaded ? 1 : 0,
                      transition: 'opacity 0.15s ease'
                    }}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onLoad={() => {
                      setLoadedMap((prev) => ({ ...prev, [index]: true }));
                    }}
                    onError={() => {
                      setLoadedMap((prev) => ({ ...prev, [index]: true }));
                    }}
                  />
                )}
              </div>
            );
          })}
          
          <div className={styles.meta}>
            <span className={styles.time}>{time}</span>
            {isFromMe && (
              <div className={styles.status}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.33203 8.83955L3.05589 10.6379C3.50033 11.1016 3.72256 11.3334 3.9987 11.3334C4.27484 11.3334 4.49706 11.1016 4.9415 10.6379L10.6654 4.66669" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M14.6654 4.66669L8.66536 10.926C8.48363 11.1156 8.39276 11.2104 8.2947 11.261C8.10816 11.3575 7.88923 11.3575 7.7027 11.261C7.6047 11.2104 7.51376 11.1156 7.33203 10.926" stroke={status === 'read' ? "#34C759" : "white"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {Boolean(hasLimitNotice) && (
          <div className={styles.noticeRow}>
            <span className={styles.noticeText}>Загружены первые 9 фотографий</span>
            <svg className={styles.noticeIcon} width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="6" cy="6" r="5" stroke="#7A8580" strokeWidth="1.2" />
              <line x1="6" y1="5.2" x2="6" y2="8.5" stroke="#7A8580" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="6" cy="3.6" r="0.7" fill="#7A8580" />
            </svg>
          </div>
        )}

        <SwipeIndicator 
          side={isFromMe ? 'left' : 'right'} 
          onClick={onReply || (() => {})} 
          mirror={!isFromMe}
        />
      </div>
    </div>
  );
};

export default MainImage;
