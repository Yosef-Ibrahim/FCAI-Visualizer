// @ts-check

// ── Algorithm design playback + URL sync ────────────────────────────────────
// The store owns all data and playback state; this hook hydrates the family
// from the route, keeps `/.../<algo>` deep links in sync, drives the timer and
// resets the store on unmount.

import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { FAMILY_STRATEGIES } from '../engine/index';
import { FAMILY_PATHS } from '../routes';
import { SPEED_DELAYS, useAlgorithmDesignStore } from '../store/algorithmDesignStore';

/**
 * @param {'dp' | 'greedy'} family
 * @returns {{ selectAlgo: (id: string) => void }}
 */
export function useAlgorithmDesign(family: 'dp' | 'greedy') {
  const { algo: urlAlgo } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  /** @type {import('react').MutableRefObject<number | null>} */
  const timerRef = useRef<number | null>(null);

  const playing = useAlgorithmDesignStore((state) => state.playing);
  const stepIdx = useAlgorithmDesignStore((state) => state.stepIdx);
  const steps = useAlgorithmDesignStore((state) => state.steps);
  const speed = useAlgorithmDesignStore((state) => state.speed);

  useEffect(() => {
    useAlgorithmDesignStore.getState().load(family, urlAlgo);
    // Hydrate once per family; later URL changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [family]);

  useEffect(() => {
    if (!urlAlgo) return;
    const state = useAlgorithmDesignStore.getState();
    if (state.family !== family) return;
    if (!FAMILY_STRATEGIES[family][urlAlgo]) return;
    if (state.algoId !== urlAlgo) state.selectAlgo(urlAlgo);
  }, [urlAlgo, family]);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useAlgorithmDesignStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : ((SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useAlgorithmDesignStore.getState();
      const nextIndex = state.stepIdx + 1;
      useAlgorithmDesignStore.setState({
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
    useAlgorithmDesignStore.setState(useAlgorithmDesignStore.getInitialState(), true);
  }, []);

  /**
   * Selects an algorithm and mirrors it into the deep link (legacy `replace`).
   *
   * @param {string} id
   */
  const selectAlgo = (id: string) => {
    if (!useAlgorithmDesignStore.getState().selectAlgo(id)) return;
    const prefix = FAMILY_PATHS[family];
    if (location.pathname.startsWith(prefix)) {
      navigate(`${prefix}/${id}`, { replace: true });
    }
  };

  return { selectAlgo };
}

export default useAlgorithmDesign;
