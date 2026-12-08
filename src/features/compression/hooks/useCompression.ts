// @ts-check

// ── Playback timer, run scheduling and reduced motion ──────────────────────
// The store owns all data; this hook only schedules runs, drives the shared
// dock timer, follows the OS motion preference and tears itself down.

import { useEffect, useRef } from 'react';
import { SPEED_DELAYS, useCompressionStore } from '../compressionStore';

/**
 * @param {'lossless'|'lossy'} part
 * @returns {void}
 */
export function useCompression(part: 'lossless'|'lossy' = 'lossless') {
  /** @type {import('react').MutableRefObject<number|null>} */
  const timerRef = useRef<number | null>(null);
  const storePart = useCompressionStore((state) => state.part);
  const algoId = useCompressionStore((state) => state.algoId);
  const input = useCompressionStore((state) => state.input);
  const params = useCompressionStore((state) => state.params);
  const playing = useCompressionStore((state) => state.playing);
  const stepIdx = useCompressionStore((state) => state.stepIdx);
  const steps = useCompressionStore((state) => state.steps);
  const speed = useCompressionStore((state) => state.speed);
  const reducedMotion = useCompressionStore((state) => state.reducedMotion);

  useEffect(() => {
    if (storePart !== part) useCompressionStore.getState().setPart(part);
  }, [part, storePart]);

  // Debounced run: once per settled input/algorithm change, never per render.
  useEffect(() => {
    const id = window.setTimeout(() => useCompressionStore.getState().run(), 120);
    return () => window.clearTimeout(id);
  }, [algoId, input, params]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      return undefined;
    }
    if (stepIdx >= steps.length - 1) {
      useCompressionStore.setState({ playing: false });
      return undefined;
    }
    const delay = reducedMotion ? 0 : ((SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[1]);
    timerRef.current = window.setTimeout(() => {
      const state = useCompressionStore.getState();
      const nextIndex = state.stepIdx + 1;
      useCompressionStore.setState({
        stepIdx: nextIndex,
        playing: nextIndex < state.steps.length - 1,
      });
    }, delay);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [playing, stepIdx, steps.length, speed, reducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => useCompressionStore.getState().setReducedMotion(query.matches);
    handleChange();
    query.addEventListener?.('change', handleChange);
    return () => query.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    const store = useCompressionStore;
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      store.setState(store.getInitialState(), true);
    };
  }, []);
}

export default useCompression;
