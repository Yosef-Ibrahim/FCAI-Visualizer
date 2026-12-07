// @ts-check

import { useEffect } from 'react';
import { getAlgorithmsByCategory } from '../../application/AlgorithmRegistry';
import { useCompareStore } from './compareStore';
import { GROUPS } from './utils/config';
import { graphNodes } from './utils/parsing';

/**
 * Compare lifecycle: the playback timer and the unmount reset. Setup, runs and
 * playback live in the store; panels only receive props.
 */
export function useCompare() {
  const state = useCompareStore();
  const group = GROUPS[state.groupKey as keyof typeof GROUPS] as { category: string; defaults: readonly string[]; ids?: readonly string[]; input?: string };
  const total = state.session
    ? Math.max(...state.session.map((/** @type {any} */ run) => run.steps.length))
    : 0;
  const isPlaying = state.playing && state.tick < total;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => useCompareStore.getState().advance(), 1000 / state.speed);
    return () => clearTimeout(timer);
  }, [isPlaying, state.tick, state.speed]);

  useEffect(() => () => {
    useCompareStore.getState().reset();
  }, []);

  const algorithms = getAlgorithmsByCategory(group.category)
    .filter((/** @type {any} */ algorithm) => !group.ids || group.ids.includes(algorithm.id));
  const isSearching = group.category === 'searching';
  const isGraph = group.input === 'graph';
  const isOperations = group.input === 'operations';
  const isTrees = group.input === 'tree';
  const presets = isGraph
    ? ['Weighted', 'Cycle', 'Grid']
    : isOperations
      ? ['LIFO vs FIFO', 'Remove all', 'Interleaved']
      : isTrees
        ? ['Sorted', 'Zigzag', 'Duplicates', 'Random']
        : ['Random', 'Sorted', 'Reversed', 'Duplicates'];

  return {
    ...state,
    group,
    total,
    isPlaying,
    algorithms,
    isSearching,
    isGraph,
    isOperations,
    isTrees,
    presets,
    availableNodes: isGraph ? graphNodes(state.graphInput) : [],
  };
}

export default useCompare;
