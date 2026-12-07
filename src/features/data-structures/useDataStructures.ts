// @ts-check

import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { DEFAULT_SPEED, SPEED_DELAYS, useDataStructuresStore } from './dataStructuresStore';

/**
 * Owns every side effect of the data-structures feature: seeding on mount,
 * playback timing, cleanup, and URL synchronisation.
 *
 * @param {{ structureId?: string, variant?: string }} route
 * @returns {{ structureId: string, variant: string, basePath: string }}
 */
export function useDataStructures(route : { structureId?: string; variant?: string } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasMounted = useRef(false);
  const structureIdRef = useRef(route.structureId ?? 'array');
  const variantRef = useRef(route.variant ?? 'singly');

  const playing = useDataStructuresStore((state) => state.playing);
  const stepIdx = useDataStructuresStore((state) => state.stepIdx);
  const speed = useDataStructuresStore((state) => state.speed);
  const next = useDataStructuresStore((state) => state.next);

  const basePath = location.pathname.startsWith('/courses/data-structure')
    ? '/courses/data-structure'
    : '/data-structures';

  // Fresh state for every mount; clear it again on unmount.
  useEffect(() => {
    hasMounted.current = true;
    useDataStructuresStore.getState().initialize(
      structureIdRef.current,
      variantRef.current,
    );
    return () => {
      hasMounted.current = false;
      useDataStructuresStore.getState().resetAll();
    };
  }, []);

  // Playback loop. `next` pauses itself when the trace is exhausted.
  useEffect(() => {
    if (!playing) return undefined;
    const delay = (SPEED_DELAYS as Record<number, number>)[speed] ?? SPEED_DELAYS[DEFAULT_SPEED];
    const timer = setTimeout(() => next(), delay);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, speed, next]);

  // Route-driven sync for deep links and browser navigation.
  useEffect(() => {
    if (!hasMounted.current) return;
    const requested = route.structureId ?? 'array';
    const requestedVariant = route.variant ?? 'singly';
    const { structureId, variant } = useDataStructuresStore.getState();
    if (requested === structureId && requestedVariant === variant) return;
    useDataStructuresStore.getState().initialize(requested, requestedVariant);
  }, [route.structureId, route.variant]);

  /**
   * Switches structure and keeps the sidebar highlight on the current route.
   *
   * @param {string} nextStructure
   * @param {string} [nextVariant]
   */
  function goTo(nextStructure: string, nextVariant?: string | null) {
    const slug = nextStructure === 'linked-list'
      ? `${nextVariant ?? 'singly'}-ll`
      : nextStructure;
    useDataStructuresStore.getState().initialize(nextStructure, nextVariant ?? 'singly');
    navigate(`${basePath}/${slug}`);
  }

  return {
    structureId: route.structureId ?? 'array',
    variant: route.variant ?? 'singly',
    basePath,
    goTo,
  };
}

export default useDataStructures;
