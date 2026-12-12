import React, { useRef, useState } from 'react';
import styles from './VideoAttach.module.css';
import ChatReadIcon from '@/ui/icons/Chat/ChatReadIcon';
import Play from '@/ui/icons/Chat/Play';

interface VideoAttachProps {
  message?: string;
  fromMe: boolean;
  time: string;
  hasReaden?: boolean;
  onLongPress?: () => void;
}

const VideoAttach = ({ message, fromMe, time, hasReaden, onLongPress }: VideoAttachProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const videoUrl = message && message.startsWith('http')
    ? message
    : 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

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
      onClick={togglePlay}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className={styles.media}
        controls={false}
        muted
        loop
        playsInline
      />

      {!isPlaying && (
        <div className={styles.playButton} >
          <Play />
        </div>
      )}

      <div className={styles.overlay}>
        <div className={styles.footer}>
          {fromMe && <ChatReadIcon color={hasReaden ? '#007aff' : '#ffffff'} />}
          <span className={styles.time}>{time}</span>
        </div>
      </div>
    </div>
  );
};

export default VideoAttach;
