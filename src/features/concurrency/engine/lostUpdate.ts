// Replays item values on top of the engine's executed order, so the lost-update
// example can show real numbers (X = 80, Y = 20) without putting arithmetic
// into the operation type.
//
// The slide's transfer is a unit decrement of X and +5 on Y. Serial T1 then T2
// therefore ends at X = 78 / Y = 30, while the uncontrolled interleaving stops
// at X = 79 / Y = 25 — the second update is lost.

import { parseSchedule } from './parseSchedule';
import { simulate } from './runner';
import type { Op, ProtocolId, Snapshot } from './types';

export const LOST_UPDATE_INITIAL: Readonly<Record<string, number>> = { x: 80, y: 20 };

/** What a transaction does with the value it read. */
const UPDATE: Record<string, (value: number) => number> = {
  x: (value) => value - 1,
  y: (value) => value + 5,
};

/** The classic interleaving: both transactions read before either writes. */
export const LOST_UPDATE_SCHEDULE = 'r1(x); r1(y); r2(x); r2(y); w1(x); w1(y); w2(x); w2(y); c1; c2';

/** The same two transactions run one after the other. */
export const SERIAL_SCHEDULE = 'r1(x); r1(y); w1(x); w1(y); c1; r2(x); r2(y); w2(x); w2(y); c2';

export interface LostUpdateRun {
  final: Record<string, number>;
  /** Item values after each executed write, in execution order. */
  history: Array<{ label: string; values: Record<string, number> }>;
  /** Engine snapshots with `values` attached; empty when there is no protocol. */
  snapshots: Snapshot[];
}

interface Replay {
  final: Record<string, number>;
  history: LostUpdateRun['history'];
  perStep: Map<number, Record<string, number>>;
}

type Sequence = ReadonlyArray<{ step: number; ops: readonly Op[] }>;

const isAccess = (op: Op): boolean => op.kind === 'r' || op.kind === 'w';

function replay(sequence: Sequence): Replay {
  const values: Record<string, number> = { ...LOST_UPDATE_INITIAL };
  const read: Record<number, Record<string, number>> = {};
  const history: LostUpdateRun['history'] = [];
  const perStep = new Map<number, Record<string, number>>();

  for (const entry of sequence) {
    for (const op of entry.ops) {
      if (!isAccess(op) || !op.item) continue;
      const item = op.item;
      if (op.kind === 'r') {
        read[op.tx] = read[op.tx] ?? {};
        read[op.tx][item] = values[item] ?? 0;
        continue;
      }
      // A write stores the result computed from the value *this* transaction read.
      const base = read[op.tx]?.[item] ?? values[item] ?? 0;
      values[item] = (UPDATE[item] ?? ((current: number) => current))(base);
      history.push({ label: op.raw, values: { ...values } });
    }
    perStep.set(entry.step, { ...values });
  }

  return { final: { ...values }, history, perStep };
}

function parseOrThrow(text: string): Op[] {
  const parsed = parseSchedule(text);
  if (!parsed.ok) throw new Error(`Invalid schedule "${text}": ${parsed.error.message}`);
  return parsed.ops;
}

/**
 * Replay `schedule` with item values. `protocolId === null` means "no control":
 * every operation runs in the order written, which is how the lost update
 * happens.
 */
export function lostUpdateRun(schedule: string, protocolId: ProtocolId | null): LostUpdateRun {
  const ops = parseOrThrow(schedule);

  if (protocolId === null) {
    return { ...replay([{ step: 0, ops }]), snapshots: [] };
  }

  const snapshots = simulate(ops, protocolId);
  const sequence: Sequence = snapshots.map((snapshot) => ({
    step: snapshot.step,
    ops: [
      ...(snapshot.verdict === 'granted' && isAccess(snapshot.op) ? [snapshot.op] : []),
      ...(snapshot.resumed ?? []),
    ],
  }));
  const run = replay(sequence);

  return {
    final: run.final,
    history: run.history,
    snapshots: snapshots.map((snapshot) => ({
      ...snapshot,
      values: run.perStep.get(snapshot.step) ?? { ...LOST_UPDATE_INITIAL },
    })),
  };
}
