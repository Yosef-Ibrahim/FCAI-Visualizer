// Playback timer for the segment tree. The store owns all data; this hook only
// drives the timer, honours reduced motion and resets on unmount.
import { useEffect, useRef } from 'react';
import { SEGMENT_SPEED_DELAYS, useSegmentTreeStore } from '../store/segmentTreeStore';

export function useSegmentTree(): void {
  const timerRef = useRef<number | null>(null);
  const playing = useSegmentTreeStore((state) => state.playing);
  const stepIdx = useSegmentTreeStore((state) => state.stepIdx);
  const steps = useSegmentTreeStore((state) => state.steps);
  const speed = useSegmentTreeStore((state) => state.speed);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useSegmentTreeStore.setState({ playing: false });
      return undefined;
    }
    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : (SEGMENT_SPEED_DELAYS[speed] ?? SEGMENT_SPEED_DELAYS[1]);
    timerRef.current = window.setTimeout(() => {
      const state = useSegmentTreeStore.getState();
      const nextIndex = state.stepIdx + 1;
      useSegmentTreeStore.setState({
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
    useSegmentTreeStore.setState(useSegmentTreeStore.getInitialState(), true);
  }, []);
}

export default useSegmentTree;
