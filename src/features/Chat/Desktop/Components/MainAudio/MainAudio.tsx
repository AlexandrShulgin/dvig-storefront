import type { LongPressEvent } from '@/hooks/useLongPress';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import styles from './MainAudio.module.css';
import SwipeIndicator from '../SwipeIndicator/SwipeIndicator';
import BlobTail from '../BlobTail/BlobTail';
import { useLongPress } from '../../../../../hooks/useLongPress';
import { globalAudioBus } from '../../../../../utils/audioBus';
import {
  audioDurationCache,
  audioWaveformCache,
  getVoiceBubbleWidth,
  parseDurationToSeconds,
  samplePeaks,
  generateSmoothSpeechWaveform,
} from './voiceUtils';

export {
  audioDurationCache,
  audioWaveformCache,
  getVoiceBubbleWidth,
  parseDurationToSeconds,
};

interface MainAudioProps {
  duration?: string | number;
  audioUrl?: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  isFromMe?: boolean;
  onReply?: () => void;
  onLongPress?: (e?: LongPressEvent) => void;
}

const PEAKS_SAMPLE_SIZE = 64;

const MainAudio: React.FC<MainAudioProps> = ({
  duration: initialDurationStr,
  audioUrl,
  time,
  status = 'sent',
  isFromMe = true,
  onReply,
  onLongPress
}) => {
  const longPressProps = useLongPress((e) => {
    if (onLongPress) onLongPress(e);
  });

  const parsedInitialSec = parseDurationToSeconds(initialDurationStr);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDurationSec, setTotalDurationSec] = useState<number>(() => {
    if (parsedInitialSec > 0) return parsedInitialSec;
    if (audioUrl && audioDurationCache.has(audioUrl)) return audioDurationCache.get(audioUrl)!;
    return 0;
  });

  const [peaks, setPeaks] = useState<number[] | null>(() => {
    if (audioUrl && audioWaveformCache.has(audioUrl)) return audioWaveformCache.get(audioUrl)!;
    return null;
  });

  useEffect(() => {
    const parsed = parseDurationToSeconds(initialDurationStr);
    if (parsed > 0) {
      setTotalDurationSec((prev) => (prev > 0 ? prev : parsed));
    } else if (audioUrl && audioDurationCache.has(audioUrl)) {
      setTotalDurationSec((prev) => (prev > 0 ? prev : audioDurationCache.get(audioUrl)!));
    }
  }, [initialDurationStr, audioUrl]);

  const effectiveSec = totalDurationSec > 0 ? totalDurationSec : parsedInitialSec;
  const bubbleWidth = getVoiceBubbleWidth(effectiveSec);

  const waveformWidth = Math.max(90, bubbleWidth - 80);
  const barCount = Math.max(18, Math.floor((waveformWidth + 2) / 4));
  const actualWaveformSvgWidth = barCount * 4 - 2;

  const bars = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => ({
      x: i * 4,
      h: 4,
    }));
  }, [barCount]);

  const currentHeights = useMemo(() => {
    if (peaks && peaks.length > 0) {
      return samplePeaks(peaks, barCount);
    }
    return generateSmoothSpeechWaveform(audioUrl || time, barCount);
  }, [peaks, barCount, audioUrl, time]);

  const isLoaded = totalDurationSec > 0 || parsedInitialSec > 0;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const waveformSvgRef = useRef<SVGSVGElement | null>(null);
  const playerId = useRef(Math.random().toString(36).substring(2)).current;

  useEffect(() => {
    const unsubscribe = globalAudioBus.subscribe((activeId) => {
      if (activeId !== playerId && isPlaying) {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setIsPlaying(false);
      }
    });

    return () => {
      unsubscribe();
      globalAudioBus.stop(playerId);
    };
  }, [playerId, isPlaying]);

  useEffect(() => {
    if (!audioUrl) return;

    if (audioWaveformCache.has(audioUrl)) {
      setPeaks(audioWaveformCache.get(audioUrl)!);
      return;
    }

    let isMounted = true;
    const fetchAndDecode = async () => {
      try {
        const response = await fetch(audioUrl);
        if (!response.ok) throw new Error('Fetch failed');
        const arrayBuffer = await response.arrayBuffer();
        const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) throw new Error('No AudioContext');
        const audioCtx = new AudioContextClass();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);

        if (!isMounted) return;

        if (audioBuffer.duration && audioBuffer.duration > 0) {
          setTotalDurationSec(audioBuffer.duration);
          if (audioUrl) audioDurationCache.set(audioUrl, audioBuffer.duration);
        }

        const blockSize = Math.floor(channelData.length / PEAKS_SAMPLE_SIZE);
        const rawPeaks: number[] = [];
        let maxGlobal = 0.001;

        for (let i = 0; i < PEAKS_SAMPLE_SIZE; i++) {
          const start = i * blockSize;
          let peak = 0;
          let sum = 0;
          let count = 0;
          const step = Math.max(1, Math.floor(blockSize / 50));
          for (let j = 0; j < blockSize; j += step) {
            const val = Math.abs(channelData[start + j] || 0);
            if (val > peak) peak = val;
            sum += val;
            count++;
          }
          const avg = count > 0 ? sum / count : 0;
          const combined = (peak * 0.65) + (avg * 0.35);
          rawPeaks.push(combined);
          if (combined > maxGlobal) maxGlobal = combined;
        }

        const smoothed: number[] = [];
        for (let i = 0; i < PEAKS_SAMPLE_SIZE; i++) {
          const prev = rawPeaks[i - 1] ?? rawPeaks[i];
          const curr = rawPeaks[i];
          const next = rawPeaks[i + 1] ?? rawPeaks[i];
          smoothed.push(prev * 0.2 + curr * 0.6 + next * 0.2);
        }

        const computedHeights = smoothed.map((peak) => {
          const normalized = peak / maxGlobal;
          const shaped = Math.pow(normalized, 0.7);
          return Math.max(4, Math.min(16, Math.round(shaped * 12 + 4)));
        });

        if (isMounted) {
          setPeaks(computedHeights);
          if (audioUrl) audioWaveformCache.set(audioUrl, computedHeights);
        }
        audioCtx.close();
      } catch (err) {
        if (isMounted) {
          setPeaks(generateSmoothSpeechWaveform(audioUrl || time, PEAKS_SAMPLE_SIZE));
        }
      }
    };

    fetchAndDecode();

    return () => {
      isMounted = false;
    };
  }, [audioUrl, time]);

  const togglePlay = () => {
    if (isPlaying) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      globalAudioBus.stop(playerId);
      return;
    }

    globalAudioBus.play(playerId);

    if (!audioUrl) {
      setIsPlaying(true);
      return;
    }

    if (!audioRef.current) return;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => { });
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (
        !totalDurationSec &&
        audioRef.current.duration &&
        isFinite(audioRef.current.duration) &&
        audioRef.current.duration > 0
      ) {
        setTotalDurationSec(audioRef.current.duration);
        if (audioUrl) audioDurationCache.set(audioUrl, audioRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current && audioRef.current.duration && isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
      setTotalDurationSec(audioRef.current.duration);
      if (audioUrl) audioDurationCache.set(audioUrl, audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    globalAudioBus.stop(playerId);
  };

  const handleSeek = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!waveformSvgRef.current || !audioRef.current || !totalDurationSec) return;
    const rect = waveformSvgRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = clickX / rect.width;
    const newTime = ratio * totalDurationSec;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatDisplayTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return initialDurationStr || '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressRatio = totalDurationSec > 0 ? Math.min(1, currentTime / totalDurationSec) : 0;
  const activeBarIndex = (isPlaying || currentTime > 0)
    ? Math.min(barCount - 1, Math.floor(progressRatio * barCount))
    : -1;

  const displayTimer = isPlaying
    ? formatDisplayTime(currentTime)
    : (totalDurationSec > 0 ? formatDisplayTime(totalDurationSec) : (initialDurationStr || '0:00'));

  return (
    <div className={`${styles.wrapper} ${isFromMe ? styles.fromMe : styles.toMe}`}>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      )}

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
          style={{ width: `${bubbleWidth}px` }}
          {...longPressProps}
        >
          <div className={styles.playButton} onClick={togglePlay}>
            {isPlaying ? (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.5625 4.125V17.875C18.5625 18.2397 18.4176 18.5894 18.1598 18.8473C17.9019 19.1051 17.5522 19.25 17.1875 19.25H13.75C13.3853 19.25 13.0356 19.1051 12.7777 18.8473C12.5199 18.5894 12.375 18.2397 12.375 17.875V4.125C12.375 3.76033 12.5199 3.41059 12.7777 3.15273C13.0356 2.89487 13.3853 2.75 13.75 2.75H17.1875C17.5522 2.75 17.9019 2.89487 18.1598 3.15273C18.4176 3.41059 18.5625 3.76033 18.5625 4.125ZM8.25 2.75H4.8125C4.44783 2.75 4.09809 2.89487 3.84023 3.15273C3.58237 3.41059 3.4375 3.76033 3.4375 4.125V17.875C3.4375 18.2397 3.58237 18.5894 3.84023 18.8473C4.09809 19.1051 4.44783 19.25 4.8125 19.25H8.25C8.61467 19.25 8.96441 19.1051 9.22227 18.8473C9.48013 18.5894 9.625 18.2397 9.625 17.875V4.125C9.625 3.76033 9.48013 3.41059 9.22227 3.15273C8.96441 2.89487 8.61467 2.75 8.25 2.75Z" fill="white" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.125 10.9379C20.1256 11.1714 20.0657 11.401 19.9513 11.6044C19.8368 11.8079 19.6717 11.9782 19.4719 12.0989L7.09 19.6735C6.88125 19.8013 6.64215 19.8711 6.39741 19.8756C6.15267 19.8802 5.91116 19.8193 5.69781 19.6993C5.4865 19.5811 5.31047 19.4088 5.18783 19.2001C5.06518 18.9913 5.00035 18.7537 5 18.5116V3.36426C5.00035 3.12216 5.06518 2.88452 5.18783 2.67579C5.31047 2.46705 5.4865 2.29475 5.69781 2.1766C5.91116 2.05659 6.15267 1.9957 6.39741 2.00024C6.64215 2.00477 6.88125 2.07455 7.09 2.20238L19.4719 9.77691C19.6717 9.89763 19.8368 10.068 19.9513 10.2714C20.0657 10.4749 20.1256 10.7045 20.125 10.9379Z" fill="white" />
              </svg>
            )}
          </div>

          <div className={styles.content}>
            <div className={styles.waveform}>
              <svg
                ref={waveformSvgRef}
                onClick={handleSeek}
                style={{ cursor: audioUrl ? 'pointer' : 'default', width: `${actualWaveformSvgWidth}px`, height: '18px' }}
                width={actualWaveformSvgWidth}
                height="18"
                viewBox={`0 0 ${actualWaveformSvgWidth} 18`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={`audioShimmer_${playerId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={isFromMe ? "#B8D6BF" : "#D1DDD5"}>
                      <animate attributeName="offset" values="-1; 1" dur="1.5s" repeatCount="indefinite" />
                    </stop>
                    <stop offset="50%" stopColor={isFromMe ? "#E0F2E5" : "#EEF4F0"}>
                      <animate attributeName="offset" values="-0.5; 1.5" dur="1.5s" repeatCount="indefinite" />
                    </stop>
                    <stop offset="100%" stopColor={isFromMe ? "#B8D6BF" : "#D1DDD5"}>
                      <animate attributeName="offset" values="0; 2" dur="1.5s" repeatCount="indefinite" />
                    </stop>
                  </linearGradient>
                </defs>

                {bars.map((bar, index) => {
                  const h = currentHeights[index] ?? bar.h;
                  const barH = Math.min(16, Math.max(4, h));
                  const y = Math.round((18 - barH) / 2);
                  const isPlayed = isLoaded && (isPlaying || currentTime > 0) && activeBarIndex >= 0 && index <= activeBarIndex;
                  return (
                    <rect
                      key={index}
                      x={bar.x}
                      y={y}
                      width="2"
                      height={barH}
                      rx="1"
                      fill={isLoaded ? (isPlayed ? "#161C19" : "#7A8580") : `url(#audioShimmer_${playerId})`}
                    />
                  );
                })}
              </svg>
            </div>
            {isLoaded ? (
              <div className={styles.duration}>{displayTimer}</div>
            ) : (
              <div className={styles.durationSkeleton} />
            )}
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
        <SwipeIndicator
          side={isFromMe ? 'left' : 'right'}
          onClick={onReply || (() => { })}
          mirror={!isFromMe}
        />
      </div>
    </div>
  );
};

export default MainAudio;
