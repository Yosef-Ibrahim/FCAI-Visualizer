import { describe, expect, it } from 'vitest';
import { parseSchedule } from '../parseSchedule';
import { simulate } from '../runner';
import type { ProtocolId } from '../types';

const run = (text: string, protocol: ProtocolId, ts?: Record<number, number>) => {
  const parsed = parseSchedule(text);
  if (!parsed.ok) throw new Error(parsed.error.message);
  return simulate(parsed.ops, protocol, { ts });
};

// T1 is the oldest (TS 1), T3 the youngest. T1 holds x, T3 holds z, and every
// request below conflicts with one of them.
const CONFLICT = 'w1(x); w2(x); w3(z); r1(z); c1; c2; c3';
const TS = { 1: 1, 2: 2, 3: 3 };

describe('golden 1: wait-die', () => {
  const snapshots = run(CONFLICT, 'wait-die', TS);

  it('rolls the younger W2(x) back', () => {
    expect(snapshots[1]).toMatchObject({ verdict: 'aborted', rule: 'wait-die-die' });
    expect(snapshots[1].txState[2]).toBe('aborted');
  });

  it('lets the older R1(z) wait', () => {
    expect(snapshots[3]).toMatchObject({ verdict: 'waiting', rule: 'wait-die-wait' });
    expect(snapshots[3].waitFor).toEqual([{ from: 1, to: 3, item: 'z' }]);
  });

  it('wakes the waiting read when T3 commits', () => {
    expect(snapshots[6].resumed?.map((op) => op.raw)).toEqual(['r1(z)']);
    expect(snapshots[6].locks.z).toEqual({ mode: 'S', holders: [1], queue: [] });
  });
});

describe('golden 2: wound-wait', () => {
  const snapshots = run(CONFLICT, 'wound-wait', TS);

  it('makes the younger W2(x) wait', () => {
    expect(snapshots[1]).toMatchObject({ verdict: 'waiting', rule: 'wound-wait-wait' });
    expect(snapshots[1].waitFor).toEqual([{ from: 2, to: 1, item: 'x' }]);
  });

  it('wounds T3 when the older T1 asks for z', () => {
    expect(snapshots[3]).toMatchObject({ verdict: 'granted', rule: 'wound-wait-wound' });
    expect(snapshots[3].txState[3]).toBe('aborted');
    expect(snapshots[3].locks.z).toEqual({ mode: 'S', holders: [1], queue: [] });
  });

  it('releases the wounded transaction’s locks before granting', () => {
    expect(snapshots[3].txState[3]).toBe('aborted');
    expect(snapshots[3].locks.z?.holders).toEqual([1]);
  });

  it('wakes T2 when T1 commits', () => {
    expect(snapshots[4].resumed?.map((op) => op.raw)).toEqual(['w2(x)']);
  });
});

describe('golden 3: no-wait', () => {
  const snapshots = run('w1(x); w2(x); w3(z); r1(z)', 'no-wait');

  it('rolls both conflicting requests back', () => {
    expect(snapshots[1]).toMatchObject({ verdict: 'aborted', rule: 'no-wait' });
    expect(snapshots[3]).toMatchObject({ verdict: 'aborted', rule: 'no-wait' });
    expect(snapshots[3].txState[1]).toBe('aborted');
  });

  it('never leaves a wait-for edge behind', () => {
    expect(snapshots[3].waitFor).toEqual([]);
  });
});

describe('golden 4: cautious-wait', () => {
  const snapshots = run('w1(x); w3(z); w2(x); r1(z); w3(x); c1; c2', 'cautious-wait');

  it('lets T2 wait for a holder that is not waiting', () => {
    expect(snapshots[2]).toMatchObject({ verdict: 'waiting', rule: 'cautious-wait' });
    expect(snapshots[2].waitFor).toEqual([{ from: 2, to: 1, item: 'x' }]);
  });

  it('lets T1 wait as well', () => {
    expect(snapshots[3]).toMatchObject({ verdict: 'waiting', rule: 'cautious-wait' });
    expect(snapshots[3].waitFor).toEqual([
      { from: 1, to: 3, item: 'z' },
      { from: 2, to: 1, item: 'x' },
    ]);
  });

  it('rolls T3 back instead of closing the cycle', () => {
    expect(snapshots[4]).toMatchObject({ verdict: 'aborted', rule: 'cautious-abort' });
    expect(snapshots[4].txState[3]).toBe('aborted');
  });

  it('recovers: T1 gets z, then T2 gets x', () => {
    expect(snapshots[4].resumed?.map((op) => op.raw)).toEqual(['r1(z)']);
    expect(snapshots[5].resumed?.map((op) => op.raw)).toEqual(['w2(x)']);
  });
});

describe('data item ordering', () => {
  it('rejects a lock requested out of order', () => {
    const snapshots = run('r1(z); r1(x); c1', 'data-item-ordering');
    expect(snapshots[1]).toMatchObject({ verdict: 'aborted', rule: 'item-order' });
  });

  it('accepts ascending requests and queues a conflict', () => {
    const snapshots = run('r1(x); w2(x); c1', 'data-item-ordering');
    expect(snapshots[0]).toMatchObject({ verdict: 'granted' });
    expect(snapshots[1]).toMatchObject({ verdict: 'waiting' });
  });
});

describe('deadlock policies are lock policies, not 2PL', () => {
  it('allows a lock request after an unlock', () => {
    const snapshots = run('r1(x); U1(x); w1(y); c1', 'wait-die');
    expect(snapshots[1]).toMatchObject({ verdict: 'granted', rule: 'unlock' });
    expect(snapshots[2]).toMatchObject({ verdict: 'granted' });
    expect(snapshots[2].locks.y).toEqual({ mode: 'X', holders: [1], queue: [] });
  });
});
