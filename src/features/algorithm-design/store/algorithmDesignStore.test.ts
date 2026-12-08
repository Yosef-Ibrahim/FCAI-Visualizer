// @ts-check

import { beforeEach, describe, it, expect } from 'vitest';
import { useAlgorithmDesignStore } from './algorithmDesignStore';
import { FAILING_COIN_PRESET } from '../engine/greedy/coinChange';

function store() {
  return useAlgorithmDesignStore.getState();
}

beforeEach(() => {
  useAlgorithmDesignStore.setState(useAlgorithmDesignStore.getInitialState(), true);
});

describe('load', () => {
  it('hydrates the DP family with the knapsack default', () => {
    store().load('dp');
    const state = store();
    expect(state.family).toBe('dp');
    expect(state.algoId).toBe('knapsack-01');
    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.stepIdx).toBe(0);
    expect(state.playing).toBe(false);
  });

  it('honours a valid deep-link algorithm', () => {
    store().load('dp', 'lcs');
    expect(store().algoId).toBe('lcs');
    expect(store().steps[0].dp!.rowLabels[0]).toBe('∅');
  });

  it('falls back to the family default for an unknown id', () => {
    store().load('greedy', 'not-an-algorithm');
    expect(store().algoId).toBe('activity-selection');
  });

  it('hydrates the greedy family with the activity default', () => {
    store().load('greedy');
    const state = store();
    expect(state.family).toBe('greedy');
    expect(state.algoId).toBe('activity-selection');
    expect(state.steps[0].greedy!.kind).toBe('activity');
  });
});

describe('selectAlgo', () => {
  it('switches trace, resets playback and keeps stored inputs', () => {
    store().load('dp');
    store().setFormField('capacity', '5');
    store().applyForm();
    store().seek(3);
    expect(store().stepIdx).toBe(3);

    expect(store().selectAlgo('fibonacci-dp')).toBe(true);
    const state = store();
    expect(state.algoId).toBe('fibonacci-dp');
    expect(state.stepIdx).toBe(0);
    expect(state.playing).toBe(false);
    expect(state.inputByAlgo['knapsack-01'].capacity).toBe(5);
  });

  it('rejects ids from another family', () => {
    store().load('dp');
    expect(store().selectAlgo('greedy-coin-change')).toBe(false);
    expect(store().algoId).toBe('knapsack-01');
  });
});

describe('forms', () => {
  it('applies a valid form, regenerates the trace and clears state', () => {
    store().load('dp', 'fibonacci-dp');
    store().setFormField('n', '10');
    expect(store().applyForm()).toBe(true);
    expect(store().inputByAlgo['fibonacci-dp']).toEqual({ n: 10 });
    expect(store().steps.at(-1)!.dp!.result).toBe(55);
    expect(store().error).toBe('');
  });

  it('reports parser errors without changing the committed trace', () => {
    store().load('dp', 'fibonacci-dp');
    const before = store().steps;
    store().setFormField('n', '99');
    expect(store().applyForm()).toBe(false);
    expect(store().error).toBe('errors.invalidInput');
    expect(store().steps).toBe(before);
  });

  it('restores defaults for the active algorithm', () => {
    store().load('greedy', 'fractional-knapsack');
    store().setFormField('capacity', '10');
    store().applyForm();
    store().resetDefaults();
    expect(store().inputByAlgo['fractional-knapsack'].capacity).toBe(50);
    expect(store().formByAlgo['fractional-knapsack'].capacity).toBe('50');
  });
});

describe('loadCoinPreset', () => {
  it('loads the greedy-fails preset and re-traces the active coin algorithm', () => {
    store().load('greedy', 'greedy-coin-change');
    store().loadCoinPreset(FAILING_COIN_PRESET);
    const state = store();
    expect(state.inputByAlgo['greedy-coin-change']).toEqual({ coins: [1, 3, 4], amount: 6 });
    expect(state.formByAlgo['greedy-coin-change']).toEqual({ coinsText: '1, 3, 4', amount: '6' });

    const last = state.steps.at(-1)!;
    expect(last.greedy!.optimalComparison!.greedyCount).toBe(3);
    expect(last.greedy!.optimalComparison!.optimalCount).toBe(2);
    expect(last.greedy!.optimalComparison!.isOptimal).toBe(false);
  });

  it('stores the preset without touching another algorithm trace', () => {
    store().load('greedy', 'activity-selection');
    const before = store().steps;
    store().loadCoinPreset(FAILING_COIN_PRESET);
    expect(store().steps).toBe(before);
    expect(store().inputByAlgo['greedy-coin-change'].amount).toBe(6);
  });
});

describe('playback', () => {
  beforeEach(() => {
    store().load('dp', 'fibonacci-dp');
  });

  it('toggles, steps, seeks and resets', () => {
    store().togglePlay();
    expect(store().playing).toBe(true);
    store().next();
    expect(store().stepIdx).toBe(1);
    expect(store().playing).toBe(false);
    store().prev();
    expect(store().stepIdx).toBe(0);
    store().prev();
    expect(store().stepIdx).toBe(0);
    store().seek(2);
    expect(store().stepIdx).toBe(2);
    store().seek(999);
    expect(store().stepIdx).toBe(store().steps.length - 1);
    store().resetPlayback();
    expect(store().stepIdx).toBe(0);
    expect(store().playing).toBe(false);
  });

  it('restarts from zero when toggled at the last step', () => {
    store().seek(store().steps.length - 1);
    store().togglePlay();
    expect(store().stepIdx).toBe(0);
    expect(store().playing).toBe(true);
  });

  it('jumps to the first traceback step', () => {
    store().load('dp', 'knapsack-01');
    store().jumpToTraceback();
    expect(store().steps[store().stepIdx].dp!.phase).toBe('traceback');
  });

  it('ignores jumpToTraceback when no traceback exists', () => {
    store().load('greedy', 'activity-selection');
    store().seek(2);
    store().jumpToTraceback();
    expect(store().stepIdx).toBe(2);
  });

  it('accepts only dock speeds', () => {
    store().setSpeed(2);
    expect(store().speed).toBe(2);
    store().setSpeed(7);
    expect(store().speed).toBe(2);
  });
});

describe('ui state', () => {
  it('stores language, code drawer and inspected cell', () => {
    store().setLang('cpp');
    expect(store().lang).toBe('cpp');
    store().setLang('cobol');
    expect(store().lang).toBe('cpp');
    store().setCodeOpen(true);
    expect(store().codeOpen).toBe(true);
    store().setInspectedCell({ row: 1, col: 2 });
    expect(store().inspectedCell).toEqual({ row: 1, col: 2 });
  });
});
