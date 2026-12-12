import type { LongPressEvent } from '@/hooks/useLongPress';
import React, { useState } from 'react';
import styles from './MainVideo.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import { useLongPress } from '../../../../../hooks/useLongPress';

export const videoDurationCache = new Map<string, number>();

export const formatDuration = (val: number | string | undefined | null): string => {
  if (!val) return '';
  if (typeof val === 'number') {
    if (!isFinite(val) || val <= 0) return '';
    const m = Math.floor(val / 60);
    const s = Math.floor(val % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
  const str = String(val).trim();
  if (str === '0:28' || str === '') return '';
  if (/^\d+(\.\d+)?$/.test(str)) {
    const num = parseFloat(str);
    const m = Math.floor(num / 60);
    const s = Math.floor(num % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
  return str;
};

interface MainVideoProps {
  duration?: string;
  time: string;
  videoUrl?: string;
  posterUrl?: string;
  status?: 'sent' | 'delivered' | 'read';
  isFromMe?: boolean;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
  onVideoClick?: () => void;
}

const MainVideo: React.FC<MainVideoProps> = ({ 
  duration,
  time, 
  videoUrl,
  posterUrl,
  status = 'sent', 
  isFromMe = true,
  onReply,
  onLongPress,
  onVideoClick
}) => {
  const [videoError, setVideoError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [detectedDuration, setDetectedDuration] = useState<string>(() => {
    if (videoUrl && videoDurationCache.has(videoUrl)) {
      return formatDuration(videoDurationCache.get(videoUrl)!);
    }
    return formatDuration(duration);
  });

  const hasValidVideo = Boolean(videoUrl && videoUrl !== '#' && !videoError);

  const longPressProps = useLongPress((e) => {
    if (onLongPress) onLongPress(e);
  });

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    if (video.duration && isFinite(video.duration) && video.duration > 0) {
      if (videoUrl) {
        videoDurationCache.set(videoUrl, video.duration);
      }
      setDetectedDuration(formatDuration(video.duration));
    }
    setIsLoaded(true);
  };

  const displayDuration = detectedDuration || formatDuration(duration) || '';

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
          className={styles.container} 
          {...longPressProps}
          onClick={() => {
            onVideoClick?.();
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className={styles.imagePlaceholder}>
            {!isLoaded && !posterUrl && <div className={styles.skeletonShimmer} />}
            {hasValidVideo ? (
              <video
                src={videoUrl ? (videoUrl.includes('#') ? videoUrl : `${videoUrl}#t=0.001`) : undefined}
                poster={posterUrl}
                preload="metadata"
                playsInline
                muted
                className={styles.videoElement}
                style={{ opacity: isLoaded || posterUrl ? 1 : 0 }}
                onLoadedData={() => setIsLoaded(true)}
                onLoadedMetadata={handleLoadedMetadata}
                onError={() => {
                  setVideoError(true);
                  setIsLoaded(true);
                }}
              />
            ) : posterUrl ? (
              <img
                src={posterUrl}
                alt="Превью видео"
                className={styles.videoElement}
                onLoad={() => setIsLoaded(true)}
              />
            ) : null}
          </div>
          <div className={styles.gradientOverlay} />
          
          {displayDuration ? (
            <div className={styles.durationBadge}>
              <span className={styles.durationText}>{displayDuration}</span>
            </div>
          ) : null}

          <div className={styles.playButton}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.63235 5.67102C8.1324 5.37475 7.5 5.7351 7.5 6.31624V23.6838C7.5 24.2649 8.1324 24.6252 8.63235 24.329L23.2862 15.6452C23.7764 15.3547 23.7764 14.6452 23.2862 14.3547L8.63235 5.67102Z" fill="#161C19" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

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
        <SwipeIndicator 
          side={isFromMe ? 'left' : 'right'} 
          onClick={onReply || (() => {})} 
          mirror={!isFromMe}
        />
      </div>
    </div>
  );
};

export default MainVideo;
