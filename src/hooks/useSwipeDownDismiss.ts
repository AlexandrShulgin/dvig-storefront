'use client';

import { useRef, useState, useCallback, useEffect } from 'react';

interface UseSwipeDownDismissOptions {
  onDismiss: () => void;
  isOpen: boolean;
  canDismiss?: () => boolean;
  threshold?: number;
}

export const useSwipeDownDismiss = ({
  onDismiss,
  isOpen,
  canDismiss,
  threshold = 85,
}: UseSwipeDownDismissOptions) => {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const currentYRef = useRef(0);
  const isLockedRef = useRef(false);
  const isVerticalRef = useRef(false);
  const lastTimeRef = useRef(0);
  const lastYRef = useRef(0);
  const velocityYRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      setDragY(0);
      setIsDragging(false);
      setIsDismissing(false);
    }
  }, [isOpen]);

  const onTouchStart = useCallback(
    (e: React.TouchEvent | TouchEvent) => {
      if (canDismiss && !canDismiss()) {
        isLockedRef.current = false;
        isVerticalRef.current = false;
        return;
      }
      const touch = (e as TouchEvent).touches?.[0] || (e as React.TouchEvent).touches?.[0];
      if (!touch) return;
      startYRef.current = touch.clientY;
      startXRef.current = touch.clientX;
      currentYRef.current = touch.clientY;
      lastYRef.current = touch.clientY;
      lastTimeRef.current = Date.now();
      velocityYRef.current = 0;
      isLockedRef.current = false;
      isVerticalRef.current = false;
    },
    [canDismiss]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent | TouchEvent) => {
      if (canDismiss && !canDismiss()) return;
      const touch = (e as TouchEvent).touches?.[0] || (e as React.TouchEvent).touches?.[0];
      if (!touch) return;

      const diffY = touch.clientY - startYRef.current;
      const diffX = touch.clientX - startXRef.current;

      const now = Date.now();
      const dt = now - lastTimeRef.current;
      if (dt > 0) {
        velocityYRef.current = (touch.clientY - lastYRef.current) / dt;
      }
      lastTimeRef.current = now;
      lastYRef.current = touch.clientY;

      if (!isLockedRef.current) {
        if (Math.abs(diffY) > 6 || Math.abs(diffX) > 6) {
          isLockedRef.current = true;
          if (diffY > 4 && Math.abs(diffY) > Math.abs(diffX) * 1.1) {
            isVerticalRef.current = true;
            setIsDragging(true);
          } else {
            isVerticalRef.current = false;
          }
        }
        return;
      }

      if (isVerticalRef.current && diffY > 0) {
        if (e.cancelable) {
          e.preventDefault();
        }
        setDragY(diffY);
      }
    },
    [canDismiss]
  );

  const onTouchEnd = useCallback(() => {
    if (!isVerticalRef.current) {
      isLockedRef.current = false;
      setIsDragging(false);
      setDragY(0);
      return;
    }

    const finalY = lastYRef.current - startYRef.current;
    const finalVelocity = velocityYRef.current;

    isLockedRef.current = false;
    isVerticalRef.current = false;
    setIsDragging(false);

    if (finalY > threshold || (finalY > 40 && finalVelocity > 0.45)) {
      setIsDismissing(true);
      onDismiss();
    } else {
      setDragY(0);
    }
  }, [onDismiss, threshold]);

  const dragProgress = Math.min(1, Math.max(0, dragY / 320));
  const backdropOpacity = isDismissing ? 0 : Math.max(0.2, 1 - dragProgress * 0.75);
  const contentScale = isDismissing ? 0.82 : Math.max(0.85, 1 - dragProgress * 0.12);
  const contentTransform = isDismissing
    ? 'translate3d(0, 100vh, 0) scale(0.82)'
    : `translate3d(0, ${dragY}px, 0) scale(${contentScale})`;

  const transitionStyle = isDragging
    ? 'none'
    : 'transform 0.28s cubic-bezier(0.25, 0.9, 0.35, 1), opacity 0.25s ease';

  return {
    dragY,
    isDragging,
    isDismissing,
    backdropOpacity,
    contentTransform,
    transitionStyle,
    gestureProps: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
    },
  };
};

export default useSwipeDownDismiss;
