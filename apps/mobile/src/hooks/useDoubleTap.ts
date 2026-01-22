import { useRef, useCallback } from 'react';

export const useDoubleTap = (
  onDoubleTap: () => void,
  onSingleTap?: () => void,
  delay = 300
) => {
  const lastTap = useRef<number>(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTap = useCallback(() => {
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < delay) {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      onDoubleTap();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
      if (onSingleTap) {
        timer.current = setTimeout(() => {
          onSingleTap();
          timer.current = null;
          lastTap.current = 0;
        }, delay);
      }
    }
  }, [onDoubleTap, onSingleTap, delay]);

  return handleTap;
};
