// @ts-check

import { useEffect } from 'react';
import { useVisualizerSortingStore } from '../store/useVisualizerSortingStore.js';

/**
 * Playback timer loop hook for the Sorting Visualizer.
 * Subscribes only to playback state and schedules `nextStep` at `speedMs`.
 *
 * @returns {void}
 */
export function useSortingEngine() {
  const isPlaying = useVisualizerSortingStore((s) => s.isPlaying);
  const stepIndex = useVisualizerSortingStore((s) => s.stepIndex);
  const stepsLength = useVisualizerSortingStore((s) => s.steps.length);
  const speedMs = useVisualizerSortingStore((s) => s.speedMs);
  const nextStep = useVisualizerSortingStore((s) => s.nextStep);
  const pause = useVisualizerSortingStore((s) => s.pause);

  useEffect(() => {
    if (!isPlaying) return undefined;

    if (stepIndex >= stepsLength - 1) {
      pause();
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      nextStep();
    }, speedMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isPlaying, stepIndex, stepsLength, speedMs, nextStep, pause]);
}
