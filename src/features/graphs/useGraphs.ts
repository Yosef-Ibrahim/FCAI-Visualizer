// @ts-check

// ── Graph feature side effects ──────────────────────────────────────────────
// The store owns all state; this hook only drives the playback timer, keeps the
// active algorithm in sync with the URL and clears the store on unmount.

import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { SPEED_DELAYS, useGraphsStore } from './graphsStore';

/**
 * @param {{ algo?: string }} route
 * @returns {{ basePath: string, goToAlgo: (algo: string) => void }}
 */
export function useGraphs(route: { algo?: string } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const mounted = useRef(false);
  const routeAlgo = route.algo;

  const playing = useGraphsStore((state) => state.playing);
  const stepIdx = useGraphsStore((state) => state.stepIdx);
  const speed = useGraphsStore((state) => state.speed);
  const next = useGraphsStore((state) => state.next);

  const basePath = location.pathname.startsWith('/courses/data-structure/graphs')
    ? '/courses/data-structure/graphs'
    : '/graphs';

  useEffect(() => {
    mounted.current = true;
    if (routeAlgo) useGraphsStore.getState().setAlgo(routeAlgo);
    return () => {
      mounted.current = false;
      useGraphsStore.getState().resetAll();
    };
    // The route algorithm is handled by the effect below; this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mounted.current || !routeAlgo) return;
    useGraphsStore.getState().setAlgo(routeAlgo);
  }, [routeAlgo]);

  useEffect(() => {
    if (!playing) return undefined;
    const delay = (SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[1];
    const timer = setTimeout(() => next(), delay);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, speed, next]);

  /**
   * Switches algorithm while staying on the current route family.
   *
   * @param {string} algo
   */
  function goToAlgo(algo: string) {
    useGraphsStore.getState().setAlgo(algo);
    navigate(`${basePath}/${algo}`);
  }

  return { basePath, goToAlgo };
}

export default useGraphs;
