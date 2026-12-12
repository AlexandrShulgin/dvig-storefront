import React, { useState, useEffect, useRef, useMemo } from 'react';
import styles from './AudioMessagePlayer.module.css';
import { globalAudioBus } from '../../../../../utils/audioBus';
import {
  audioDurationCache,
  audioWaveformCache,
  getVoiceBubbleWidth,
  parseDurationToSeconds,
  samplePeaks,
} from '../MainAudio/voiceUtils';

interface AudioMessagePlayerProps {
  audioUrl: string;
  timestamp?: string;
  isRead?: boolean;
  initialDuration?: number | string;
  isFromMe?: boolean;
}

const PEAKS_SAMPLE_SIZE = 64;

const generateVoicePeaks = (seedStr: string = '', count: number = 32): number[] => {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    const w1 = Math.sin(i * 0.45 + (absHash % 11)) * 0.35;
    const w2 = Math.cos(i * 0.95 + (absHash % 7)) * 0.25;
    const envelope = Math.sin(Math.PI * Math.pow(t, 0.85));
    const rawVal = (0.45 + w1 + w2) * envelope;
    return Math.max(0.18, Math.min(1, rawVal));
  });
};

const AudioMessagePlayer: React.FC<AudioMessagePlayerProps> = ({
  audioUrl,
  timestamp = '12:32',
  isRead = false,
  initialDuration = 0,
  isFromMe = true,
}) => {
  const parsedInitialSec = parseDurationToSeconds(initialDuration);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(() => {
    if (parsedInitialSec > 0) return parsedInitialSec;
    if (audioUrl && audioDurationCache.has(audioUrl)) return audioDurationCache.get(audioUrl)!;
    return 0;
  });

  const [peaks, setPeaks] = useState<number[] | null>(() => {
    if (audioUrl && audioWaveformCache.has(audioUrl)) return audioWaveformCache.get(audioUrl)!;
    return null;
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const playerId = useRef(Math.random().toString(36).substring(2)).current;

  useEffect(() => {
    const parsed = parseDurationToSeconds(initialDuration);
    if (parsed > 0) {
      setDuration((prev) => (prev > 0 ? prev : parsed));
    } else if (audioUrl && audioDurationCache.has(audioUrl)) {
      setDuration((prev) => (prev > 0 ? prev : audioDurationCache.get(audioUrl)!));
    }
  }, [initialDuration, audioUrl]);

  const effectiveSec = duration > 0 ? duration : parsedInitialSec;
  const outerBubbleWidth = getVoiceBubbleWidth(effectiveSec);
  const playerWidth = Math.max(147, outerBubbleWidth - 28);

  const waveformWidth = Math.max(80, playerWidth - 54);
  const barCount = Math.max(16, Math.floor(waveformWidth / 4.5));

  const currentPeaks = useMemo(() => {
    if (peaks && peaks.length > 0) {
      return samplePeaks(peaks, barCount);
    }
    return generateVoicePeaks(audioUrl || timestamp, barCount);
  }, [peaks, barCount, audioUrl, timestamp]);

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
          setDuration(audioBuffer.duration);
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
          for (let j = 0; j < blockSize; j += 2) {
            const val = Math.abs(channelData[start + j] || 0);
            if (val > peak) peak = val;
            sum += val;
            count++;
          }
          const avg = count > 0 ? sum / count : 0;
          const combined = (peak * 0.7) + (avg * 0.3);
          rawPeaks.push(combined);
          if (combined > maxGlobal) maxGlobal = combined;
        }

        const normalizedPeaks = rawPeaks.map((peak) => {
          const norm = peak / maxGlobal;
          return Math.max(0.18, Math.min(1, Math.pow(norm, 0.75)));
        });

        if (isMounted) {
          setPeaks(normalizedPeaks);
          if (audioUrl) audioWaveformCache.set(audioUrl, normalizedPeaks);
        }
        audioCtx.close();
      } catch (err) {
        if (isMounted) {
          setPeaks(generateVoicePeaks(audioUrl || timestamp, PEAKS_SAMPLE_SIZE));
        }
      }
    };

    fetchAndDecode();

    return () => {
      isMounted = false;
    };
  }, [audioUrl, timestamp]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      globalAudioBus.stop(playerId);
    } else {
      globalAudioBus.play(playerId);
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => { });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (
        !duration &&
        audioRef.current.duration &&
        isFinite(audioRef.current.duration) &&
        audioRef.current.duration > 0
      ) {
        setDuration(audioRef.current.duration);
        if (audioUrl) audioDurationCache.set(audioUrl, audioRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current && audioRef.current.duration && isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
      setDuration(audioRef.current.duration);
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

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current || !audioRef.current || !duration) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = ratio * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressRatio = duration > 0 ? currentTime / duration : 0;
  const activeBarIndex = (isPlaying || currentTime > 0)
    ? Math.min(barCount - 1, Math.floor(progressRatio * barCount))
    : -1;

  return (
    <div className={styles.playerContainer} style={{ width: `${playerWidth}px` }}>
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className={styles.controlsRow}>
        <button className={`${styles.playPauseBtn} ${isFromMe ? styles.fromMeBtn : styles.toMeBtn}`} onClick={togglePlay}>
          {isPlaying ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18.5625 4.125V17.875C18.5625 18.2397 18.4176 18.5894 18.1598 18.8473C17.9019 19.1051 17.5522 19.25 17.1875 19.25H13.75C13.3853 19.25 13.0356 19.1051 12.7777 18.8473C12.5199 18.5894 12.375 18.2397 12.375 17.875V4.125C12.375 3.76033 12.5199 3.41059 12.7777 3.15273C13.0356 2.89487 13.3853 2.75 13.75 2.75H17.1875C17.5522 2.75 17.9019 2.89487 18.1598 3.15273C18.4176 3.41059 18.5625 3.76033 18.5625 4.125ZM8.25 2.75H4.8125C4.44783 2.75 4.09809 2.89487 3.84023 3.15273C3.58237 3.41059 3.4375 3.76033 3.4375 4.125V17.875C3.4375 18.2397 3.58237 18.5894 3.84023 18.8473C4.09809 19.1051 4.44783 19.25 4.8125 19.25H8.25C8.61467 19.25 8.96441 19.1051 9.22227 18.8473C9.48013 18.5894 9.625 18.2397 9.625 17.875V4.125C9.625 3.76033 9.48013 3.41059 9.22227 3.15273C8.96441 2.89487 8.61467 2.75 8.25 2.75Z" fill="white" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.125 10.9379C20.1256 11.1714 20.0657 11.401 19.9513 11.6044C19.8368 11.8079 19.6717 11.9782 19.4719 12.0989L7.09 19.6735C6.88125 19.8013 6.64215 19.8711 6.39741 19.8756C6.15267 19.8802 5.91116 19.8193 5.69781 19.6993C5.4865 19.5811 5.31047 19.4088 5.18783 19.2001C5.06518 18.9913 5.00035 18.7537 5 18.5116V3.36426C5.00035 3.12216 5.06518 2.88452 5.18783 2.67579C5.31047 2.46705 5.4865 2.29475 5.69781 2.1766C5.91116 2.05659 6.15267 1.9957 6.39741 2.00024C6.64215 2.00477 6.88125 2.07455 7.09 2.20238L19.4719 9.77691C19.6717 9.89763 19.8368 10.068 19.9513 10.2714C20.0657 10.4749 20.1256 10.7045 20.125 10.9379Z" fill="white" />
            </svg>
          )}
        </button>

        <div className={styles.waveformContainer} ref={waveformRef} onClick={handleSeek}>
          {currentPeaks.map((peak, idx) => {
            const isPlayed = idx <= activeBarIndex;
            const barHeight = Math.max(4, Math.round(peak * 20));
            return (
              <div
                key={idx}
                className={`${styles.waveformBar} ${isPlayed ? styles.waveformBarPlayed : ''}`}
                style={{ height: `${barHeight}px` }}
              />
            );
          })}
        </div>
      </div>

      <div className={styles.infoRow}>
        <span className={styles.timer}>{formatTime(isPlaying ? currentTime : duration)}</span>
        <div className={styles.metaRight}>
          <span>{timestamp}</span>
          {isFromMe && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.checkIcon}>
              <path d="M1.33594 8.83937L3.0598 10.6377C3.50424 11.1014 3.72646 11.3332 4.0026 11.3332C4.27874 11.3332 4.50097 11.1014 4.94541 10.6377L10.6693 4.6665" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" stroke={isRead ? "#34C759" : "#7A8580"} />
              <path d="M14.6693 4.6665L8.66927 10.9258C8.48754 11.1154 8.39667 11.2102 8.2986 11.2608C8.11207 11.3573 7.89314 11.3573 7.7066 11.2608C7.6086 11.2102 7.51767 11.1154 7.33594 10.9258" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" stroke={isRead ? "#34C759" : "#7A8580"} />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

export default AudioMessagePlayer;
