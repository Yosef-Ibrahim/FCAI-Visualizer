import { describe, expect, it } from 'vitest';
import { classify, precedenceEdges } from './classify';
import { parseSchedule } from './parseSchedule';
import type { Snapshot } from './types';

/** Build snapshots as if every operation ran immediately (no control). */
function granted(text: string): Snapshot[] {
  const parsed = parseSchedule(text);
  if (!parsed.ok) throw new Error(parsed.error.message);
  return parsed.ops.map((op) => ({
    step: op.pos,
    op,
    verdict: 'granted',
    reason: '',
    rule: 'compatible',
    locks: {},
    ts: {},
    waitFor: [],
    txState: {},
  }));
}

describe('conflict serializability', () => {
  it('accepts a serial schedule', () => {
    expect(classify(granted('r1(x); w1(x); c1; r2(x); w2(x); c2')).serializable).toBe(true);
  });

  it('accepts an acyclic interleaving', () => {
    expect(classify(granted('r1(x); w2(x); c1; c2')).serializable).toBe(true);
  });

  it('rejects a cycle in the precedence graph', () => {
    const summary = classify(granted('r1(x); r2(y); w1(y); w2(x); c1; c2'));
    expect(summary.serializable).toBe(false);
    expect(summary.notes.serializable).toContain('T1 -> T2 -> T1');
  });
});

describe('recoverability', () => {
  it('accepts a schedule that reads only committed data', () => {
    const summary = classify(granted('r1(x); w1(x); c1; r2(x); w2(x); c2'));
    expect(summary).toMatchObject({ recoverable: true, cascadeless: true, strict: true });
  });

  it('flags a dirty read as not cascadeless', () => {
    const summary = classify(granted('w1(x); r2(x); c1; c2'));
    expect(summary.cascadeless).toBe(false);
    expect(summary.strict).toBe(false);
    expect(summary.notes.cascadeless).toContain('dirty read');
  });

  it('flags a reader that commits before its writer as unrecoverable', () => {
    const summary = classify(granted('w1(x); r2(x); c2; c1'));
    expect(summary.recoverable).toBe(false);
    expect(summary.notes.recoverable).toContain('committed before it');
  });

  it('flags a dirty write as not strict even without reads', () => {
    const summary = classify(granted('w1(x); w2(x); c1; c2'));
    expect(summary.cascadeless).toBe(true);
    expect(summary.strict).toBe(false);
  });
});

describe('deadlock and blocked transactions', () => {
  it('reports a broken cycle', () => {
    const snapshots = granted('r1(x); w2(x); c1; c2');
    snapshots[1] = { ...snapshots[1], deadlock: { cycle: [1, 2], victim: 2 } };
    const summary = classify(snapshots);
    expect(summary.deadlock).toBe(true);
    expect(summary.notes.deadlock).toContain('T2');
  });

  it('lists the transactions still queued at the end', () => {
    const snapshots = granted('r1(x); w2(x); w3(y)');
    snapshots[2] = {
      ...snapshots[2],
      verdict: 'waiting',
      locks: { x: { mode: 'S', holders: [1], queue: [2, 3] } },
    };
    expect(classify(snapshots).blocked).toEqual([2, 3]);
  });
});

describe('precedence edges (the drawn graph)', () => {
  it('draws a conflict per item, in both directions', () => {
    const edges = precedenceEdges(granted('r1(x); r2(y); w1(y); w2(x); c1; c2'));
    expect(edges).toEqual([
      { from: 1, to: 2, item: 'x' },
      { from: 2, to: 1, item: 'y' },
    ]);
  });

  it('ignores transactions that never committed', () => {
    expect(precedenceEdges(granted('r1(x); w2(x); c1'))).toEqual([]);
  });

  it('keeps read-read pairs out and write-write pairs in', () => {
    expect(precedenceEdges(granted('r1(x); r2(x); c1; c2'))).toEqual([]);
    expect(precedenceEdges(granted('w1(x); w2(x); c1; c2'))).toEqual([{ from: 1, to: 2, item: 'x' }]);
  });

  it('lists one edge per item, not one per operation pair', () => {
    expect(precedenceEdges(granted('r1(x); w2(x); r3(x); c1; c2; c3'))).toEqual([
      { from: 1, to: 2, item: 'x' },
      { from: 2, to: 3, item: 'x' },
    ]);
  });

  it('agrees with the serializable badge on the cycle schedule', () => {
    const snapshots = granted('r1(x); r2(y); w1(y); w2(x); c1; c2');
    expect(precedenceEdges(snapshots)).toHaveLength(2);
    expect(classify(snapshots).serializable).toBe(false);
  });
});
