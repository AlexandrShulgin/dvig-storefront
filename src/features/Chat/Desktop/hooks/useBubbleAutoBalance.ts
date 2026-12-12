import { useRef, useLayoutEffect, useEffect, type DependencyList } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const useBubbleAutoBalance = (dependencies: DependencyList) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const metaRef = useRef<HTMLSpanElement>(null);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    const metaEl = metaRef.current;
    if (!container || !textEl || !metaEl) return;

    container.style.maxWidth = '';

    const checkIsMetaAlone = (): boolean => {
      const range = document.createRange();
      range.selectNodeContents(textEl);
      try {
        range.setEndBefore(metaEl);
      } catch {
        return false;
      }
      const rects = range.getClientRects();
      if (rects.length === 0) return false;
      const lastTextLine = rects[rects.length - 1];
      const metaRect = metaEl.getBoundingClientRect();

      return metaRect.top > lastTextLine.bottom - 4;
    };

    const balance = () => {
      container.style.maxWidth = '';
      if (!checkIsMetaAlone()) return;

      const initialWidth = container.offsetWidth;
      if (!initialWidth || initialWidth < 160) return;

      const minWidth = 140;
      let targetWidth = initialWidth - 8;
      let maxSteps = 12;

      while (targetWidth >= minWidth && maxSteps > 0) {
        maxSteps--;
        container.style.maxWidth = `${targetWidth}px`;
        if (!checkIsMetaAlone()) {
          return;
        }
        targetWidth -= 8;
      }

      if (targetWidth < minWidth || maxSteps <= 0) {
        container.style.maxWidth = '';
      }
    };

    balance();
  }, dependencies);

  return { containerRef, textRef, metaRef };
};

export default useBubbleAutoBalance;
