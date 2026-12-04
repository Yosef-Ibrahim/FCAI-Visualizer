// @ts-check

// ── Playback timer ──────────────────────────────────────────────────────────
// The store owns every piece of data and playback state; this hook only drives
// the timer, honours reduced motion and tears itself down on unmount.

import { useEffect, useRef } from 'react';
import { SPEED_DELAYS, useTreesStore } from './treesStore.js';

export function useTrees() {
  /** @type {import('react').MutableRefObject<number | null>} */
  const timerRef = useRef(null);
  const playing = useTreesStore((state) => state.playing);
  const stepIdx = useTreesStore((state) => state.stepIdx);
  const steps = useTreesStore((state) => state.steps);
  const speed = useTreesStore((state) => state.speed);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useTreesStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : (SPEED_DELAYS[speed] ?? SPEED_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useTreesStore.getState();
      const nextIndex = state.stepIdx + 1;
      useTreesStore.setState({
        stepIdx: nextIndex,
        playing: nextIndex < state.steps.length - 1,
      });
    }, delay);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [playing, stepIdx, steps, speed]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    useTreesStore.setState(useTreesStore.getInitialState(), true);
  }, []);
}

export default useTrees;
