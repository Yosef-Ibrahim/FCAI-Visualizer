import { afterEach, describe, expect, it } from 'vitest';
import * as intervalTreeEngine from './engine/intervalTree';
import { inOrder, snapshotNode } from './engine/intervalTree';
import type { IntervalTree } from './engine/intervalTree';
import type { IntervalTreeUrlState } from './intervalTreeUrl';
import { useTreesStore } from './treesStore';

const reset = () => {
  useTreesStore.setState(useTreesStore.getInitialState(), true);
};

afterEach(reset);

describe('interval tree URL restoration', () => {
  it.each([
    {
      operation: 'insert' as const,
      baseIntervals: [{ start: 40, end: 50 }, { start: 20, end: 25 }],
      runIntervals: [{ start: 60, end: 70 }],
      expectedCount: 3,
    },
    {
      operation: 'search' as const,
      baseIntervals: [{ start: 40, end: 50 }, { start: 20, end: 35 }, { start: 30, end: 32 }],
      runIntervals: [{ start: 29, end: 34 }],
      expectedCount: 3,
    },
    {
      operation: 'delete' as const,
      baseIntervals: [{ start: 40, end: 50 }, { start: 20, end: 25 }, { start: 60, end: 70 }],
      runIntervals: [{ start: 20, end: 25 }],
      expectedCount: 2,
    },
  ])('computes the $operation trace, restores settings, and selects the requested step', ({ operation, baseIntervals, runIntervals, expectedCount }) => {
    const state: IntervalTreeUrlState = {
      baseIntervals,
      runIntervals,
      runOperation: operation,
      runQueryMode: 'first',
      operation,
      strategy: 'red-black',
      queryMode: 'all',
      traversal: 'breadth-first',
      speed: 'fast',
      draft: runIntervals.map(({ start, end }) => `${start}, ${end}`).join('\n'),
      stepIndex: 2,
    };

    useTreesStore.getState().restoreIntervalTreeUrlState(state);
    const restored = useTreesStore.getState();
    const tree = restored.tree as IntervalTree;

    expect(restored.type).toBe('interval');
    expect(restored.operation).toBe(operation);
    expect(restored.intervalStrategy).toBe('red-black');
    expect(restored.intervalQueryMode).toBe('all');
    expect(restored.traversal).toBe('breadth-first');
    expect(restored.speed).toBe(2);
    expect(restored.playing).toBe(false);
    expect(restored.steps.length).toBeGreaterThan(0);
    expect(restored.stepIdx).toBe(2);
    expect(restored.intervalUrlStateActive).toBe(true);
    expect(restored.intervalRunContext?.runQueryMode).toBe('first');
    expect(tree.strategy).toBe('red-black');
    expect(inOrder(tree).length).toBe(expectedCount);
  });

  it('keeps unbalanced tree insertion order so a shared run restores the same shape', () => {
    const baseIntervals = [
      { start: 40, end: 50 },
      { start: 20, end: 25 },
      { start: 60, end: 70 },
      { start: 10, end: 15 },
      { start: 30, end: 35 },
    ];
    const state: IntervalTreeUrlState = {
      baseIntervals,
      runIntervals: [{ start: 29, end: 32 }],
      runOperation: 'search',
      runQueryMode: 'all',
      operation: 'search',
      strategy: 'unbalanced',
      queryMode: 'all',
      traversal: 'inorder',
      speed: 'normal',
      draft: '29, 32',
      stepIndex: -1,
    };

    const expectedTree = intervalTreeEngine.fromArray(baseIntervals, 'unbalanced');
    useTreesStore.getState().restoreIntervalTreeUrlState(state);
    const restored = useTreesStore.getState();

    expect(snapshotNode((restored.tree as IntervalTree).root)).toEqual(snapshotNode(expectedTree.root));
    expect(restored.steps).toEqual([]);
    expect(restored.stepIdx).toBe(-1);
    expect(restored.intervalRunContext?.baseIntervals).toEqual(baseIntervals);
  });
});
