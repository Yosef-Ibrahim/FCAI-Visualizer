// Preset schedules used by the tests and (later) the preset dropdown.

import { LOST_UPDATE_SCHEDULE } from './lostUpdate';
import type { ProtocolId } from './types';

export interface SchedulePreset {
  id: string;
  label: string;
  schedule: string;
  protocol: ProtocolId;
  /** Default transaction timestamps, when the preset cares about them. */
  ts?: Record<number, number>;
}

export const PRESETS: readonly SchedulePreset[] = [
  {
    id: 'serial',
    label: 'Serial: T1 then T2',
    schedule: 'r1(x); w1(x); c1; r2(x); w2(x); c2',
    protocol: 'basic-2pl',
  },
  {
    id: 'simple-conflict',
    label: 'One conflict: T2 waits for x',
    schedule: 'r1(x); w2(x); c1; c2',
    protocol: 'basic-2pl',
  },
  {
    id: 'deadlock-cycle',
    label: 'Wait-for cycle: T1 -> T3 -> T2 -> T1',
    // Golden test 5: each transaction holds an exclusive lock and then waits for
    // the next one's item. T3 (youngest) is the victim.
    schedule: 'w1(x); w2(y); w3(z); r1(z); r2(x); r3(y)',
    protocol: 'basic-2pl',
    ts: { 1: 1, 2: 2, 3: 3 },
  },
  {
    id: 'phase-violation',
    label: 'Basic 2PL violation: lock after unlock',
    schedule: 'r1(x); U1(x); w1(y); c1',
    protocol: 'basic-2pl',
  },
  {
    id: 'lost-update',
    label: 'Lost update: X = 80, Y = 20',
    schedule: LOST_UPDATE_SCHEDULE,
    protocol: 'basic-2pl',
  },
  {
    id: 'wait-die',
    label: 'Wait-Die: the younger T2 dies, the older T1 waits',
    schedule: 'w1(x); w2(x); w3(z); r1(z); c1; c2; c3',
    protocol: 'wait-die',
    ts: { 1: 1, 2: 2, 3: 3 },
  },
  {
    id: 'wound-wait',
    label: 'Wound-Wait: the younger T2 waits, T1 wounds T3',
    schedule: 'w1(x); w2(x); w3(z); r1(z); c1; c2; c3',
    protocol: 'wound-wait',
    ts: { 1: 1, 2: 2, 3: 3 },
  },
  {
    id: 'no-wait',
    label: 'No-Wait: both conflicts roll back',
    schedule: 'w1(x); w2(x); w3(z); r1(z)',
    protocol: 'no-wait',
  },
  {
    id: 'cautious-wait',
    label: 'Cautious-Wait: T2 waits, T1 waits, T3 is rolled back',
    schedule: 'w1(x); w3(z); w2(x); r1(z); w3(x); c1; c2',
    protocol: 'cautious-wait',
  },
  {
    id: 'data-item-ordering',
    label: 'Data item ordering: locks out of order are rejected',
    schedule: 'r1(z); r1(x); c1',
    protocol: 'data-item-ordering',
  },
  {
    id: 'timestamp-outdated-read',
    label: 'Basic TO: an older transaction reads a newer value',
    schedule: 'w2(x); r1(x); c2',
    protocol: 'basic-to',
    ts: { 1: 1, 2: 2 },
  },
  {
    id: 'timestamp-obsolete-write',
    label: 'Thomas’s rule: an obsolete write is discarded',
    schedule: 'w2(x); w1(x); c2; c1',
    protocol: 'thomas-write',
    ts: { 1: 1, 2: 2 },
  },
  {
    id: 'strict-to-delay',
    label: 'Strict TO: a write waits for the newer writer',
    schedule: 'w2(x); w1(x); c2; c1',
    protocol: 'strict-to',
    ts: { 1: 1, 2: 2 },
  },
];

export function presetById(id: string): SchedulePreset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
