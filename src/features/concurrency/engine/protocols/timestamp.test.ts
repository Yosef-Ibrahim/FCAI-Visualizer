import { describe, expect, it } from 'vitest';
import { parseSchedule } from '../parseSchedule';
import { simulate } from '../runner';
import type { ProtocolId } from '../types';

const run = (text: string, protocol: ProtocolId, ts: Record<number, number>) => {
  const parsed = parseSchedule(text);
  if (!parsed.ok) throw new Error(parsed.error.message);
  return simulate(parsed.ops, protocol, { ts });
};

const TS = { 1: 1, 2: 2 };

describe('golden 6: basic timestamp ordering', () => {
  it('accepts a read of an older write and raises the read timestamp', () => {
    const snapshots = run('w1(x); r2(x)', 'basic-to', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'granted', rule: 'to-read-ok' });
    expect(snapshots[1].ts.x).toEqual({ readTS: 2, writeTS: 1 });
  });

  it('rolls back a read that would see the past', () => {
    const snapshots = run('w2(x); r1(x)', 'basic-to', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'aborted', rule: 'to-read-abort' });
    expect(snapshots[1].txState[1]).toBe('aborted');
  });

  it('rolls back a write that a newer transaction already read', () => {
    const snapshots = run('r2(x); w1(x)', 'basic-to', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'aborted', rule: 'to-write-abort' });
    expect(snapshots[1].ts.x).toEqual({ readTS: 2, writeTS: 0 });
  });

  it('accepts writes in timestamp order', () => {
    const snapshots = run('w1(x); w2(x)', 'basic-to', TS);
    expect(snapshots.map((snapshot) => snapshot.verdict)).toEqual(['granted', 'granted']);
    expect(snapshots[1].ts.x).toEqual({ readTS: 0, writeTS: 2 });
  });

  it('keeps read and write timestamps in every snapshot', () => {
    const snapshots = run('r1(x); w1(y)', 'basic-to', TS);
    expect(snapshots[0].ts).toEqual({ x: { readTS: 1, writeTS: 0 }, y: { readTS: 0, writeTS: 0 } });
    expect(snapshots[1].ts).toEqual({ x: { readTS: 1, writeTS: 0 }, y: { readTS: 0, writeTS: 1 } });
  });
});

describe('golden 7: schedule Sa is rejected', () => {
  const SA = 'r2(x); w1(x)';

  it('is rejected by basic TO', () => {
    expect(run(SA, 'basic-to', TS)[1]).toMatchObject({ verdict: 'aborted', rule: 'to-write-abort' });
  });

  it('is rejected by strict TO', () => {
    expect(run(SA, 'strict-to', TS)[1]).toMatchObject({ verdict: 'aborted' });
  });

  it('is rejected by Thomas’s rule too', () => {
    expect(run(SA, 'thomas-write', TS)[1]).toMatchObject({ verdict: 'aborted', rule: 'thomas-abort' });
  });
});

describe('golden 8: schedule Sb — accepted, rejected, accepted', () => {
  const SB = 'w2(x); w1(x); c2; c1';

  it('basic TO applies the older write (the anomaly Thomas removes)', () => {
    const snapshots = run(SB, 'basic-to', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'granted', rule: 'to-write-ok' });
    expect(snapshots[1].ts.x).toEqual({ readTS: 0, writeTS: 1 });
    expect(snapshots.at(-1)?.txState[1]).toBe('committed');
  });

  it('strict TO delays the write, then rolls the transaction back', () => {
    const snapshots = run(SB, 'strict-to', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'delayed', rule: 'strict-to-delay' });
    expect(snapshots[1].ts.x).toEqual({ readTS: 0, writeTS: 2 });
    expect(snapshots[2].resumed?.map((op) => op.raw)).toEqual(['w1(x)']);
    expect(snapshots[2].txState[1]).toBe('aborted');
  });

  it('Thomas’s rule discards the obsolete write and lets T1 finish', () => {
    const snapshots = run(SB, 'thomas-write', TS);
    expect(snapshots[1]).toMatchObject({ verdict: 'ignored', rule: 'thomas-ignore' });
    expect(snapshots[1].ts.x).toEqual({ readTS: 0, writeTS: 2 });
    expect(snapshots.at(-1)?.txState[1]).toBe('committed');
  });
});

describe('golden 9: Thomas’s write rule', () => {
  it('ignores a write that a newer write already made obsolete', () => {
    expect(run('w2(x); w1(x)', 'thomas-write', TS)[1]).toMatchObject({
      verdict: 'ignored',
      rule: 'thomas-ignore',
    });
  });

  it('still rolls back a write of an item a newer transaction read', () => {
    expect(run('r2(x); w1(x)', 'thomas-write', TS)[1]).toMatchObject({
      verdict: 'aborted',
      rule: 'thomas-abort',
    });
  });
});

describe('strict TO only waits for uncommitted writers', () => {
  it('grants a read of committed data immediately', () => {
    const snapshots = run('w1(x); c1; r2(x)', 'strict-to', TS);
    expect(snapshots[2]).toMatchObject({ verdict: 'granted' });
    expect(snapshots[2].ts.x).toEqual({ readTS: 2, writeTS: 1 });
  });

  it('delays a read of uncommitted data, which basic TO would allow', () => {
    expect(run('w1(x); r2(x); c1', 'basic-to', TS)[1]).toMatchObject({ verdict: 'granted' });

    const strict = run('w1(x); r2(x); c1', 'strict-to', TS);
    expect(strict[1]).toMatchObject({ verdict: 'delayed', rule: 'strict-to-delay' });
    expect(strict[2].resumed?.map((op) => op.raw)).toEqual(['r2(x)']);
    expect(strict[2].ts.x).toEqual({ readTS: 2, writeTS: 1 });
  });

  it('reports a transaction still delayed at the end of the schedule', () => {
    const snapshots = run('w2(x); w1(x)', 'strict-to', TS);
    const last = snapshots.at(-1);
    expect(last?.verdict).toBe('delayed');
    expect(last?.txState[1]).toBe('active');
    expect(last?.summary?.blocked).toEqual([1]);
  });
});
