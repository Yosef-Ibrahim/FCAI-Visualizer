import { describe, expect, it } from 'vitest';
import type { IntervalTreeUrlState } from './intervalTreeUrl';
import {
  parseIntervalTreeUrlState,
  writeIntervalTreeUrlState,
} from './intervalTreeUrl';

const sampleState: IntervalTreeUrlState = {
  baseIntervals: [
    { start: 10, end: 20 },
    { start: 25, end: 35 },
  ],
  runIntervals: [{ start: 29, end: 34 }],
  runOperation: 'search',
  runQueryMode: 'first',
  operation: 'search',
  strategy: 'red-black',
  queryMode: 'first',
  traversal: 'preorder',
  speed: 'fast',
  draft: '29, 34',
  stepIndex: 3,
};

describe('interval tree URL state', () => {
  it('round-trips readable intervals and visualizer controls while preserving other query params', () => {
    const params = new URLSearchParams('lang=en&theme=dark');
    writeIntervalTreeUrlState(params, sampleState);

    expect(params.get('lang')).toBe('en');
    expect(params.get('theme')).toBe('dark');
    expect(params.getAll('tree')).toEqual(['10,20', '25,35']);
    expect(params.getAll('intervals')).toEqual(['29,34']);
    expect(params.get('operation')).toBe('overlap-search');
    expect(params.get('strategy')).toBe('red-black');
    expect(parseIntervalTreeUrlState(params)).toEqual({ kind: 'state', state: sampleState });
  });

  it('leaves language-only URLs in their legacy no-state path', () => {
    expect(parseIntervalTreeUrlState('?lang=en')).toEqual({ kind: 'none' });
  });

  it('rejects malformed values instead of loading partial state', () => {
    expect(parseIntervalTreeUrlState('?operation=insert&intervals=30%2C10')).toEqual({ kind: 'invalid' });
    expect(parseIntervalTreeUrlState('?operation=search&intervals=1%2C2&strategy=unknown')).toEqual({ kind: 'invalid' });
    expect(parseIntervalTreeUrlState('?operation=delete&intervals=1%2C2&run=delete&step=-2')).toEqual({ kind: 'invalid' });
  });

  it('defaults optional controls for readable partial deep links', () => {
    const result = parseIntervalTreeUrlState('?operation=insert&intervals=0%2C1');
    expect(result.kind).toBe('state');
    if (result.kind !== 'state') return;
    expect(result.state.operation).toBe('insert');
    expect(result.state.strategy).toBe('avl');
    expect(result.state.queryMode).toBe('all');
    expect(result.state.traversal).toBe('inorder');
    expect(result.state.speed).toBe('normal');
    expect(result.state.stepIndex).toBe(0);
  });

  it('clears only visualizer parameters when there is no active run', () => {
    const params = new URLSearchParams('lang=en&tree=10%2C20&operation=insert&intervals=10%2C20&keep=yes');
    writeIntervalTreeUrlState(params, null);
    expect(params.toString()).toBe('lang=en&keep=yes');
  });
});
