
export const parseDurationToSeconds = (dur?: string | number | null): number => {
  if (dur === undefined || dur === null) return 0;
  if (typeof dur === 'number') return isFinite(dur) && dur > 0 ? dur : 0;
  const str = String(dur).trim();
  if (!str) return 0;
  if (str.includes(':')) {
    const parts = str.split(':').map(Number);
    if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
    if (parts.length === 3) return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  }
  const num = Number(str);
  return isFinite(num) && num > 0 ? num : 0;
};

export const audioDurationCache = new Map<string, number>();
export const audioWaveformCache = new Map<string, number[]>();

export const MIN_VOICE_BUBBLE_WIDTH = 175;
export const MAX_VOICE_BUBBLE_WIDTH = 295;
export const MIN_VOICE_DURATION = 2;
export const MAX_VOICE_DURATION = 60;

export const getVoiceBubbleWidth = (durationSec?: number | null): number => {
  if (!durationSec || durationSec <= MIN_VOICE_DURATION) {
    return MIN_VOICE_BUBBLE_WIDTH;
  }
  if (durationSec >= MAX_VOICE_DURATION) {
    return MAX_VOICE_BUBBLE_WIDTH;
  }

  const progress = (durationSec - MIN_VOICE_DURATION) / (MAX_VOICE_DURATION - MIN_VOICE_DURATION);
  const curved = Math.pow(progress, 0.7);
  return Math.round(MIN_VOICE_BUBBLE_WIDTH + curved * (MAX_VOICE_BUBBLE_WIDTH - MIN_VOICE_BUBBLE_WIDTH));
};

export const samplePeaks = (sourcePeaks: number[], targetCount: number): number[] => {
  if (!sourcePeaks || sourcePeaks.length === 0 || targetCount <= 0) return [];
  return Array.from({ length: targetCount }, (_, i) => {
    const idx = Math.min(
      sourcePeaks.length - 1,
      Math.floor((i / targetCount) * sourcePeaks.length)
    );
    return sourcePeaks[idx];
  });
};

export const generateSmoothSpeechWaveform = (seedStr: string = '', count: number = 38): number[] => {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    const w1 = Math.sin(i * 0.45 + (absHash % 11)) * 4.0;
    const w2 = Math.cos(i * 0.85 + (absHash % 7)) * 2.5;
    const w3 = Math.sin(i * 1.6 + (absHash % 5)) * 2.0;
    const envelope = Math.sin(Math.PI * Math.pow(t, 0.85));
    const rawVal = 7 + (w1 + w2 + w3) * envelope;
    return Math.max(4, Math.min(16, Math.round(rawVal)));
  });
};

