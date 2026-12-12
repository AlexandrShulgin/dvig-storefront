'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import styles from './DesktopVideoModal.module.css';
import { useModalAnimation } from '@/hooks/useModalAnimation';

interface DesktopVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl?: string;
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

export const DesktopVideoModal: React.FC<DesktopVideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  initialDuration = '0:28',
}) => {
  const [mounted, setMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => parseDurationStr(initialDuration));
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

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

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, togglePlay]);

  const { isRendered, isClosing } = useModalAnimation(isOpen);

  if (!mounted || !isRendered) return null;

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration && isFinite(videoRef.current.duration)) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration && isFinite(videoRef.current.duration)) {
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

  const seekToPosition = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const ratio = rect.width > 0 ? clickX / rect.width : 0;
    const newTime = ratio * (duration || 1);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  };

  const handleTrackMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    seekToPosition(e.clientX);
    const handleMouseMove = (moveEvent: MouseEvent) => {
      seekToPosition(moveEvent.clientX);
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return createPortal(
    <div className={`${styles.overlay} ${isClosing ? styles.closing : ''}`} onClick={onClose}>
      <div className={`${styles.modalWrapper} ${isClosing ? styles.closing : ''}`} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть видео"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16.5 5.5L5.5 16.5M5.5 5.5L16.5 16.5"
              stroke="#161C19"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={styles.videoCard}>
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              className={styles.videoElement}
              autoPlay
              playsInline
              onClick={togglePlay}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
            />
          )}

          <button
            type="button"
            className={styles.centerPlayButton}
            onClick={togglePlay}
            aria-label={isPlaying ? 'Пауза' : 'Воспроизведение'}
          >
            {isPlaying ? (
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="11" y="8" width="6" height="24" rx="3" fill="#161C19" />
                <rect x="23" y="8" width="6" height="24" rx="3" fill="#161C19" />
              </svg>
            ) : (
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M 36.59 19.89 C 36.59 20.31 36.48 20.73 36.27 21.1 C 36.07 21.47 35.77 21.78 35.4 22 L 12.89 35.77 C 12.51 36 12.08 36.13 11.63 36.14 C 11.19 36.15 10.75 36.04 10.36 35.82 C 9.97 35.6 9.65 35.29 9.43 34.91 C 9.21 34.53 9.09 34.1 9.09 33.66 L 9.09 6.12 C 9.09 5.68 9.21 5.25 9.43 4.87 C 9.65 4.49 9.97 4.18 10.36 3.96 C 10.75 3.74 11.19 3.63 11.63 3.64 C 12.08 3.65 12.51 3.78 12.89 4.01 L 35.4 17.78 C 35.77 18 36.07 18.31 36.27 18.68 C 36.48 19.05 36.59 19.47 36.59 19.89 Z"
                  fill="#161C19"
                />
              </svg>
            )}
          </button>
        </div>

        <div className={styles.seekBarPill}>
          <span className={styles.timeText}>{formatTime(currentTime)}</span>
          <div
            className={styles.progressTrack}
            ref={trackRef}
            onMouseDown={handleTrackMouseDown}
          >
            <div
              className={styles.progressFill}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className={styles.timeText}>
            {duration > 0 ? formatTime(duration) : (initialDuration || '0:28')}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
