import type { HashTableState } from './table';
// @ts-check

// ── Open addressing ─────────────────────────────────────────────────────────
// Linear, quadratic and double hashing share one probe loop. The strategy only
// changes the index formula, supplied by `probeIndex`.

import {
  SLOT_STATE,
  formatHashFormula,
  hash1,
  probeIndex,
} from './hash';
import { cloneTable, makeStep } from './table';

/**
 * @typedef {import('./table').HashTableState} HashTableState
 * @typedef {import('./table').OpenBucket} OpenBucket
 * @typedef {import('./table').HashStep} HashStep
 */

/**
 * @typedef {Object} ProbeVisit
 * @property {number} i Zero-based probe number.
 * @property {number} idx Slot index for this probe.
 * @property {string} formula Formula text for this probe.
 * @property {number[]} probePath Distinct slots visited so far.
 * @property {number} probes Number of distinct probes so far.
 */

/**
 * @typedef {Object} ProbeOutcome
 * @property {string} ended `insert`, `duplicate`, `found`, `delete`, `empty`, `cycle`, `exhausted`, `placed`.
 * @property {number} [index]
 * @property {boolean} [reused]
 * @property {number} [cycleIndex]
 * @property {number[]} probePath
 * @property {number} probes
 */

/**
 * The single probe loop used by insert, search, delete and rehash placement.
 * It stops on a visitor outcome or when the sequence repeats a slot.
 *
 * @param {HashTableState} table
 * @param {number} key
 * @param {(visit: ProbeVisit) => ({ kind: string, index?: number, reused?: boolean } | null | undefined)} visit
 * @returns {ProbeOutcome}
 */
export function walkProbes(table: HashTableState, key: number, visit: (ctx: { i: number; idx: number; formula: string; probePath: number[]; probes: number }) => { kind: string; index?: number; reused?: boolean; [key: string]: unknown } | null | undefined): { ended: string; cycleIndex?: number; probePath: number[]; probes: number; kind?: string; index?: number; reused?: boolean } {
  const m = table.capacity;
  /** @type {Set<number>} */
  const visited = new Set();
  /** @type {number[]} */
  const probePath = [];

  for (let i = 0; i < m; i += 1) {
    const idx = probeIndex(table.strategy, key, m, i);
    if (visited.has(idx)) {
      return { ended: 'cycle', cycleIndex: idx, probePath, probes: probePath.length };
    }

    visited.add(idx);
    probePath.push(idx);
    const stop = visit({
      i,
      idx,
      formula: formatHashFormula(table.strategy, key, m, i),
      probePath,
      probes: probePath.length,
    });
    if (stop) {
      return { ...stop, ended: stop.kind, probePath, probes: probePath.length };
    }
  }

  return { ended: 'exhausted', probePath, probes: probePath.length };
}

/**
 * @param {HashTableState} table
 * @param {number} index
 * @returns {OpenBucket}
 */
function slotAt(table: HashTableState, index: number) {
  return /** @type {OpenBucket} */ (table.buckets[index]);
}

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, inserted: boolean, duplicate: boolean, index: number, reusedTombstone?: boolean, steps: HashStep[], table: HashTableState } | { ok: false, inserted: false, reason: string, errorKey: string, steps: HashStep[], table: HashTableState }}
 */
export function openInsert(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const h1Val = hash1(key, m);
  const baseFormula = formatHashFormula(next.strategy, key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let firstTombstone = -1;
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'insert',
    key,
    formula: baseFormula,
    bucketIndex: h1Val,
    collisions,
    probes: 0,
    msg: `Compute ${baseFormula} — start probing at slot ${h1Val}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula: baseFormula, index: h1Val },
    marker: 'compute',
  }));

  const walk = walkProbes(next, key, ({ idx, formula, probePath, probes }) => {
    const slot = slotAt(next, idx);

    if (slot.state === SLOT_STATE.OCCUPIED) {
      if ((slot.key ?? 0) === key) {
        steps.push(makeStep(next, {
          kind: 'duplicate',
          phase: 'done',
          op: 'insert',
          key,
          formula,
          bucketIndex: idx,
          probePath,
          targetIndex: idx,
          collisions,
          probes,
          msg: `Key ${key} already exists at slot ${idx}; skipping duplicate insert.`,
          msgKey: 'hashing:steps.duplicateFound',
          msgParams: { key, index: idx },
          marker: 'duplicate',
        }));
        return { kind: 'duplicate', index: idx };
      }

      collisions += 1;
      steps.push(makeStep(next, {
        kind: 'collision',
        phase: 'probe',
        op: 'insert',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        targetIndex: firstTombstone !== -1 ? firstTombstone : null,
        collisions,
        probes,
        msg: `Collision at slot ${idx} (occupied by ${(slot.key ?? 0)}); probing next index.`,
        msgKey: 'hashing:steps.probeCollision',
        msgParams: { index: idx, existing: (slot.key ?? 0), step: probes },
        marker: 'collision',
      }));
      return null;
    }

    if (slot.state === SLOT_STATE.DELETED) {
      const isFirst = firstTombstone === -1;
      if (isFirst) firstTombstone = idx;
      steps.push(makeStep(next, {
        kind: 'tombstone',
        phase: 'probe',
        op: 'insert',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        targetIndex: firstTombstone,
        collisions,
        probes,
        msg: isFirst
          ? `Slot ${idx} is a tombstone (DELETED) — remember it as the first reusable slot and continue checking for duplicates.`
          : `Slot ${idx} is another tombstone (DELETED); keeping slot ${firstTombstone} as insertion target and continuing duplicate check.`,
        msgKey: isFirst ? 'hashing:steps.tombstoneRemember' : 'hashing:steps.tombstoneSkip',
        msgParams: { index: idx, firstIndex: firstTombstone },
        marker: 'tombstone',
      }));
      return null;
    }

    const dest = firstTombstone !== -1 ? firstTombstone : idx;
    const reused = firstTombstone !== -1;
    next.buckets[dest] = { index: dest, state: SLOT_STATE.OCCUPIED, key };
    steps.push(makeStep(next, {
      kind: 'insert',
      phase: 'write',
      op: 'insert',
      key,
      formula,
      bucketIndex: dest,
      probePath,
      targetIndex: dest,
      collisions,
      probes,
      msg: reused
        ? `Reached empty slot ${idx} (no duplicate found); inserted key ${key} into remembered tombstone slot ${dest}.`
        : `Slot ${dest} is empty; inserted key ${key}.`,
      msgKey: reused ? 'hashing:steps.insertReuseTombstone' : 'hashing:steps.insertEmpty',
      msgParams: { key, index: dest, emptyIndex: idx },
      marker: 'write',
    }));
    return { kind: 'insert', index: dest, reused };
  });

  if (walk.ended === 'insert' && walk.index !== undefined) {
    return {
      ok: true,
      inserted: true,
      duplicate: false,
      index: walk.index,
      reusedTombstone: Boolean(walk.reused),
      steps,
      table: next,
    };
  }

  if (walk.ended === 'duplicate' && walk.index !== undefined) {
    return {
      ok: true,
      inserted: false,
      duplicate: true,
      index: walk.index,
      steps,
      table: next,
    };
  }

  // A remembered tombstone is reusable once every reachable slot has been
  // checked for a duplicate, even when the probe sequence cycled.
  if (firstTombstone !== -1) {
    next.buckets[firstTombstone] = { index: firstTombstone, state: SLOT_STATE.OCCUPIED, key };
    const formula = formatHashFormula(
      next.strategy,
      key,
      m,
      Math.max(0, walk.probes - 1),
    );
    steps.push(makeStep(next, {
      kind: 'insert',
      phase: 'write',
      op: 'insert',
      key,
      formula,
      bucketIndex: firstTombstone,
      probePath: walk.probePath,
      targetIndex: firstTombstone,
      collisions,
      probes: walk.probes,
      msg: `Finished probing all reachable slots with no duplicate; inserted key ${key} into tombstone slot ${firstTombstone}.`,
      msgKey: 'hashing:steps.insertReuseAfterScan',
      msgParams: { key, index: firstTombstone },
      marker: 'reuse',
    }));
    return {
      ok: true,
      inserted: true,
      duplicate: false,
      index: firstTombstone,
      reusedTombstone: true,
      steps,
      table: next,
    };
  }

  if (walk.ended === 'cycle') {
    const cycleIdx = walk.cycleIndex ?? h1Val;
    const formula = formatHashFormula(next.strategy, key, m, walk.probes);
    steps.push(makeStep(next, {
      kind: 'cycle',
      phase: 'error',
      op: 'insert',
      key,
      formula,
      bucketIndex: cycleIdx,
      probePath: walk.probePath,
      collisions,
      probes: walk.probes,
      msg: `Probe sequence repeated slot ${cycleIdx} after ${walk.probes} probes without finding an open slot — rehash to expand the table.`,
      msgKey: 'hashing:steps.probeCycle',
      msgParams: { index: cycleIdx, probes: walk.probes, key },
      marker: 'error',
    }));
    return {
      ok: false,
      inserted: false,
      reason: 'cycle',
      errorKey: 'hashing:errors.probeCycle',
      steps,
      table: next,
    };
  }

  const formula = formatHashFormula(next.strategy, key, m, Math.max(0, walk.probes - 1));
  steps.push(makeStep(next, {
    kind: 'full',
    phase: 'error',
    op: 'insert',
    key,
    formula,
    bucketIndex: walk.probePath[walk.probePath.length - 1] ?? h1Val,
    probePath: walk.probePath,
    collisions,
    probes: walk.probes,
    msg: `Table is full after probing all ${m} slots; cannot insert key ${key}. Rehash to expand.`,
    msgKey: 'hashing:steps.tableFull',
    msgParams: { capacity: m, key },
    marker: 'error',
  }));
  return {
    ok: false,
    inserted: false,
    reason: 'full',
    errorKey: 'hashing:errors.tableFull',
    steps,
    table: next,
  };
}

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, found: boolean, index: number, steps: HashStep[], table: HashTableState }}
 */
export function openSearch(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const h1Val = hash1(key, m);
  const baseFormula = formatHashFormula(next.strategy, key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'search',
    key,
    formula: baseFormula,
    bucketIndex: h1Val,
    collisions,
    probes: 0,
    msg: `Compute ${baseFormula} — start searching at slot ${h1Val}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula: baseFormula, index: h1Val },
    marker: 'compute',
  }));

  const walk = walkProbes(next, key, ({ idx, formula, probePath, probes }) => {
    const slot = slotAt(next, idx);

    if (slot.state === SLOT_STATE.EMPTY) {
      steps.push(makeStep(next, {
        kind: 'not-found',
        phase: 'done',
        op: 'search',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        collisions,
        probes,
        msg: `Slot ${idx} is EMPTY — stop probing; key ${key} is not in the table.`,
        msgKey: 'hashing:steps.searchEmptyStop',
        msgParams: { key, index: idx },
        marker: 'emptyStop',
      }));
      return { kind: 'empty' };
    }

    if (slot.state === SLOT_STATE.DELETED) {
      steps.push(makeStep(next, {
        kind: 'tombstone',
        phase: 'search',
        op: 'search',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        collisions,
        probes,
        msg: `Slot ${idx} is a tombstone (DELETED) — keep probing past it.`,
        msgKey: 'hashing:steps.searchSkipTombstone',
        msgParams: { index: idx, key },
        marker: 'tombstone',
      }));
      return null;
    }

    if ((slot.key ?? 0) === key) {
      steps.push(makeStep(next, {
        kind: 'found',
        phase: 'done',
        op: 'search',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        targetIndex: idx,
        collisions,
        probes,
        msg: `Found key ${key} at slot ${idx} after ${probes} probe(s).`,
        msgKey: 'hashing:steps.searchFound',
        msgParams: { key, index: idx, probes },
        marker: 'found',
      }));
      return { kind: 'found', index: idx };
    }

    collisions += 1;
    steps.push(makeStep(next, {
      kind: 'collision',
      phase: 'search',
      op: 'search',
      key,
      formula,
      bucketIndex: idx,
      probePath,
      collisions,
      probes,
      msg: `Slot ${idx} holds ${(slot.key ?? 0)} ≠ ${key}; continue probing.`,
      msgKey: 'hashing:steps.searchMismatch',
      msgParams: { index: idx, existing: (slot.key ?? 0), key },
      marker: 'probe',
    }));
    return null;
  });

  if (walk.ended === 'found' && walk.index !== undefined) {
    return { ok: true, found: true, index: walk.index, steps, table: next };
  }

  if (walk.ended === 'empty') {
    return { ok: true, found: false, index: -1, steps, table: next };
  }

  const isCycle = walk.ended === 'cycle';
  steps.push(makeStep(next, {
    kind: 'not-found',
    phase: 'done',
    op: 'search',
    key,
    formula: formatHashFormula(next.strategy, key, m, Math.max(0, walk.probes - 1)),
    bucketIndex: isCycle ? walk.cycleIndex ?? h1Val : walk.probePath[walk.probePath.length - 1] ?? h1Val,
    probePath: walk.probePath,
    collisions,
    probes: walk.probes,
    msg: isCycle
      ? `Probe sequence repeated slot ${walk.cycleIndex}; key ${key} is not in the table.`
      : `Probed all ${m} slots; key ${key} is not in the table.`,
    msgKey: isCycle ? 'hashing:steps.searchCycleStop' : 'hashing:steps.searchExhausted',
    msgParams: isCycle ? { key, index: walk.cycleIndex ?? 0 } : { key, capacity: m },
    marker: 'exhausted',
  }));

  return { ok: true, found: false, index: -1, steps, table: next };
}

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, deleted: boolean, index: number, steps: HashStep[], table: HashTableState }}
 */
export function openRemove(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const h1Val = hash1(key, m);
  const baseFormula = formatHashFormula(next.strategy, key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'delete',
    key,
    formula: baseFormula,
    bucketIndex: h1Val,
    collisions,
    probes: 0,
    msg: `Compute ${baseFormula} — probing from slot ${h1Val} to delete ${key}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula: baseFormula, index: h1Val },
    marker: 'compute',
  }));

  const walk = walkProbes(next, key, ({ idx, formula, probePath, probes }) => {
    const slot = slotAt(next, idx);

    if (slot.state === SLOT_STATE.EMPTY) {
      steps.push(makeStep(next, {
        kind: 'not-found',
        phase: 'done',
        op: 'delete',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        collisions,
        probes,
        msg: `Reached EMPTY slot ${idx}; key ${key} not found, nothing deleted.`,
        msgKey: 'hashing:steps.deleteNotFound',
        msgParams: { key },
        marker: 'emptyStop',
      }));
      return { kind: 'empty' };
    }

    if (slot.state === SLOT_STATE.DELETED) {
      steps.push(makeStep(next, {
        kind: 'tombstone',
        phase: 'probe',
        op: 'delete',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        collisions,
        probes,
        msg: `Slot ${idx} is already a tombstone (DELETED) — continue probing.`,
        msgKey: 'hashing:steps.searchSkipTombstone',
        msgParams: { index: idx, key },
        marker: 'tombstone',
      }));
      return null;
    }

    if ((slot.key ?? 0) === key) {
      next.buckets[idx] = { index: idx, state: SLOT_STATE.DELETED, key: null };
      steps.push(makeStep(next, {
        kind: 'delete',
        phase: 'delete',
        op: 'delete',
        key,
        formula,
        bucketIndex: idx,
        probePath,
        targetIndex: idx,
        collisions,
        probes,
        msg: `Marked slot ${idx} as DELETED (tombstone) so downstream probe chains stay intact.`,
        msgKey: 'hashing:steps.deleteTombstone',
        msgParams: { key, index: idx },
        marker: 'delete',
      }));
      return { kind: 'delete', index: idx };
    }

    collisions += 1;
    steps.push(makeStep(next, {
      kind: 'collision',
      phase: 'probe',
      op: 'delete',
      key,
      formula,
      bucketIndex: idx,
      probePath,
      collisions,
      probes,
      msg: `Slot ${idx} holds ${(slot.key ?? 0)} ≠ ${key}; continue probing.`,
      msgKey: 'hashing:steps.searchMismatch',
      msgParams: { index: idx, existing: (slot.key ?? 0), key },
      marker: 'probe',
    }));
    return null;
  });

  if (walk.ended === 'delete' && walk.index !== undefined) {
    return { ok: true, deleted: true, index: walk.index, steps, table: next };
  }

  if (walk.ended === 'empty') {
    return { ok: true, deleted: false, index: -1, steps, table: next };
  }

  const isCycle = walk.ended === 'cycle';
  steps.push(makeStep(next, {
    kind: 'not-found',
    phase: 'done',
    op: 'delete',
    key,
    formula: formatHashFormula(next.strategy, key, m, Math.max(0, walk.probes - 1)),
    bucketIndex: isCycle ? walk.cycleIndex ?? h1Val : walk.probePath[walk.probePath.length - 1] ?? h1Val,
    probePath: walk.probePath,
    collisions,
    probes: walk.probes,
    msg: isCycle
      ? `Probe sequence repeated slot ${walk.cycleIndex}; key ${key} not found.`
      : `Probed all ${m} slots; key ${key} not found.`,
    msgKey: 'hashing:steps.deleteNotFound',
    msgParams: { key },
    marker: 'exhausted',
  }));

  return { ok: true, deleted: false, index: -1, steps, table: next };
}

/**
 * Places one key into a fresh table during rehash, reusing the shared probe
 * loop without recording a trace step.
 *
 * @param {HashTableState} table Mutated in place by the rehash routine.
 * @param {number} key
 * @returns {{ placed: boolean, index: number, probes: number, probePath: number[], stepIndex: number }}
 */
export function placeOpen(table: HashTableState, key: number) {
  const walk = walkProbes(table, key, ({ idx }) => {
    const slot = slotAt(table, idx);
    if (slot.state === SLOT_STATE.EMPTY) {
      table.buckets[idx] = { index: idx, state: SLOT_STATE.OCCUPIED, key };
      return { kind: 'placed', index: idx };
    }
    return null;
  });

  return {
    placed: walk.ended === 'placed',
    index: walk.index ?? -1,
    probes: walk.probes,
    probePath: walk.probePath,
    stepIndex: Math.max(0, walk.probes - 1),
  };
}
