// @ts-check

// ── Playback timer + route sync ─────────────────────────────────────────────
// The store owns the data; this hook only advances playback on a timer, honours
// reduced motion and keeps `/:algo` in sync with the store.

import { useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SCHEDULERS } from './engine/index.js';
import {
  REDUCED_MOTION_DELAY,
  SPEED_DELAYS,
  useSchedulingStore,
} from './schedulingStore.js';

/** Base route of the scheduling page. */
export const SCHEDULING_BASE_PATH = '/courses/operating-systems/cpu-scheduling';

/**
 * Wires the page to the URL and drives playback.
 *
 * @returns {{ basePath: string, goToAlgo: (id: string) => void }}
 */
export function useScheduling() {
  const { algo } = useParams();
  const navigate = useNavigate();

  const basePath = SCHEDULING_BASE_PATH;

  const playing = useSchedulingStore((state) => state.playing);
  const stepIdx = useSchedulingStore((state) => state.stepIdx);
  const speed = useSchedulingStore((state) => state.speed);
  const algoId = useSchedulingStore((state) => state.algoId);
  const stepCount = useSchedulingStore((state) => state.stepsByAlgo[state.algoId].length);

  useEffect(() => {
    if (algo && SCHEDULERS[algo]) {
      useSchedulingStore.getState().setAlgo(algo);
    }
  }, [algo]);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= stepCount - 1) {
      useSchedulingStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? REDUCED_MOTION_DELAY : (SPEED_DELAYS[speed] ?? SPEED_DELAYS[1]);

    const timer = window.setTimeout(() => {
      useSchedulingStore.getState().advanceTo(useSchedulingStore.getState().stepIdx + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, stepCount, speed]);

  useEffect(() => () => {
    useSchedulingStore.setState({ playing: false });
  }, []);

  const goToAlgo = useCallback((id) => {
    if (!SCHEDULERS[id]) return;
    useSchedulingStore.getState().setAlgo(id);
    navigate(`${SCHEDULING_BASE_PATH}/${id}`);
  }, [navigate]);

  return { basePath, goToAlgo, algoId };
}
