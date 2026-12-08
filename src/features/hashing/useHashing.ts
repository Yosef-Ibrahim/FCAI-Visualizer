// @ts-check

// ── Playback timer ──────────────────────────────────────────────────────────
// The store owns every piece of data and playback state; this hook only drives
// the timer, honours reduced motion and tears itself down on unmount.

import { useEffect, useRef } from 'react';
import { SPEED_DELAYS, useHashingStore } from './hashingStore';

/**
 * Wires the shared playback dock to the hashing store.
 *
 * @returns {void}
 */
export function useHashing() {
  /** @type {import('react').MutableRefObject<number | null>} */
  const timerRef = useRef<number | null>(null);
  const playing = useHashingStore((state) => state.playing);
  const stepIdx = useHashingStore((state) => state.stepIdx);
  const steps = useHashingStore((state) => state.steps);
  const speed = useHashingStore((state) => state.speed);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useHashingStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : ((SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useHashingStore.getState();
      const nextIndex = state.stepIdx + 1;
      useHashingStore.setState({
        stepIdx: nextIndex,
        playing: nextIndex < state.steps.length - 1,
      });
    }, delay);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [playing, stepIdx, steps, speed]);

  // Leaving the route (or a locale-driven remount) clears the table so the next
  // visit starts from a clean trace.
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    useHashingStore.setState(useHashingStore.getInitialState(), true);
  }, []);
}

export default useHashing;
