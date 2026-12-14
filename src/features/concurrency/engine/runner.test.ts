import { describe, expect, it } from 'vitest';
import { parseSchedule } from './parseSchedule';
import { simulate } from './runner';
import type { ProtocolId } from './types';

const run = (text: string, protocol: ProtocolId, ts?: Record<number, number>) => {
  const parsed = parseSchedule(text);
  if (!parsed.ok) throw new Error(parsed.error.message);
  return simulate(parsed.ops, protocol, { ts });
};

describe('snapshot stream', () => {
  it('emits one snapshot per operation, in order', () => {
    const snapshots = run('r1(x); w2(x); c1; c2', 'basic-2pl');
    expect(snapshots).toHaveLength(4);
    expect(snapshots.map((snapshot) => snapshot.step)).toEqual([0, 1, 2, 3]);
    expect(snapshots.map((snapshot) => snapshot.op.raw)).toEqual(['r1(x)', 'w2(x)', 'c1', 'c2']);
  });

  it('is deterministic', () => {
    expect(run('r1(x); w2(y); w1(y); c1; c2', 'strict-2pl')).toEqual(
      run('r1(x); w2(y); w1(y); c1; c2', 'strict-2pl'),
    );
  });

  it('classifies a serial schedule as fully safe', () => {
    const last = run('r1(x); w1(x); c1; r2(x); w2(x); c2', 'basic-2pl').at(-1);
    expect(last?.summary).toMatchObject({
      serializable: true,
      recoverable: true,
      cascadeless: true,
      strict: true,
      deadlock: false,
    });
  });
});

describe('basic 2PL', () => {
  it('queues a conflicting request and resumes it when the holder commits', () => {
    const snapshots = run('r1(x); w2(x); c1; c2', 'basic-2pl');
    expect(snapshots[1]).toMatchObject({ verdict: 'waiting', rule: 'queue' });
    expect(snapshots[1].locks.x).toEqual({ mode: 'S', holders: [1], queue: [2] });
    expect(snapshots[1].waitFor).toEqual([{ from: 2, to: 1, item: 'x' }]);
    expect(snapshots[2].resumed?.map((op) => op.raw)).toEqual(['w2(x)']);
    expect(snapshots[2].locks.x).toEqual({ mode: 'X', holders: [2], queue: [] });
  });

  it('upgrades a shared lock to exclusive', () => {
    const snapshots = run('r1(x); w1(x); c1', 'basic-2pl');
    expect(snapshots[1]).toMatchObject({ verdict: 'granted', rule: 'upgrade' });
    expect(snapshots[1].locks.x).toEqual({ mode: 'X', holders: [1], queue: [] });
  });

  it('flags a lock request after the first unlock', () => {
    const snapshots = run('r1(x); U1(x); w1(y); c1', 'basic-2pl');
    expect(snapshots[1]).toMatchObject({ verdict: 'granted', rule: 'unlock' });
    expect(snapshots[1].txState[1]).toBe('shrinking');
    expect(snapshots[2]).toMatchObject({ verdict: 'ignored', rule: 'phase-violation' });
    expect(snapshots[2].locks.y).toBeUndefined();
  });

  it('reports a blocked transaction and ignores its later operations', () => {
    const snapshots = run('r1(x); w2(x); r2(y); c1; c2', 'basic-2pl');
    expect(snapshots[2]).toMatchObject({ verdict: 'waiting', rule: 'tx-blocked' });
  });

  it('ignores operations of a finished transaction', () => {
    const snapshots = run('w1(x); c1; r1(x)', 'basic-2pl');
    expect(snapshots[2]).toMatchObject({ verdict: 'ignored', rule: 'tx-finished' });
  });
});

describe('strict and rigorous 2PL', () => {
  it('strict holds X locks but lets shared locks go early', () => {
    const xHeld = run('w1(x); U1(x); c1', 'strict-2pl');
    expect(xHeld[1]).toMatchObject({ verdict: 'ignored', rule: 'hold-x-locks' });

    const sReleased = run('r1(x); U1(x); c1', 'strict-2pl');
    expect(sReleased[1]).toMatchObject({ verdict: 'granted', rule: 'unlock' });
  });

  it('rigorous holds every lock', () => {
    const snapshots = run('r1(x); U1(x); c1', 'rigorous-2pl');
    expect(snapshots[1]).toMatchObject({ verdict: 'ignored', rule: 'hold-all-locks' });
    expect(snapshots[1].locks.x).toEqual({ mode: 'S', holders: [1], queue: [] });
  });
});

describe('conservative 2PL', () => {
  it('takes every lock before the first operation', () => {
    const snapshots = run('r1(x); w1(y); c1', 'conservative-2pl');
    expect(snapshots[0].locks).toMatchObject({
      x: { mode: 'S', holders: [1], queue: [] },
      y: { mode: 'X', holders: [1], queue: [] },
    });
    expect(snapshots[0].reason).toContain('conservative 2PL');
  });

  it('blocks on the first lock it cannot get', () => {
    const snapshots = run('w1(x); w2(x); c1; c2', 'conservative-2pl');
    expect(snapshots[1]).toMatchObject({ verdict: 'waiting' });
    expect(snapshots[1].locks.x).toMatchObject({ holders: [1], queue: [2] });
  });
});

describe('golden 5: wait-for cycle detection', () => {
  const snapshots = run(
    'w1(x); w2(y); w3(z); r1(z); r2(x); r3(y)',
    'basic-2pl',
    { 1: 1, 2: 2, 3: 3 },
  );

  it('builds the wait-for edges in the slide order', () => {
    expect(snapshots[3].waitFor).toEqual([{ from: 1, to: 3, item: 'z' }]);
    expect(snapshots[4].waitFor).toEqual([
      { from: 1, to: 3, item: 'z' },
      { from: 2, to: 1, item: 'x' },
    ]);
  });

  it('detects T1 -> T3 -> T2 -> T1 and aborts the youngest transaction', () => {
    expect(snapshots[5].deadlock).toEqual({ cycle: [1, 3, 2], victim: 3 });
    expect(snapshots[5].verdict).toBe('aborted');
    expect(snapshots[5].txState[3]).toBe('aborted');
  });

  it('wakes the transaction the victim was blocking', () => {
    expect(snapshots[5].resumed?.map((op) => op.raw)).toEqual(['r1(z)']);
    expect(snapshots[5].locks.z).toEqual({ mode: 'S', holders: [1], queue: [] });
    expect(snapshots[5].waitFor).toEqual([{ from: 2, to: 1, item: 'x' }]);
  });
});
