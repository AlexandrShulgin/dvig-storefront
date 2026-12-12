import { useState, useCallback, useRef } from 'react';

interface SwipeOptions {
  direction: 'left' | 'right';
  threshold?: number;
  onSwipe: () => void;
}

export const useSwipeToReply = ({ direction, threshold = 60, onSwipe }: SwipeOptions) => {
  const [offsetX, setOffsetX] = useState(0);
  const [isSwipingState, setIsSwipingState] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  
  const startX = useRef(0);
  const startY = useRef(0);
  const isAxisLocked = useRef(false);
  const isHorizontal = useRef(false);
  const isSwiping = useRef(false);

  const onStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    startX.current = 'touches' in e ? e.touches[0].clientX : e.clientX;
    startY.current = 'touches' in e ? e.touches[0].clientY : e.clientY;
    isSwiping.current = true;
    isAxisLocked.current = false;
    isHorizontal.current = false;
    setIsSwipingState(true);
  }, []);

  const onMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isSwiping.current) return;
    const currentX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const currentY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const diffX = currentX - startX.current;
    const diffY = currentY - startY.current;

    if (!isAxisLocked.current) {
      if (Math.abs(diffX) > 8 || Math.abs(diffY) > 8) {
        isAxisLocked.current = true;
        isHorizontal.current = Math.abs(diffX) > Math.abs(diffY);
      }
    }

    if (!isHorizontal.current) return;

    if (e.cancelable && 'touches' in e) {
      e.preventDefault();
    }

    if (Math.abs(diffX) > 8 && !isMoving) {
      setIsMoving(true);
    }

    const maxD = threshold + 24;
    if (direction === 'right') {
      if (diffX > 0) {
        const decayed = maxD * (1 - Math.exp(-diffX / maxD));
        setOffsetX(decayed);
      } else {
        setOffsetX(0);
      }
    } else {
      if (diffX < 0) {
        const decayed = maxD * (1 - Math.exp(-Math.abs(diffX) / maxD));
        setOffsetX(-decayed);
      } else {
        setOffsetX(0);
      }
    }
  }, [direction, threshold, isMoving]);

  const onEnd = useCallback(() => {
    if (!isSwiping.current) return;
    isSwiping.current = false;
    setIsSwipingState(false);

    const absOffset = Math.abs(offsetX);
    if (absOffset >= threshold * 0.75) {
      onSwipe();
    }
    
    setOffsetX(0);
    setTimeout(() => {
      setIsMoving(false);
    }, 80);
  }, [offsetX, threshold, onSwipe]);

  return {
    isMoving,
    offsetX,
    swipeStyle: {
      transform: `translateX(${offsetX}px)`,
      transition: isSwipingState ? 'none' : 'transform 0.28s cubic-bezier(0.2, 0.9, 0.3, 1)'
    },
    swipeHandlers: {
      onMouseDown: onStart,
      onMouseMove: onMove,
      onMouseUp: onEnd,
      onMouseLeave: onEnd,
      onTouchStart: onStart,
      onTouchMove: onMove,
      onTouchEnd: onEnd,
    }
  };
};
