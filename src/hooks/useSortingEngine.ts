import { useEffect } from 'react';
import { useVisualizerSortingStore } from '../store/useVisualizerSortingStore';

interface SortingPlaybackSlice {
  isPlaying: boolean;
  stepIndex: number;
  steps: unknown[];
  speedMs: number;
  nextStep: () => void;
  pause: () => void;
}

/**
 * Playback timer loop hook for the Sorting Visualizer.
 * Subscribes only to playback state and schedules `nextStep` at `speedMs`.
 */
export function useSortingEngine(): void {
  const isPlaying = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.isPlaying);
  const stepIndex = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.stepIndex);
  const stepsLength = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.steps.length);
  const speedMs = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.speedMs);
  const nextStep = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.nextStep);
  const pause = useVisualizerSortingStore((s: SortingPlaybackSlice) => s.pause);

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
