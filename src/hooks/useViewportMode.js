// @ts-check

import { useEffect, useState } from 'react';

/** @typedef {'mobile' | 'tablet' | 'desktop'} ViewportMode */

/**
 * Resolves the current responsive viewport tier from `window.innerWidth`.
 *
 * @returns {ViewportMode}
 */
export function readViewportMode() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 640) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Subscribes to window resize events and returns the active viewport tier
 * (`'mobile' | 'tablet' | 'desktop'`).
 *
 * @returns {ViewportMode}
 */
export function useViewportMode() {
  const [mode, setMode] = useState(readViewportMode);

  useEffect(() => {
    const onResize = () => setMode(readViewportMode());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return mode;
}
