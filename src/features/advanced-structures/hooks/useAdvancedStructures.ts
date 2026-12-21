import { useEffect, useRef } from 'react';
import { STEP_DELAYS } from '../store/advancedStructuresStore';
import type { AdvTopic } from '../store/advancedStructuresStore';
import { useAdvancedStructuresStore } from '../store/advancedStructuresStore';

/** Hydrates one topic, drives the playback timer and resets on unmount. */
export function useAdvancedStructures(topic: AdvTopic): boolean {
  const timerRef = useRef<number | null>(null);
  const playing = useAdvancedStructuresStore((state) => state.playing);
  const stepIdx = useAdvancedStructuresStore((state) => state.stepIdx);
  const steps = useAdvancedStructuresStore((state) => state.steps);
  const speed = useAdvancedStructuresStore((state) => state.speed);
  const isHydrated = useAdvancedStructuresStore(
    (state) => state.isHydrated && state.topic === topic,
  );

  useEffect(() => {
    useAdvancedStructuresStore.getState().load(topic);
    // Hydrate once per topic; the store keeps the build state afterwards.
  }, [topic]);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useAdvancedStructuresStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : (STEP_DELAYS[speed] ?? STEP_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useAdvancedStructuresStore.getState();
      const nextIndex = state.stepIdx + 1;
      useAdvancedStructuresStore.setState({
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
    useAdvancedStructuresStore.setState(useAdvancedStructuresStore.getInitialState(), true);
  }, []);

  return isHydrated;
}

export default useAdvancedStructures;
