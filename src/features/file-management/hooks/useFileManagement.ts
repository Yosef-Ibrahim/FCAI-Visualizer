// @ts-check

// ── Playback timer & unmount lifecycle ──────────────────────────────────────
// Mirrors `useHashing.js`: drives PlaybackDock stepping, collapses delay to 0
// when reduced motion is preferred, and resets store state on unmount.

import { useEffect, useRef } from 'react';
import { SPEED_DELAYS, useFileManagementStore } from '../fileManagementStore';

export function useFileManagement() {
  /** @type {import('react').MutableRefObject<number | null>} */
  const timerRef = useRef<number | null>(null);
  const playing = useFileManagementStore((state) => state.playing);
  const stepIdx = useFileManagementStore((state) => state.stepIdx);
  const steps = useFileManagementStore((state) => state.steps);
  const speed = useFileManagementStore((state) => state.speed);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useFileManagementStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : ((SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useFileManagementStore.getState();
      const nextIndex = state.stepIdx + 1;
      useFileManagementStore.setState({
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
    useFileManagementStore.setState(useFileManagementStore.getInitialState(), true);
  }, []);
}

export default useFileManagement;
