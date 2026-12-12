import { useEffect, RefObject } from 'react';

export const useClickOutside = (ref: RefObject<HTMLElement | null>, handler: () => void) => {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };

    document.addEventListener('pointerdown', listener, true);
    document.addEventListener('mousedown', listener, true);
    document.addEventListener('touchstart', listener, true);
    document.addEventListener('click', listener, true);

    return () => {
      document.removeEventListener('pointerdown', listener, true);
      document.removeEventListener('mousedown', listener, true);
      document.removeEventListener('touchstart', listener, true);
      document.removeEventListener('click', listener, true);
    };
  }, [ref, handler]);
};
