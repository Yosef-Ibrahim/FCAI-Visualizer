import { describe, expect, it } from 'vitest';
import {
  buildTrace,
  compareRangeUpdate,
  createTree,
  createTreeFromTags,
  metricOf,
  nextPowerOfTwo,
  pointUpdateTrace,
  queryTrace,
  rangeUpdateTrace,
  tagsOf,
} from './segmentTree';
import type { SegmentMode } from './segmentTree';
import {
  parseSegmentTreeUrlState,
  writeSegmentTreeUrlState,
} from '../segmentTreeUrl';
import type { SegmentTreeUrlState } from '../segmentTreeUrl';
import { parseArrayInput, parseArgsInput } from '../utils/parsing';
import { useSegmentTreeStore } from '../store/segmentTreeStore';

const MODES: readonly SegmentMode[] = ['sum', 'min', 'max'];

function brute(mode: SegmentMode, values: number[]): number {
  if (mode === 'min') return Math.min(...values);
  if (mode === 'max') return Math.max(...values);
  return values.reduce((total, value) => total + value, 0);
}

describe('segment tree engine', () => {
  it('pads to the next power of two and explains indexing and padding', () => {
    const result = buildTrace([4, 2, 7, 1, 3, 6], 'sum', true);
    const snapshot = result.tree;
    expect(nextPowerOfTwo(6)).toBe(8);
    expect(snapshot.m).toBe(8);
    expect(snapshot.capacity).toBe(24);
    expect(snapshot.nodes[1].l).toBe(0);
    expect(snapshot.nodes[1].r).toBe(7);
    expect(snapshot.nodes[14].padding).toBe(true);
    expect(snapshot.nodes[15].padding).toBe(true);
    const keys = result.steps.map((step) => step.msgKey);
    expect(keys).toContain('segmentTree:steps.buildSizing');
    expect(keys).toContain('segmentTree:steps.buildIndexing');
    expect(keys).toContain('segmentTree:steps.buildPadding');
    expect(keys).toContain('segmentTree:steps.buildPaddingLeaf');
    expect(keys).toContain('segmentTree:steps.buildCombine');
    expect(result.steps[result.steps.length - 1].codeTrace).toEqual({ functionKey: 'build', stepId: 'complete' });
  });

  it('matches brute force for sum, min and max queries', () => {
    const values = [4, -2, 7, 1, 3, 6, 0, 5];
    for (const mode of MODES) {
      const tree = createTree(values, mode, true);
      for (let lo = 0; lo < values.length; lo += 1) {
        for (let hi = lo; hi < values.length; hi += 1) {
          const trace = queryTrace(tree, lo, hi, mode, true);
          expect(trace.result).toBe(brute(mode, values.slice(lo, hi + 1)));
        }
      }
    }
  });

  it('pushes a lazy tag when a later query only partly covers the node', () => {
    const values = [4, 2, 7, 1, 3, 6];
    const base = createTree(values, 'sum', true);
    const update = rangeUpdateTrace(base, 0, 5, 4, 'sum', true);
    const tagged = tagsOf(update.tree);
    expect(tagged.length).toBeGreaterThan(0);
    const query = queryTrace(update.tree, 1, 3, 'sum', true);
    const keys = query.steps.map((step) => step.msgKey);
    expect(keys).toContain('segmentTree:steps.queryPush');
    expect(query.result).toBe(2 + 4 + 7 + 4 + 1 + 4);
    const full = queryTrace(update.tree, 0, 5, 'sum', true);
    expect(full.steps.some((step) => step.msgKey === 'segmentTree:steps.queryFullTagged')).toBe(true);
    expect(full.result).toBe(values.reduce((a, b) => a + b, 0) + 6 * 4);
  });

  it('rebuilds the exact tree from base values and pending tags', () => {
    const values = [4, 2, 7, 1, 3, 6];
    const mode: SegmentMode = 'max';
    const base = createTree(values, mode, true);
    const update = rangeUpdateTrace(base, 1, 4, 3, mode, true);
    const tags = tagsOf(update.tree);
    const restored = createTreeFromTags(update.values, tags, mode, true);
    const before = update.tree;
    for (let id = 1; id <= 2 * base.m - 1; id += 1) {
      expect(restored.nodes[id].lazy).toBe(before.nodes[id].lazy);
      for (const m of MODES) {
        expect(metricOf(m, restored.nodes[id])).toBe(metricOf(m, before.nodes[id]));
      }
    }
  });

  it('point update walks back up and reports exactly the changed nodes', () => {
    const base = createTree([4, 2, 7, 1, 3, 6], 'sum', true);
    const trace = pointUpdateTrace(base, 2, 5, 'sum', true);
    const last = trace.steps[trace.steps.length - 1];
    expect(last.msgKey).toBe('segmentTree:steps.pointComplete');
    expect(trace.values[2]).toBe(5);
    const changed = trace.steps
      .filter((step) => step.msgKey === 'segmentTree:steps.pointRecomputeChanged')
      .map((step) => step.roles.current);
    expect(changed.length).toBeGreaterThan(0);
    expect(last.roles.changed).toEqual(expect.arrayContaining(changed as number[]));
    expect(trace.steps.some((step) => step.msgKey === 'segmentTree:steps.pointLeaf')).toBe(true);
  });

  it('lazy range update visits fewer nodes than the naive one', () => {
    const base = createTree([4, 2, 7, 1, 3, 6], 'sum', true);
    const compare = compareRangeUpdate(base, 1, 4, 4, 'sum');
    expect(compare.lazy.visits).toBeLessThan(compare.naive.visits);
    expect(compare.lazy.values).toEqual(compare.naive.values);
    expect(compare.lazy.values).toEqual([4, 6, 11, 5, 7, 6]);
    expect(compare.lazy.tagsPlaced).toBeGreaterThan(0);
    expect(compare.lazy.steps[compare.lazy.steps.length - 1].msgKey).toBe('segmentTree:steps.rangeCompleteLazy');
    expect(compare.naive.steps[compare.naive.steps.length - 1].msgKey).toBe('segmentTree:steps.rangeCompleteNaive');
  });
});

describe('segment tree deep links', () => {
  const state: SegmentTreeUrlState = {
    baseValues: [4, 2, 7, 1, 3, 6],
    baseTags: [{ id: 2, delta: 4 }],
    runOperation: 'update',
    runUpdateType: 'range',
    operation: 'update',
    updateType: 'range',
    mode: 'max',
    lazy: true,
    query: null,
    point: null,
    range: { lo: 1, hi: 4, delta: 4 },
    speed: 'fast',
    argsDraft: '1, 4',
    deltaDraft: '4',
    stepIndex: 7,
  };

  it('round-trips every field with the interval-tree parameter names', () => {
    const params = writeSegmentTreeUrlState(new URLSearchParams(), state);
    expect(params.getAll('tree')).toEqual(['4', '2', '7', '1', '3', '6']);
    expect(params.get('intervals')).toBe('1,4,4');
    expect(params.get('step')).toBe('7');
    expect(params.get('lazy')).toBe('1');
    const parsed = parseSegmentTreeUrlState(params.toString());
    expect(parsed.kind).toBe('state');
    if (parsed.kind === 'state') expect(parsed.state).toEqual(state);
  });

  it('rejects malformed links and ignores unrelated query strings', () => {
    expect(parseSegmentTreeUrlState('')).toEqual({ kind: 'none' });
    expect(parseSegmentTreeUrlState('?utm=1')).toEqual({ kind: 'none' });
    expect(parseSegmentTreeUrlState('?tree=a&operation=build').kind).toBe('invalid');
    expect(parseSegmentTreeUrlState('?tree=1,2&operation=query&intervals=4,1&run=query').kind).toBe('invalid');
    expect(parseSegmentTreeUrlState('?operation=build&mode=nope').kind).toBe('invalid');
  });
});

describe('segment tree input validation', () => {
  it('validates arrays and arguments', () => {
    expect(parseArrayInput('')).toMatchObject({ error: { key: 'segmentTree:visualizer.notice.emptyInput' } });
    expect(parseArrayInput('4, x')).toMatchObject({ error: { key: 'segmentTree:visualizer.notice.invalidNumber' } });
    expect(parseArrayInput('4, 1.5')).toMatchObject({ error: { key: 'segmentTree:visualizer.notice.invalidInteger' } });
    expect(parseArrayInput('1000')).toMatchObject({ error: { key: 'segmentTree:visualizer.notice.valueTooLarge' } });
    expect(parseArrayInput(Array.from({ length: 17 }, () => '1').join(',')))
      .toMatchObject({ error: { key: 'segmentTree:visualizer.notice.tooManyValues' } });
    expect(parseArrayInput('4 2 7')).toEqual({ values: [4, 2, 7] });
    expect(parseArgsInput('query', 'range', '4, 1', '', 6))
      .toMatchObject({ error: { key: 'segmentTree:visualizer.notice.invalidRange' } });
    expect(parseArgsInput('query', 'range', '1, 9', '', 6))
      .toMatchObject({ error: { key: 'segmentTree:visualizer.notice.outOfRange' } });
    expect(parseArgsInput('update', 'point', '9, 3', '', 6))
      .toMatchObject({ error: { key: 'segmentTree:visualizer.notice.invalidIndex' } });
    expect(parseArgsInput('update', 'range', '1, 4', '', 6))
      .toMatchObject({ error: { key: 'segmentTree:visualizer.notice.deltaMissing' } });
  });
});

describe('segment tree store', () => {
  it('resets to step 0 when a new array is typed and keeps the tree on errors', () => {
    const store = useSegmentTreeStore.getState();
    store.seek(3);
    useSegmentTreeStore.getState().setArrayDraft('5, 1, 9');
    let state = useSegmentTreeStore.getState();
    expect(state.stepIdx).toBe(0);
    expect(state.values).toEqual([5, 1, 9]);

    useSegmentTreeStore.getState().setArrayDraft('5, oops');
    state = useSegmentTreeStore.getState();
    expect(state.values).toEqual([5, 1, 9]);
    expect(state.notice?.key).toBe('segmentTree:visualizer.notice.invalidNumber');
  });

  it('runs a query, a point update and a range update that persists tags', () => {
    const store = useSegmentTreeStore.getState();
    store.runSample();
    useSegmentTreeStore.getState().setOperation('query');
    useSegmentTreeStore.getState().setArgsDraft('1, 4');
    useSegmentTreeStore.getState().run();
    let state = useSegmentTreeStore.getState();
    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.notice).toBeNull();

    useSegmentTreeStore.getState().setOperation('update');
    useSegmentTreeStore.getState().setUpdateType('point');
    useSegmentTreeStore.getState().setArgsDraft('2, 5');
    useSegmentTreeStore.getState().run();
    state = useSegmentTreeStore.getState();
    expect(state.values).toEqual([4, 2, 5, 1, 3, 6]);
    expect(state.arrayDraft).toBe('4, 2, 5, 1, 3, 6');

    useSegmentTreeStore.getState().setUpdateType('range');
    useSegmentTreeStore.getState().setArgsDraft('1, 4');
    useSegmentTreeStore.getState().setDeltaDraft('4');
    useSegmentTreeStore.getState().run();
    state = useSegmentTreeStore.getState();
    expect(state.compare).not.toBeNull();
    expect(state.compare!.lazy.visits).toBeLessThan(state.compare!.naive.visits);
    expect(tagsOf(state.tree!).length).toBeGreaterThan(0);

    // A later query partly hitting a tagged node must push it down.
    const taggedTree = state.tree!;
    useSegmentTreeStore.getState().setOperation('query');
    useSegmentTreeStore.getState().setArgsDraft('1, 2');
    useSegmentTreeStore.getState().run();
    state = useSegmentTreeStore.getState();
    const query = queryTrace(taggedTree, 1, 2, state.mode, true);
    expect(query.steps.some((step) => step.msgKey === 'segmentTree:steps.queryPush')).toBe(true);
  });

  it('restores a deep link to the exact frame', () => {
    const base = createTree([4, 2, 7, 1, 3, 6], 'sum', true);
    const update = rangeUpdateTrace(base, 0, 5, 4, 'sum', true);
    const tags = tagsOf(update.tree);
    const link: SegmentTreeUrlState = {
      baseValues: update.values,
      baseTags: tags,
      runOperation: 'query',
      runUpdateType: 'range',
      operation: 'query',
      updateType: 'range',
      mode: 'sum',
      lazy: true,
      query: { lo: 1, hi: 3 },
      point: null,
      range: null,
      speed: 'normal',
      argsDraft: '1, 3',
      deltaDraft: '4',
      stepIndex: 4,
    };
    const params = writeSegmentTreeUrlState(new URLSearchParams(), link);
    const parsed = parseSegmentTreeUrlState(params.toString());
    expect(parsed.kind).toBe('state');
    if (parsed.kind !== 'state') return;
    useSegmentTreeStore.getState().restoreUrlState(parsed.state);
    const state = useSegmentTreeStore.getState();
    expect(state.stepIdx).toBe(4);
    expect(state.steps.length).toBeGreaterThan(4);
    expect(state.steps[4].snapshot.nodes[1].sum).toBe(47);
    expect(state.steps[4].roles.visited.length + state.steps[4].roles.path.length).toBeGreaterThan(0);
  });
});
