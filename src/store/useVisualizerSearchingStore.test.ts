import { beforeEach, describe, expect, it } from 'vitest';
import { useVisualizerSearchingStore } from './useVisualizerSearchingStore';
import {
  buildSearchingSteps,
  needsSortedArray,
  normalizeArrayForStrategy,
  parseCustomInputValues,
  resolveSearchingTarget,
  searchSpeedLevelToMs,
  clampArraySize,
} from './searchingStoreUtils';

const SCOPE = [1, 3, 5, 7, 9];

/**
 * Seeds the shared store with a deterministic array so tests never depend on
 * random generation.
 *
 * @param {Partial<ReturnType<typeof useVisualizerSearchingStore.getState>>} patch
 */
function seedStore(patch: { strategyName?: 'linear-search' | 'binary-search' | 'jump-search'; initialArray?: number[]; target?: string } = {}) {
  const strategyName = patch.strategyName ?? 'linear-search';
  const initialArray = patch.initialArray ?? [...SCOPE];
  const target = patch.target ?? '5';
  useVisualizerSearchingStore.setState({
    strategyName,
    initialArray,
    arraySize: initialArray.length,
    target,
    steps: buildSearchingSteps(strategyName, initialArray, target),
    stepIndex: -1,
    isPlaying: false,
    activeCodeLine: -1,
    customInput: '',
    speedLevel: 5,
    speedMs: searchSpeedLevelToMs(5),
    ...patch,
  });
}

beforeEach(() => {
  useVisualizerSearchingStore.getState().resetAll();
  seedStore();
});

describe('searchingStoreUtils', () => {
  it('sorts arrays for binary and jump search only', () => {
    expect(needsSortedArray('binary-search')).toBe(true);
    expect(needsSortedArray('jump-search')).toBe(true);
    expect(needsSortedArray('linear-search')).toBe(false);
    expect(normalizeArrayForStrategy('binary-search', [9, 1, 5])).toEqual([1, 5, 9]);
    expect(normalizeArrayForStrategy('linear-search', [9, 1, 5])).toEqual([9, 1, 5]);
  });

  it('resolves blanks to the first array value and preserves zero', () => {
    expect(resolveSearchingTarget('', [7, 8])).toBe(7);
    expect(resolveSearchingTarget('0', [7, 8])).toBe(0);
    expect(resolveSearchingTarget('  ', [])).toBe(0);
    expect(resolveSearchingTarget('nope', [4])).toBe(4);
  });

  it('parses custom input with Number and requires at least two values', () => {
    expect(parseCustomInputValues('5, 3, 8')).toEqual({ values: [5, 3, 8], error: null });
    expect(parseCustomInputValues('5, 3.5')).toEqual({ values: [5, 3.5], error: null });
    expect(parseCustomInputValues('').error).toBe('empty');
    expect(parseCustomInputValues('5').error).toBe('too-short');
    expect(parseCustomInputValues('5, nope').error).toBe('not-a-number');
  });

  it('clamps array sizes and converts speed levels to delays', () => {
    expect(clampArraySize(1)).toBe(5);
    expect(clampArraySize(500)).toBe(50);
    expect(clampArraySize(Number.NaN)).toBe(16);
    expect(searchSpeedLevelToMs(15)).toBeLessThan(searchSpeedLevelToMs(1));
  });
});

describe('useVisualizerSearchingStore', () => {
  it('starts playback from the beginning when already at the end', () => {
    const state = useVisualizerSearchingStore.getState();
    useVisualizerSearchingStore.setState({ stepIndex: state.steps.length - 1 });
    useVisualizerSearchingStore.getState().play();
    expect(useVisualizerSearchingStore.getState().stepIndex).toBe(-1);
    expect(useVisualizerSearchingStore.getState().isPlaying).toBe(true);
  });

  it('advances and rewinds step index with active code lines', () => {
    useVisualizerSearchingStore.getState().nextStep();
    expect(useVisualizerSearchingStore.getState().stepIndex).toBe(0);
    expect(useVisualizerSearchingStore.getState().activeCodeLine).toBeGreaterThanOrEqual(0);

    useVisualizerSearchingStore.getState().prevStep();
    expect(useVisualizerSearchingStore.getState().stepIndex).toBe(-1);
    expect(useVisualizerSearchingStore.getState().activeCodeLine).toBe(-1);
  });

  it('rebuilds steps when the target changes', () => {
    useVisualizerSearchingStore.getState().setTarget('9');
    const state = useVisualizerSearchingStore.getState();
    expect(state.target).toBe('9');
    expect(state.stepIndex).toBe(-1);
    expect(state.steps.some((step) => step.found === true && step.foundIdx === 4)).toBe(true);
  });

  it('sorts the current array when switching to binary search', () => {
    seedStore({ initialArray: [9, 1, 5, 3, 7] });
    useVisualizerSearchingStore.getState().setStrategy('binary-search');
    expect(useVisualizerSearchingStore.getState().strategyName).toBe('binary-search');
    expect(useVisualizerSearchingStore.getState().initialArray).toEqual([1, 3, 5, 7, 9]);
  });

  it('applies valid custom input and rejects invalid input', () => {
    expect(useVisualizerSearchingStore.getState().applyCustomInput('8, 6, 4')).toBe(true);
    expect(useVisualizerSearchingStore.getState().initialArray).toEqual([8, 6, 4]);
    expect(useVisualizerSearchingStore.getState().applyCustomInput('8')).toBe(false);
    expect(useVisualizerSearchingStore.getState().initialArray).toEqual([8, 6, 4]);
  });

  it('keeps the playback state reset after generating a new array', () => {
    useVisualizerSearchingStore.setState({ stepIndex: 2, isPlaying: true });
    useVisualizerSearchingStore.getState().generateRandomArray(8);
    const state = useVisualizerSearchingStore.getState();
    expect(state.initialArray).toHaveLength(8);
    expect(state.stepIndex).toBe(-1);
    expect(state.isPlaying).toBe(false);
  });

  it('clears everything on resetAll', () => {
    useVisualizerSearchingStore.getState().resetAll();
    const state = useVisualizerSearchingStore.getState();
    expect(state.initialArray).toEqual([]);
    expect(state.steps).toEqual([]);
    expect(state.target).toBe('');
  });
});
