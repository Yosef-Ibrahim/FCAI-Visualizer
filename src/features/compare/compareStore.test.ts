// @ts-check

import { beforeEach, describe, expect, it } from 'vitest';
import { initialCompareState, useCompareStore } from './compareStore';

const store = () => useCompareStore.getState();

beforeEach(() => {
  useCompareStore.setState(initialCompareState());
});

describe('compareStore setup', () => {
  it('starts on the sorting pair with the default array', () => {
    const state = store();
    expect(state.groupKey).toBe('sorting');
    expect(state.algoA).toBe('bubble');
    expect(state.algoB).toBe('quick');
    expect(state.input).toBe('30, 20, 40, 10, 25, 35, 50');
    expect(state.session).toBeNull();
    expect(state.speed).toBe(3);
  });

  it('resets algorithms, inputs and playback when the group changes', () => {
    store().setField('input', '1, 2');
    store().setGroup('searching');
    expect(store().algoA).toBe('linear-search');
    expect(store().algoB).toBe('binary-search');
    expect(store().input).toBe('30, 20, 40, 10, 25, 35, 50');
    expect(store().target).toBe('35');

    store().setGroup('trees');
    expect(store().input).toBe('10, 20, 30, 40, 50, 60, 70');
    store().setGroup('graph-traversal');
    expect(store().graphInput).toContain('A-B:4');
    store().setGroup('data-structures');
    expect(store().operations).toContain('insert 10');
  });

  it('clears the session and error when an input changes', () => {
    store().prepare();
    expect(store().session).not.toBeNull();
    store().setField('input', '1, 2, 3');
    expect(store().session).toBeNull();
    expect(store().tick).toBe(0);
    expect(store().error).toBeNull();

    store().prepare();
    store().setAlgorithm('A', 'merge');
    expect(store().session).toBeNull();
    expect(store().algoA).toBe('merge');
  });
});

describe('compareStore prepare', () => {
  it('builds one run per sorting algorithm', () => {
    store().prepare();
    const { session, error } = store();
    expect(error).toBeNull();
    expect(session).toHaveLength(2);
    expect(session?.[0].algorithm.id).toBe('bubble');
    expect(session?.[1].algorithm.id).toBe('quick');
    expect(session?.[0].steps.length).toBeGreaterThan(0);
    expect(session?.[0].target).toBeNull();
  });

  it('rejects comparing an algorithm with itself', () => {
    store().setAlgorithm('B', 'bubble');
    store().prepare();
    expect(store().error?.key).toBe('errors.sameAlgo');
    expect(store().session).toBeNull();
  });

  it('sorts the shared array and keeps the target for searching', () => {
    store().setGroup('searching');
    store().setField('input', '40, 10, 30');
    store().setField('target', '30');
    store().prepare();
    const { session, error } = store();
    expect(error).toBeNull();
    expect(session?.[0].input).toEqual([10, 30, 40]);
    expect(session?.[0].target).toBe(30);
    expect(session?.[1].input).toEqual([10, 30, 40]);
  });

  it('reports array, value and target validation errors', () => {
    store().setField('input', '1, x');
    store().prepare();
    expect(store().error?.key).toBe('errors.arrayRange');

    store().setField('input', '1, 2');
    store().setGroup('searching');
    store().setField('input', '100, 2');
    store().prepare();
    expect(store().error?.key).toBe('errors.arrayValues');

    store().setField('input', '1, 2');
    store().setField('target', 'x');
    store().prepare();
    expect(store().error?.key).toBe('errors.target');
    expect(store().session).toBeNull();
  });

  it('parses a graph and shares it between both runs', () => {
    store().setGroup('graph-mst');
    store().prepare();
    const { session, error } = store();
    expect(error).toBeNull();
    expect(session?.[0].algorithm.id).toBe('prim');
    expect(session?.[1].algorithm.id).toBe('kruskal');
    const inputA = session?.[0].input as import('./utils/parsing').ParsedGraph;
    const inputB = session?.[1].input as import('./utils/parsing').ParsedGraph;
    expect(inputA.nodes).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(inputA.start).toBe('A');
    expect(inputA).not.toBe(inputB);
    expect(inputA.edges).toEqual(inputB.edges);
  });

  it('reports graph validation errors', () => {
    store().setGroup('graph-traversal');
    store().setField('graphInput', 'A-B, B-A');
    store().prepare();
    expect(store().error?.key).toBe('errors.duplicateEdge');

    store().setField('graphInput', 'A-A');
    store().prepare();
    expect(store().error?.key).toBe('errors.selfLoop');
  });

  it('runs stack and queue from the same operation list', () => {
    store().setGroup('data-structures');
    store().prepare();
    const { session, error } = store();
    expect(error).toBeNull();
    expect(session?.[0].algorithm.id).toBe('stack-ds');
    expect(session?.[1].algorithm.id).toBe('queue-ds');
    expect(session?.[0].input).toHaveLength(7);
    expect(session?.[0].input).not.toBe(session?.[1].input);
  });

  it('reports operation validation errors', () => {
    store().setGroup('data-structures');
    store().setField('operations', 'insert 10, nope');
    store().prepare();
    expect(store().error?.key).toBe('errors.opItem');

    store().setField('operations', 'delete');
    store().prepare();
    expect(store().error?.key).toBe('errors.needsInsert');
  });

  it('builds tree runs from the insertion order', () => {
    store().setGroup('trees');
    store().setField('input', '10, 20, 30');
    store().prepare();
    const { session, error } = store();
    expect(error).toBeNull();
    expect(session?.[0].algorithm.id).toBe('bst');
    expect(session?.[1].algorithm.id).toBe('avl');
    expect(session?.[0].input).toEqual([10, 20, 30]);
  });

  it('reports tree range and value errors', () => {
    store().setGroup('trees');
    store().setField('input', '10, x');
    store().prepare();
    expect(store().error?.key).toBe('errors.treeRange');

    store().setField('input', '100');
    store().prepare();
    expect(store().error?.key).toBe('errors.treeValues');
  });
});

describe('compareStore presets and playback', () => {
  it('applies the array presets and clears the session', () => {
    store().prepare();
    store().preset('Sorted');
    expect(store().session).toBeNull();
    expect(store().input.split(', ')).toHaveLength(10);
    store().preset('Reversed');
    expect(store().input.split(', ')[0]).toBe('80');
    store().preset('Duplicates');
    expect(store().input).toBe('30, 10, 30, 20, 10, 20, 30, 10');
    store().preset('Random');
    expect(store().input.split(', ')).toHaveLength(10);
  });

  it('applies the graph, operation and tree presets', () => {
    store().setGroup('graph-traversal');
    store().preset('Cycle');
    expect(store().graphInput).toContain('D-A:4');

    store().setGroup('data-structures');
    store().preset('Remove all');
    expect(store().operations).toContain('delete, delete, delete');

    store().setGroup('trees');
    store().preset('Zigzag');
    expect(store().input).toBe('50, 10, 60, 20, 70, 30, 80');
    store().preset('Random');
    expect(store().input.split(', ')).toHaveLength(7);
  });

  it('seeks within the session bounds and stops playback', () => {
    store().prepare();
    store().togglePlay();
    expect(store().playing).toBe(true);

    store().seek(2);
    expect(store().playing).toBe(false);
    expect(store().tick).toBe(2);

    store().seek(9999);
    const total = Math.max(...(store().session ?? []).map((run) => run.steps.length));
    expect(store().tick).toBe(total);

    store().seek(-4);
    expect(store().tick).toBe(0);
  });

  it('toggles play, restarts from the end and advances to the total', () => {
    store().prepare();
    store().togglePlay();
    expect(store().playing).toBe(true);
    store().togglePlay();
    expect(store().playing).toBe(false);

    const total = Math.max(...(store().session ?? []).map((run) => run.steps.length));
    store().seek(total);
    store().togglePlay();
    expect(store().tick).toBe(0);
    expect(store().playing).toBe(true);

    store().advance();
    expect(store().tick).toBe(1);
  });

  it('ignores playback actions without a session and keeps speed', () => {
    store().togglePlay();
    expect(store().playing).toBe(false);
    store().advance();
    expect(store().tick).toBe(0);
    store().setSpeed(10);
    expect(store().speed).toBe(10);
  });

  it('resets back to the initial state', () => {
    store().setGroup('graph-traversal');
    store().prepare();
    store().reset();
    expect(store()).toMatchObject(initialCompareState());
  });
});
