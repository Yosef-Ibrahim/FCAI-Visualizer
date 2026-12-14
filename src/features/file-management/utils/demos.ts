// @ts-check

// One-click demonstrations for the two concepts the guide explains. Each helper
// runs the real engine commands and hands back the concatenated trace, so the
// stage plays an operation the learner could have performed by hand — nothing is
// fabricated and the policy/binding toggles change the visible outcome.

import type { FileSystemState } from '../engine/presets';
import type { FileStep } from '../engine/unifiedFileEngine';
import { deleteRecord, insertRecord, updateRecord } from '../engine/unifiedFileEngine';

export type DemoKind = 'split' | 'relocate';

export type DemoOutcome =
  | {
    ok: true;
    kind: DemoKind;
    state: FileSystemState;
    steps: FileStep[];
    /** PK the stage should focus once the trace is loaded. */
    selectPk: string;
  }
  | {
    ok: false;
    kind: DemoKind;
    /** i18n key (with its namespace) explaining why the state cannot show it. */
    noticeKey: string;
  };

const DEMO_PK_PREFIX = 'DEMO';
const NOTICE_KEY = 'fileManagement:demo.needsVariableFields';

function fail(kind: DemoKind): DemoOutcome {
  return { ok: false, kind, noticeKey: NOTICE_KEY };
}

/** Fixed-width fields pad every record to the same length, so no slit is left. */
function hasVariableWidths(state: FileSystemState) {
  return state.fieldMode !== 'fixed';
}

function nextDemoPk(state: FileSystemState) {
  const taken = new Set(state.slots.filter((slot) => !slot.deleted).map((slot) => slot.pk));
  for (let i = 1; i <= 99; i += 1) {
    const pk = `${DEMO_PK_PREFIX}${i}`;
    if (!taken.has(pk)) return pk;
  }
  return `${DEMO_PK_PREFIX}99`;
}

/**
 * Reclaim the biggest live record and store a much shorter one in its hole, so
 * the slit is large enough to show up as a hole (external) or as padding
 * (internal) whichever policy is active.
 *
 * @param {FileSystemState} state
 * @returns {DemoOutcome}
 */
export function buildSplitDemo(state: FileSystemState): DemoOutcome {
  if (!hasVariableWidths(state)) return fail('split');

  const live = state.slots
    .map((slot, idx) => ({ slot, idx }))
    .filter((entry) => !entry.slot.deleted)
    .sort((a, b) => (b.slot.size ?? 0) - (a.slot.size ?? 0));
  if (!live.length) return { ok: false, kind: 'split', noticeKey: 'fileManagement:errors.selectLiveRow' };

  const removed = deleteRecord(state, live[0].idx);
  if (removed.errorKey || !removed.steps.length) {
    return { ok: false, kind: 'split', noticeKey: removed.errorKey ?? 'fileManagement:errors.selectLiveRow' };
  }

  const pk = nextDemoPk(state);
  const inserted = insertRecord(removed.state, { pk, composer: 'MOZART', title: 'Solo' });
  if (inserted.errorKey || !inserted.steps.length) {
    return { ok: false, kind: 'split', noticeKey: inserted.errorKey ?? 'fileManagement:errors.selectLiveRow' };
  }

  return {
    ok: true,
    kind: 'split',
    state: inserted.state,
    steps: [...removed.steps, ...inserted.steps],
    selectPk: pk,
  };
}

/**
 * Grow one record past its slot so the engine relocates it. Under late binding
 * no Label ID List node changes; under early binding the node holding its offset
 * has to be rewritten — which is exactly the point of the demo.
 *
 * @param {FileSystemState} state
 * @returns {DemoOutcome}
 */
export function buildRelocationDemo(state: FileSystemState): DemoOutcome {
  if (!hasVariableWidths(state)) return fail('relocate');

  const live = state.slots
    .map((slot, idx) => ({ slot, idx }))
    .filter((entry) => !entry.slot.deleted)
    .sort((a, b) => (a.slot.size ?? 0) - (b.slot.size ?? 0));
  if (!live.length) return { ok: false, kind: 'relocate', noticeKey: 'fileManagement:errors.selectLiveRow' };

  const { slot, idx } = live[0];
  const result = updateRecord(state, idx, {
    composer: slot.composer,
    title: `${slot.title} — relocated`,
  });
  if (result.errorKey || !result.steps.length) {
    return { ok: false, kind: 'relocate', noticeKey: result.errorKey ?? 'fileManagement:errors.selectLiveRow' };
  }

  return {
    ok: true,
    kind: 'relocate',
    state: result.state,
    steps: result.steps,
    selectPk: slot.pk,
  };
}
