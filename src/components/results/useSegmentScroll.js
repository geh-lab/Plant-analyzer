import { useRef } from 'react';

// Allow vertical page scrolling over a held segment, while Glisse handles horizontal drags.
export function useSegmentScroll() {
  const start = useRef(null);
  function clear() {
    start.current = null;
  }
  return {
    onTouchStartCapture(event) {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchMoveCapture(event) {
      const from = start.current;
      const next = event.touches[0];
      if (from && next && Math.abs(next.clientY - from.clientY) > Math.abs(next.clientX - from.clientX)) {
        event.stopPropagation();
      }
    },
    onTouchEndCapture: clear,
    onTouchCancelCapture: clear
  };
}
