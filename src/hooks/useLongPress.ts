import { useCallback, useRef, useState } from 'react';

export type LongPressEvent = React.TouchEvent | React.MouseEvent;

interface LongPressOptions {
  delay?: number;
  threshold?: number;
  shouldPreventDefault?: boolean;
}

export const useLongPress = (
  onLongPress: (e: LongPressEvent) => void,
  onClick?: (e: LongPressEvent) => void,
  { delay = 500, threshold = 8 }: LongPressOptions = {}
) => {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const timeout = useRef<NodeJS.Timeout | null>(null);
  const startCoords = useRef<{ x: number; y: number } | null>(null);
  const isTriggered = useRef(false);

  const start = useCallback(
    (event: React.TouchEvent | React.MouseEvent) => {
      if (!onLongPress) return;

      if ('touches' in event) {
        if (event.touches.length > 1) return;
        startCoords.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY
        };
      } else {
        if (event.button !== 0) return;
        startCoords.current = {
          x: event.clientX,
          y: event.clientY
        };
      }

      isTriggered.current = false;
      setLongPressTriggered(false);

      if (timeout.current) clearTimeout(timeout.current);

      timeout.current = setTimeout(() => {
        isTriggered.current = true;
        setLongPressTriggered(true);
        onLongPress(event);
      }, delay);
    },
    [onLongPress, delay]
  );

  const move = useCallback(
    (event: React.TouchEvent | React.MouseEvent) => {
      if (!timeout.current || !startCoords.current) return;

      let currentX = 0;
      let currentY = 0;

      if ('touches' in event) {
        if (event.touches.length === 0) return;
        currentX = event.touches[0].clientX;
        currentY = event.touches[0].clientY;
      } else {
        currentX = event.clientX;
        currentY = event.clientY;
      }

      const diffX = Math.abs(currentX - startCoords.current.x);
      const diffY = Math.abs(currentY - startCoords.current.y);

      if (diffX > threshold || diffY > threshold) {
        if (timeout.current) {
          clearTimeout(timeout.current);
          timeout.current = null;
        }
        startCoords.current = null;
      }
    },
    [threshold]
  );

  const clear = useCallback(
    (event: React.TouchEvent | React.MouseEvent, shouldTriggerClick = true) => {
      if (timeout.current) {
        clearTimeout(timeout.current);
        timeout.current = null;
      }
      startCoords.current = null;

      if (shouldTriggerClick && !isTriggered.current && onClick) {
        onClick(event);
      }
      isTriggered.current = false;
      setLongPressTriggered(false);
    },
    [onClick]
  );

  return {
    onMouseDown: (e: React.MouseEvent) => start(e),
    onTouchStart: (e: React.TouchEvent) => start(e),
    onMouseMove: (e: React.MouseEvent) => move(e),
    onTouchMove: (e: React.TouchEvent) => move(e),
    onMouseUp: (e: React.MouseEvent) => clear(e),
    onMouseLeave: (e: React.MouseEvent) => clear(e, false),
    onTouchEnd: (e: React.TouchEvent) => clear(e),
    onTouchCancel: (e: React.TouchEvent) => clear(e, false)
  };
};

export default useLongPress;
