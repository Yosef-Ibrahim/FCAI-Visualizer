// All playground state in one store: the schedule text, the protocol, the
// timestamps the user typed and the position in the snapshot stream. Everything
// derived (operations, snapshots, the timestamps actually used) is recomputed
// here, so components only ever read.

import { create } from 'zustand';
import { parseSchedule } from '../engine/parseSchedule';
import type { ParseFailure } from '../engine/parseSchedule';
import { resolveTimestamps, simulate } from '../engine/runner';
import { PRESETS } from '../engine/samples';
import type { Op, ProtocolId, Snapshot } from '../engine/types';

export interface ConcurrencyState {
  schedule: string;
  protocol: ProtocolId;
  /** Timestamps the user typed; missing ones fall back to first-appearance order. */
  ts: Record<number, number>;
  ops: Op[];
  snapshots: Snapshot[];
  /** Timestamps actually used, defaults included. */
  timestamps: Record<number, number>;
  transactions: number[];
  problem: ParseFailure | null;
  /** Second protocol run beside the first, for the comparison view. */
  compareProtocol: ProtocolId | null;
  compareSnapshots: Snapshot[];
  stepIndex: number;
  playing: boolean;
  setSchedule: (text: string) => void;
  setProtocol: (id: ProtocolId) => void;
  setCompareProtocol: (id: ProtocolId | null) => void;
  setTs: (tx: number, value: number) => void;
  loadPreset: (id: string) => void;
  run: () => void;
  seek: (index: number) => void;
  next: () => void;
  prev: () => void;
  togglePlay: () => void;
  advance: () => void;
}

interface Derived {
  ops: Op[];
  snapshots: Snapshot[];
  compareSnapshots: Snapshot[];
  timestamps: Record<number, number>;
  transactions: number[];
  problem: ParseFailure | null;
}

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

function derive(
  schedule: string,
  protocol: ProtocolId,
  compareProtocol: ProtocolId | null,
  ts: Record<number, number>,
): Derived {
  const parsed = parseSchedule(schedule);
  if (!parsed.ok) {
    return {
      ops: [],
      snapshots: [],
      compareSnapshots: [],
      timestamps: {},
      transactions: [],
      problem: parsed.error,
    };
  }
  const timestamps = resolveTimestamps(parsed.ops, ts);
  const snapshots = simulate(parsed.ops, protocol, { ts: timestamps });
  // The second run shares the schedule and the timestamps; only the policy
  // changes, so both runs have one snapshot per operation.
  const compareSnapshots = compareProtocol
    ? simulate(parsed.ops, compareProtocol, { ts: timestamps })
    : [];
  const transactions = Object.keys(timestamps).map(Number).sort((left, right) => left - right);
  return { ops: parsed.ops, snapshots, compareSnapshots, timestamps, transactions, problem: null };
}

const INITIAL_SCHEDULE = 'r1(x); w2(x); c1; c2';
const INITIAL_PROTOCOL: ProtocolId = 'basic-2pl';

export const useConcurrencyStore = create<ConcurrencyState>((set, get) => {
  /** Recompute everything derived, optionally restarting at the first step. */
  const recompute = (
    patch: Partial<Pick<ConcurrencyState, 'schedule' | 'protocol' | 'ts' | 'compareProtocol'>>,
    restart: boolean,
  ): void => {
    const state = get();
    const schedule = patch.schedule ?? state.schedule;
    const protocol = patch.protocol ?? state.protocol;
    const ts = patch.ts ?? state.ts;
    const compareProtocol = patch.compareProtocol === undefined
      ? state.compareProtocol
      : patch.compareProtocol;
    const derived = derive(schedule, protocol, compareProtocol, ts);
    const last = Math.max(0, derived.snapshots.length - 1);
    set({
      ...patch,
      ...derived,
      stepIndex: restart ? 0 : clamp(state.stepIndex, 0, last),
      playing: restart ? false : state.playing,
    });
  };

  return {
    schedule: INITIAL_SCHEDULE,
    protocol: INITIAL_PROTOCOL,
    compareProtocol: null,
    ts: {},
    ...derive(INITIAL_SCHEDULE, INITIAL_PROTOCOL, null, {}),
    stepIndex: 0,
    playing: false,

    setSchedule: (schedule) => recompute({ schedule }, true),
    setProtocol: (protocol) => recompute({
      protocol,
      // Comparing a protocol with itself would draw the same run twice.
      compareProtocol: get().compareProtocol === protocol ? null : get().compareProtocol,
    }, true),
    setCompareProtocol: (compareProtocol) => recompute({
      compareProtocol: compareProtocol === get().protocol ? null : compareProtocol,
    }, false),
    setTs: (tx, value) => {
      const ts = { ...get().ts, [tx]: value };
      recompute({ ts }, true);
    },
    loadPreset: (id) => {
      const preset = PRESETS.find((entry) => entry.id === id);
      if (!preset) return;
      recompute({
        schedule: preset.schedule,
        protocol: preset.protocol,
        ts: preset.ts ?? {},
        compareProtocol: get().compareProtocol === preset.protocol ? null : get().compareProtocol,
      }, true);
    },
    run: () => recompute({}, true),
    seek: (index) => set({
      playing: false,
      stepIndex: clamp(index, 0, Math.max(0, get().snapshots.length - 1)),
    }),
    next: () => set({
      playing: false,
      stepIndex: Math.min(get().stepIndex + 1, Math.max(0, get().snapshots.length - 1)),
    }),
    prev: () => set({ playing: false, stepIndex: Math.max(0, get().stepIndex - 1) }),
    togglePlay: () => {
      const { snapshots, stepIndex, playing } = get();
      if (!snapshots.length) return;
      if (stepIndex >= snapshots.length - 1) set({ stepIndex: 0, playing: true });
      else set({ playing: !playing });
    },
    advance: () => {
      const { snapshots, stepIndex } = get();
      const last = snapshots.length - 1;
      if (stepIndex >= last) {
        set({ playing: false });
        return;
      }
      set({ stepIndex: stepIndex + 1, playing: stepIndex + 1 < last });
    },
  };
});

export default useConcurrencyStore;
