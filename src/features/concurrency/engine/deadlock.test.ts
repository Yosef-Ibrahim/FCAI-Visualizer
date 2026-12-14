import { describe, expect, it } from 'vitest';
import { findCycle, pickVictim } from './deadlock';
import { parseSchedule } from './parseSchedule';
import { simulate } from './runner';
import { presetById } from './samples';
import type { WaitForEdge } from './types';

const edges = (...pairs: Array<[number, number]>): WaitForEdge[] =>
  pairs.map(([from, to]) => ({ from, to, item: 'x' }));

describe('wait-for cycle detection', () => {
  it('returns the cycle in wait order', () => {
    expect(findCycle(edges([1, 3], [3, 2], [2, 1]))).toEqual([1, 3, 2]);
  });

  it('returns null when the graph is acyclic', () => {
    expect(findCycle(edges([1, 2], [2, 3]))).toBeNull();
  });

  it('returns null for an empty graph', () => {
    expect(findCycle([])).toBeNull();
  });
});

describe('victim selection', () => {
  const info = (ts: Record<number, number>, writesDone: Record<number, number> = {}) => ({
    ts,
    writesDone,
  });

  it('picks the youngest transaction', () => {
    expect(pickVictim([1, 3, 2], info({ 1: 1, 2: 2, 3: 3 }))).toBe(3);
  });

  it('spares a transaction that has already done a lot of work', () => {
    // T3 is the youngest but has three finished writes, so T2 dies instead.
    expect(pickVictim([1, 2, 3], info({ 1: 1, 2: 2, 3: 3 }, { 3: 3 }))).toBe(2);
  });

  it('never picks the oldest member of the cycle', () => {
    expect(pickVictim([1, 2], info({ 1: 1, 2: 2 }))).toBe(2);
  });

  it('still breaks the cycle when every member is protected', () => {
    expect(pickVictim([1, 2, 3], info({ 1: 1, 2: 2, 3: 3 }, { 2: 3, 3: 3 }))).toBe(3);
  });
});

describe('golden 5: the slide preset', () => {
  it('detects T1 -> T3 -> T2 -> T1 and aborts T3', () => {
    const preset = presetById('deadlock-cycle');
    if (!preset) throw new Error('missing preset');
    const parsed = parseSchedule(preset.schedule);
    if (!parsed.ok) throw new Error(parsed.error.message);
    const snapshots = simulate(parsed.ops, preset.protocol, { ts: preset.ts });
    const broken = snapshots.find((snapshot) => snapshot.deadlock);

    expect(broken?.deadlock).toEqual({ cycle: [1, 3, 2], victim: 3 });
    expect(snapshots.at(-1)?.summary?.deadlock).toBe(true);
  });
});
