
type AudioPlayListener = (activeId: string) => void;

class GlobalAudioBus {
  private listeners = new Set<AudioPlayListener>();
  private activeId: string | null = null;
  private hasInitializedMediaCapture = false;

  constructor() {
    this.initMediaCapture();
  }

  private initMediaCapture() {
    if (typeof window === 'undefined' || this.hasInitializedMediaCapture) return;
    this.hasInitializedMediaCapture = true;

    document.addEventListener(
      'play',
      (e) => {
        const target = e.target as HTMLMediaElement;
        if (!target || !target.tagName) return;

        const allMedia = document.querySelectorAll<HTMLMediaElement>('audio, video');
        allMedia.forEach((media) => {
          if (media !== target && !media.paused) {
            media.pause();
          }
        });
      },
      true
    );
  }

  play(id: string) {
    this.activeId = id;
    this.listeners.forEach((listener) => {
      try {
        listener(id);
      } catch (err) {
        console.error('AudioBus listener error:', err);
      }
    });
  }

  stop(id?: string) {
    if (!id || this.activeId === id) {
      this.activeId = null;
      this.listeners.forEach((listener) => {
        try {
          listener('');
        } catch (err) {
          console.error('AudioBus listener error:', err);
        }
      });
    }
  }

  subscribe(listener: AudioPlayListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getActiveId() {
    return this.activeId;
  }
}

export const globalAudioBus = new GlobalAudioBus();

