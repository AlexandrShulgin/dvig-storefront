import { useEffect } from 'react';

let lockCount = 0;
let savedScrollY = 0;
let originalStyles: {
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyPaddingRight: string;
  bodyOverscroll: string;
  htmlOverflow: string;
  htmlOverscroll: string;
} | null = null;

const acquireLock = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (lockCount === 0) {
    savedScrollY =
      window.scrollY ??
      window.pageYOffset ??
      document.documentElement.scrollTop ??
      document.body.scrollTop ??
      0;
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

    originalStyles = {
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyLeft: document.body.style.left,
      bodyRight: document.body.style.right,
      bodyWidth: document.body.style.width,
      bodyPaddingRight: document.body.style.paddingRight,
      bodyOverscroll: document.body.style.overscrollBehavior,
      htmlOverflow: document.documentElement.style.overflow,
      htmlOverscroll: document.documentElement.style.overscrollBehavior,
    };

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overscrollBehavior = 'none';

    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }
  }

  lockCount++;
};

const releaseLock = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (lockCount <= 0) return;

  lockCount--;

  if (lockCount === 0) {
    if (originalStyles) {
      document.body.style.overflow = originalStyles.bodyOverflow;
      document.body.style.position = originalStyles.bodyPosition;
      document.body.style.top = originalStyles.bodyTop;
      document.body.style.left = originalStyles.bodyLeft;
      document.body.style.right = originalStyles.bodyRight;
      document.body.style.width = originalStyles.bodyWidth;
      document.body.style.paddingRight = originalStyles.bodyPaddingRight;
      document.body.style.overscrollBehavior = originalStyles.bodyOverscroll;

      document.documentElement.style.overflow = originalStyles.htmlOverflow;
      document.documentElement.style.overscrollBehavior = originalStyles.htmlOverscroll;
      originalStyles = null;
    }

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, savedScrollY);
    document.documentElement.style.scrollBehavior = prevScrollBehavior;
  }
};

export const useScrollLock = (lock: boolean) => {
  useEffect(() => {
    if (!lock) return;

    acquireLock();

    return () => {
      releaseLock();
    };
  }, [lock]);
};
