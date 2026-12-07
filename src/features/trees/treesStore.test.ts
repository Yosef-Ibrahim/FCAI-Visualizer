import { afterEach, describe, expect, it } from 'vitest';
import { countNodes, inOrder, validateTree } from './engine/intervalTree';
import { useTreesStore } from './treesStore';

const reset = () => {
  const store = useTreesStore.getState();
  store.setType('interval');
  useTreesStore.getState().setIntervalStrategy('avl');
  store.setType('bst');
  store.setOperation('insert');
  store.setDraft('');
};

describe('Interval Tree store integration', () => {
  afterEach(reset);

  it('inserts one interval per line, skipping exact duplicates', () => {
    const store = useTreesStore.getState();
    store.setType('interval');
    store.setDraft('1, 4\n1, 4\n3.5, 6');
    store.run();

    const result = useTreesStore.getState();
    expect(countNodes((result.tree as { root: unknown }).root)).toBe(2);
    expect(result.notice).toBeNull();
    expect(result.steps.some((step) => step.kind === 'duplicate')).toBe(true);
    expect(validateTree(result.tree)).toEqual([]);
  });

  it('performs overlap queries and rebuilds the selected strategy without losing intervals', () => {
    const store = useTreesStore.getState();
    store.setType('interval');
    store.setDraft('1, 4\n3, 7\n10, 12');
    store.run();

    const intervalsBeforeSwitch = inOrder(useTreesStore.getState().tree);
    useTreesStore.getState().setIntervalStrategy('red-black');
    const rebuilt = useTreesStore.getState();
    expect(rebuilt.intervalStrategy).toBe('red-black');
    expect((rebuilt.tree as { strategy: string }).strategy).toBe('red-black');
    expect(inOrder(rebuilt.tree)).toEqual(intervalsBeforeSwitch);
    expect(validateTree(rebuilt.tree)).toEqual([]);

    rebuilt.setOperation('search');
    rebuilt.setIntervalQueryMode('all');
    rebuilt.setDraft('4, 10');
    rebuilt.run();

    const query = useTreesStore.getState();
    expect((query.steps.at(-1)?.roles as { matched?: unknown[] })?.matched).toHaveLength(3);
    expect(query.lastOp).toBe('search');
  });

  it('rejects malformed batches without changing the existing tree', () => {
    const store = useTreesStore.getState();
    store.setType('interval');
    store.setDraft('1, 4');
    store.run();
    const before = useTreesStore.getState().tree;

    useTreesStore.getState().setDraft('3, 2');
    useTreesStore.getState().run();

    const result = useTreesStore.getState();
    expect(result.tree).toBe(before);
    expect(result.notice.key).toBe('trees:visualizer.notice.invalidIntervalRange');
  });
});
