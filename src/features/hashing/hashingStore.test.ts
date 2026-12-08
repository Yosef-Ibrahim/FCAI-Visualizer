import { beforeEach, describe, expect, it } from 'vitest';
import { useHashingStore } from './hashingStore';
import { insert } from './engine/index';

function seedWith(keys: number[], strategy = 'linear', size = 7) {
  const state = useHashingStore.getState();
  let table = state.table;
  for (const key of keys) {
    table = insert(table, key).table;
  }
  useHashingStore.setState({ table, strategy, tableSize: size });
}

describe('hashing store', () => {
  beforeEach(() => {
    useHashingStore.setState(useHashingStore.getInitialState(), true);
  });

  it('starts empty in linear mode', () => {
    const state = useHashingStore.getState();
    expect(state.strategy).toBe('linear');
    expect(state.tableSize).toBe(7);
    expect(state.steps).toEqual([]);
    expect(state.stepIdx).toBe(-1);
    expect(state.operation).toBe('insert');
  });

  it('inserts a valid key and shows the final trace step', () => {
    useHashingStore.getState().setDraft('10');
    useHashingStore.getState().runKeyOperation('insert');

    const state = useHashingStore.getState();
    expect(state.table.buckets[3].key).toBe(10);
    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.stepIdx).toBe(state.steps.length - 1);
    expect(state.playing).toBe(false);
    expect(state.inputDraft).toBe('');
    expect(state.notice).toBeNull();
  });

  it('reports validation errors without touching the table', () => {
    useHashingStore.getState().setDraft('not-a-key');
    useHashingStore.getState().runKeyOperation('insert');

    const state = useHashingStore.getState();
    expect(state.steps).toEqual([]);
    expect(state.stepIdx).toBe(-1);
    expect(state.notice).toEqual({ type: 'error', key: 'hashing:errors.integerOnly' });
  });

  it('switches strategy by clearing the table and resetting playback', () => {
    useHashingStore.getState().setDraft('10');
    useHashingStore.getState().runKeyOperation('insert');
    useHashingStore.getState().setStrategy('chaining');

    const state = useHashingStore.getState();
    expect(state.strategy).toBe('chaining');
    expect(state.steps).toEqual([]);
    expect(state.stepIdx).toBe(-1);
    expect(state.playing).toBe(false);
    expect(state.table.buckets.every((bucket) => (bucket.chain ?? []).length === 0)).toBe(true);
  });

  it('resizes the table and resets playback', () => {
    useHashingStore.getState().setDraft('10');
    useHashingStore.getState().runKeyOperation('insert');
    useHashingStore.getState().setTableSize(11);

    const state = useHashingStore.getState();
    expect(state.table.capacity).toBe(11);
    expect(state.tableSize).toBe(11);
    expect(state.steps).toEqual([]);
    expect(state.stepIdx).toBe(-1);
  });

  it('rehashes to the next prime and resets playback', () => {
    seedWith([10, 17, 24]);
    useHashingStore.getState().runRehash();

    const state = useHashingStore.getState();
    expect(state.table.capacity).toBe(17);
    expect(state.tableSize).toBe(17);
    expect(state.steps.at(-1)?.kind).toBe('rehash-done');
    expect(state.stepIdx).toBe(state.steps.length - 1);
    expect(state.playing).toBe(false);
    expect(state.lastOp).toBe('rehash');
  });

  it('loads the sample and clears it', () => {
    useHashingStore.getState().runSample();
    expect(useHashingStore.getState().steps.at(-1)?.kind).toBe('sample');

    useHashingStore.getState().clearTable();
    const state = useHashingStore.getState();
    expect(state.table.buckets.every((bucket) => bucket.state === 'EMPTY')).toBe(true);
    expect(state.steps.at(-1)?.kind).toBe('clear');
  });

  it('controls playback inside the trace bounds', () => {
    useHashingStore.getState().setDraft('10');
    useHashingStore.getState().runKeyOperation('insert');
    const total = useHashingStore.getState().steps.length;

    useHashingStore.getState().togglePlay();
    expect(useHashingStore.getState().playing).toBe(true);
    expect(useHashingStore.getState().stepIdx).toBe(0);

    useHashingStore.getState().seek(999);
    expect(useHashingStore.getState().stepIdx).toBe(total - 1);
    expect(useHashingStore.getState().playing).toBe(false);

    useHashingStore.getState().seek(0);
    useHashingStore.getState().prev();
    expect(useHashingStore.getState().stepIdx).toBe(0);

    useHashingStore.getState().next();
    expect(useHashingStore.getState().stepIdx).toBe(Math.min(1, total - 1));

    useHashingStore.getState().resetPlayback();
    expect(useHashingStore.getState().stepIdx).toBe(-1);
  });

  it('persists the code language and opens the drawer', () => {
    useHashingStore.getState().setLang('cpp');
    useHashingStore.getState().setCodeOpen(true);

    expect(useHashingStore.getState().lang).toBe('cpp');
    expect(useHashingStore.getState().codeOpen).toBe(true);
  });
});
