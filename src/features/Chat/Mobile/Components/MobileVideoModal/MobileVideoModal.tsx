'use client';

import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MobileVideoModal.module.css';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useSwipeDownDismiss } from '@/hooks/useSwipeDownDismiss';

interface MobileVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl?: string;
  posterUrl?: string;
  initialDuration?: string;
}

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const parseDurationStr = (dur?: string): number => {
  if (!dur || dur === '0:28') return 0;
  const parts = dur.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
};

const MobileVideoModal: React.FC<MobileVideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  posterUrl = '/images/chat/video_poster.png',
  initialDuration = '0:28',
}) => {
  const [mounted, setMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => parseDurationStr(initialDuration));
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useScrollLock(isOpen);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const durSec = parseDurationStr(initialDuration);
      setDuration(durSec);
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }, [isOpen, initialDuration]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration && isFinite(videoRef.current.duration) && videoRef.current.duration > 0) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration && isFinite(videoRef.current.duration) && videoRef.current.duration > 0) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const ratio = clickX / rect.width;
    const newTime = ratio * duration;
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
  };

  useEffect(() => {
    if (!isOpen || !isPlaying || videoUrl) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= duration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);
    return () => clearInterval(interval);
  }, [isOpen, isPlaying, duration, videoUrl]);

  const {
    backdropOpacity,
    contentTransform,
    transitionStyle,
    gestureProps,
  } = useSwipeDownDismiss({
    isOpen,
    onDismiss: onClose,
    threshold: 85,
  });

  if (!mounted) return null;

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            backgroundColor: `rgba(0, 0, 0, ${0.94 * backdropOpacity})`,
            transition: transitionStyle,
          }}
          onClick={onClose}
          {...gestureProps}
        >
          <button
            type="button"
            className={styles.closeButton}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            aria-label="Закрыть"
          >
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M25.5 8.5L16.9994 17.0006M16.9994 17.0006L8.50115 25.4989M16.9994 17.0006L25.4989 25.5M16.9994 17.0006L8.5 8.5012"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className={styles.videoContainer}
            onClick={(e) => e.stopPropagation()}
            style={{
              transform: contentTransform,
              transition: transitionStyle,
            }}
          >
            <div className={styles.videoWrapper}>
              {videoUrl ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  poster={posterUrl}
                  playsInline
                  autoPlay
                  onLoadedMetadata={handleLoadedMetadata}
                  onDurationChange={handleLoadedMetadata}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleVideoEnded}
                  className={styles.videoElement}
                  onClick={togglePlay}
                />
              ) : (
                <div
                  className={styles.posterFallback}
                  style={{ backgroundImage: `url(${posterUrl})` }}
                  onClick={togglePlay}
                />
              )}

              <button
                type="button"
                className={styles.centerPlayButton}
                onClick={togglePlay}
                aria-label={isPlaying ? 'Пауза' : 'Воспроизведение'}
              >
                {isPlaying ? (
                  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M25.3125 5.625V24.375C25.3125 24.8723 25.115 25.3492 24.7633 25.7008C24.4117 26.0525 23.9348 26.25 23.4375 26.25H18.75C18.2527 26.25 17.7758 26.0525 17.4242 25.7008C17.0725 25.3492 16.875 24.8723 16.875 24.375V5.625C16.875 5.12772 17.0725 4.65081 17.4242 4.29917C17.7758 3.94754 18.2527 3.75 18.75 3.75H23.4375C23.9348 3.75 24.4117 3.94754 24.7633 4.29917C25.115 4.65081 25.3125 5.12772 25.3125 5.625ZM11.25 3.75H6.5625C6.06522 3.75 5.58831 3.94754 5.23667 4.29917C4.88504 4.65081 4.6875 5.12772 4.6875 5.625L4.6875 24.375C4.6875 24.8723 4.88504 25.3492 5.23667 25.7008C5.58831 26.0525 6.06522 26.25 6.5625 26.25H11.25C11.7473 26.25 12.2242 26.0525 12.5758 25.7008C12.9275 25.3492 13.125 24.8723 13.125 24.375L13.125 5.625C13.125 5.12772 12.9275 4.65081 12.5758 4.29917C12.2242 3.94754 11.7473 3.75 11.25 3.75Z"
                      fill="#161C19"
                    />
                  </svg>
                ) : (
                  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M27.4453 14.9153C27.4461 15.2337 27.3645 15.5468 27.2084 15.8242C27.0523 16.1016 26.8271 16.3339 26.5547 16.4986L9.67031 26.8275C9.38565 27.0018 9.05961 27.0969 8.72587 27.1031C8.39214 27.1093 8.0628 27.0263 7.77188 26.8626C7.48372 26.7015 7.24368 26.4665 7.07644 26.1819C6.9092 25.8973 6.82079 25.5732 6.82031 25.2431V4.58762C6.82079 4.25748 6.9092 3.93343 7.07644 3.64879C7.24368 3.36415 7.48372 3.1292 7.77188 2.96808C8.0628 2.80443 8.39214 2.72141 8.72587 2.72759C9.05961 2.73377 9.38565 2.82893 9.67031 3.00324L26.5547 13.3321C26.8271 13.4968 27.0523 13.7291 27.2084 14.0065C27.3645 14.2839 27.4461 14.597 27.4453 14.9153Z"
                      fill="#161C19"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className={styles.bottomBar} onClick={(e) => e.stopPropagation()}>
            <span className={styles.timeText}>{formatTime(currentTime)}</span>
            <div className={styles.track} ref={trackRef} onClick={handleSeek}>
              <div className={styles.progress} style={{ width: `${progressPercent}%` }} />
            </div>
            <span className={styles.timeText}>{formatTime(duration)}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default MobileVideoModal;
