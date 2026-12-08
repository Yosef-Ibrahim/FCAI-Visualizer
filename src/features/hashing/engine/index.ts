import type { HashStep, HashTableState } from './table';
export interface HashOperationResult {
  reason?: string;
  ok: boolean;
  errorKey?: string;
  inserted?: boolean;
  duplicate?: boolean;
  reusedTombstone?: boolean;
  found?: boolean;
  deleted?: boolean;
  index?: number;
  chainIndex?: number;
  steps: HashStep[];
  table: HashTableState;
}

// @ts-check

// ── Functional hash table ────────────────────────────────────────────────────
// Every command is `(table, key) => { table, steps }` and never mutates its
// input. The four collision strategies share one public surface.

import {
  DEFAULT_TABLE_SIZE,
  HASH_OPS,
  HASH_STRATEGIES,
  HASH_TABLE_SIZES,
  MAX_REHASH_CAPACITY,
  SLOT_STATE,
  formatHashFormula,
  getNextRehashCapacity,
  hash1,
  hash2,
  isPrime,
  nextPrime,
  parseHashKey,
  prevPrime,
  probeIndex,
} from './hash';
import { chainInsert, chainRemove, chainSearch } from './chaining';
import { openInsert, openRemove, openSearch, placeOpen } from './openAddressing';
import {
  CPP_SLOT_ENUM,
  HASH_CODE_SNIPPETS,
  codeLinesFor,
  getHashCodeByLang,
} from './listings';
import {
  cloneTable,
  createTable,
  getMetrics,
  getState,
  makeStep,
  snapshotBuckets,
  tableSize,
  tombstoneCount,
} from './table';

export {
  CPP_SLOT_ENUM,
  DEFAULT_TABLE_SIZE,
  HASH_CODE_SNIPPETS,
  HASH_OPS,
  HASH_STRATEGIES,
  HASH_TABLE_SIZES,
  MAX_REHASH_CAPACITY,
  SLOT_STATE,
  codeLinesFor,
  createTable,
  formatHashFormula,
  getHashCodeByLang,
  getMetrics,
  getNextRehashCapacity,
  getState,
  hash1,
  hash2,
  isPrime,
  nextPrime,
  parseHashKey,
  prevPrime,
  probeIndex,
  snapshotBuckets,
  tableSize,
  tombstoneCount,
};

/**
 * @typedef {import('./table').HashTableState} HashTableState
 * @typedef {import('./table').HashStep} HashStep
 */

/**
 * @param {HashTableState} table
 * @param {unknown} rawKey
 * @returns {{ ok: true, value: number } | { ok: false, errorKey: string, steps: HashStep[], table: HashTableState }}
 */
function validate(table: HashTableState, rawKey: unknown): { ok: true; value: number } | { ok: false; errorKey: string; steps: HashStep[]; table: HashTableState } {
  const parsed = parseHashKey(rawKey);
  if (!parsed.ok) {
    return { ok: false as const, errorKey: (parsed as { ok: false; errorKey: string }).errorKey, steps: [] as HashStep[], table };
  }
  return parsed as { ok: true; value: number };
}

/**
 * Inserts one integer key.
 *
 * @param {HashTableState} table
 * @param {unknown} rawKey
 * @returns {ReturnType<typeof chainInsert> | ReturnType<typeof openInsert> | { ok: false, errorKey: string, steps: HashStep[], table: HashTableState }}
 */
export function insert(table: HashTableState, rawKey: unknown): HashOperationResult {
  const parsed = validate(table, rawKey);
  if (!parsed.ok) return parsed as unknown as HashOperationResult;
  return table.strategy === 'chaining'
    ? (chainInsert(table, parsed.value) as HashOperationResult)
    : (openInsert(table, parsed.value) as HashOperationResult);
}

/**
 * Searches for one integer key.
 *
 * @param {HashTableState} table
 * @param {unknown} rawKey
 * @returns {ReturnType<typeof chainSearch> | ReturnType<typeof openSearch> | { ok: false, errorKey: string, steps: HashStep[], table: HashTableState }}
 */
export function search(table: HashTableState, rawKey: unknown): HashOperationResult {
  const parsed = validate(table, rawKey);
  if (!parsed.ok) return parsed as unknown as HashOperationResult;
  return table.strategy === 'chaining'
    ? (chainSearch(table, parsed.value) as HashOperationResult)
    : (openSearch(table, parsed.value) as HashOperationResult);
}

/**
 * Deletes one integer key. Open addressing leaves a DELETED tombstone.
 *
 * @param {HashTableState} table
 * @param {unknown} rawKey
 * @returns {ReturnType<typeof chainRemove> | ReturnType<typeof openRemove> | { ok: false, errorKey: string, steps: HashStep[], table: HashTableState }}
 */
export function remove(table: HashTableState, rawKey: unknown): HashOperationResult {
  const parsed = validate(table, rawKey);
  if (!parsed.ok) return parsed as unknown as HashOperationResult;
  return table.strategy === 'chaining'
    ? (chainRemove(table, parsed.value) as HashOperationResult)
    : (openRemove(table, parsed.value) as HashOperationResult);
}

/**
 * Collects the active keys in bucket order (chains keep their insertion order).
 *
 * @param {HashTableState} table
 * @returns {number[]}
 */
function activeKeys(table: HashTableState) {
  if (table.strategy === 'chaining') {
    return table.buckets.flatMap((bucket) => [...(/** @type {{ chain: number[] }} */ (bucket).chain ?? [])]);
  }
  return table.buckets
    .filter((bucket) => /** @type {{ state: string }} */ (bucket).state === SLOT_STATE.OCCUPIED)
    .map((bucket) => /** @type {{ key: number | null }} */ (bucket).key)
    .filter((key) => key !== null);
}

/**
 * Expands the table to the next prime ≥ 2m, re-inserting every active key and
 * purging tombstones.
 *
 * @param {HashTableState} table
 * @returns {{ ok: true, oldCapacity: number, newCapacity: number, rehashedCount: number, purgedTombstones: number, steps: HashStep[], table: HashTableState, keys: number[] }}
 */
export function resize(table: HashTableState) {
  const oldCapacity = table.capacity;
  const newCapacity = getNextRehashCapacity(oldCapacity);
  const purgedTombstones = tombstoneCount(table);
  const keys = activeKeys(table);
  const next = createTable(newCapacity, table.strategy);
  /** @type {HashStep[]} */
  const steps = [];
  let totalProbes = 0;
  let totalCollisions = 0;
  let movedCount = 0;

  steps.push(makeStep(next, {
    kind: 'rehash-start',
    phase: 'rehash',
    op: 'rehash',
    key: null,
    formula: formatHashFormula(table.strategy, null, newCapacity, 0),
    collisions: totalCollisions,
    probes: totalProbes,
    msg: `Rehashing table from m = ${oldCapacity} to prime m = ${newCapacity}; moving ${keys.length} active key(s) and purging ${purgedTombstones} tombstone(s).`,
    msgKey: 'hashing:steps.rehashStart',
    msgParams: {
      oldM: oldCapacity,
      newM: newCapacity,
      count: keys.length,
      purged: purgedTombstones,
    },
    marker: 'start',
  }));

  for (const rawKey of keys) {
    if (rawKey === undefined || rawKey === null) continue;
    const key: number = rawKey;
    if (next.strategy === 'chaining') {
      const idx = hash1(key, newCapacity);
      const chain = (next.buckets[idx].chain ??= []);
      if (chain.length > 0) totalCollisions += 1;
      totalProbes += 1;
      chain.push(key);
      movedCount += 1;
      const formula = formatHashFormula('chaining', key, newCapacity, 0);
      steps.push(makeStep(next, {
        kind: 'rehash-move',
        phase: 'rehash',
        op: 'rehash',
        key,
        formula,
        bucketIndex: idx,
        probePath: [idx],
        targetIndex: idx,
        activeChainIndex: chain.length - 1,
        collisions: totalCollisions,
        probes: totalProbes,
        msg: `Re-inserted key ${key} into bucket ${idx} (${formula}).`,
        msgKey: 'hashing:steps.rehashMove',
        msgParams: { key, index: idx, formula },
        marker: 'move',
      }));
      continue;
    }

    const placed = placeOpen(next, key);
    totalProbes += placed.probes;
    totalCollisions += Math.max(0, placed.probes - 1);
    if (!placed.placed) continue;
    movedCount += 1;
    const formula = formatHashFormula(table.strategy, key, newCapacity, placed.stepIndex);
    steps.push(makeStep(next, {
      kind: 'rehash-move',
      phase: 'rehash',
      op: 'rehash',
      key,
      formula,
      bucketIndex: placed.index,
      probePath: placed.probePath,
      targetIndex: placed.index,
      collisions: totalCollisions,
      probes: totalProbes,
      msg: `Re-inserted key ${key} into slot ${placed.index} (${formula}).`,
      msgKey: 'hashing:steps.rehashMove',
      msgParams: { key, index: placed.index, formula },
      marker: 'move',
    }));
  }

  steps.push(makeStep(next, {
    kind: 'rehash-done',
    phase: 'done',
    op: 'rehash',
    key: null,
    formula: formatHashFormula(table.strategy, null, newCapacity, 0),
    collisions: totalCollisions,
    probes: totalProbes,
    msg: `Rehash complete: ${movedCount} key(s) stored in m = ${newCapacity} slots with 0 tombstones.`,
    msgKey: 'hashing:steps.rehashDone',
    msgParams: { count: movedCount, newM: newCapacity },
    marker: 'done',
  }));

  return {
    ok: true,
    oldCapacity,
    newCapacity,
    rehashedCount: movedCount,
    purgedTombstones,
    steps,
    table: next,
    keys,
  };
}

/**
 * Resets the table and loads a deterministic sample that collides on every
 * prime size.
 *
 * @param {HashTableState} table
 * @returns {{ ok: true, keys: number[], steps: HashStep[], table: HashTableState }}
 */
export function loadSample(table: HashTableState) {
  const m = table.capacity;
  const keys = [10, 10 + m, 10 + 2 * m, 2, 2 + m];
  let current = createTable(m, table.strategy);
  /** @type {HashStep[]} */
  const allSteps = [];
  let collisions = 0;
  let probes = 0;

  for (const rawKey of keys) {
    if (rawKey === undefined || rawKey === null) continue;
    const key: number = rawKey;
    const result = insert(current, key);
    if (result.steps.length === 0) continue;
    current = result.table;
    const lastStep = result.steps[result.steps.length - 1];
    collisions = (lastStep.metrics as { collisions: number; probes: number }).collisions;
    probes = (lastStep.metrics as { collisions: number; probes: number }).probes;
    allSteps.push(lastStep);
  }

  const summary = makeStep(current, {
    kind: 'sample',
    phase: 'done',
    op: 'insert',
    key: keys[keys.length - 1],
    formula: formatHashFormula(current.strategy, null, m, 0),
    collisions,
    probes,
    msg: `Loaded sample keys [${keys.join(', ')}] into m = ${m} table.`,
    msgKey: 'hashing:steps.sampleLoaded',
    msgParams: { keys: keys.join(', '), capacity: m },
    marker: 'write',
  });

  return { ok: true, keys, steps: [...allSteps, summary], table: current };
}

/**
 * Empties the table, keeping its strategy and current capacity.
 *
 * @param {HashTableState} table
 * @returns {{ ok: true, steps: HashStep[], table: HashTableState }}
 */
export function clear(table: HashTableState) {
  const next = createTable(table.capacity, table.strategy);
  const step = makeStep(next, {
    kind: 'clear',
    phase: 'done',
    op: 'insert',
    key: null,
    formula: formatHashFormula(table.strategy, null, table.capacity, 0),
    msg: `Cleared hash table (m = ${table.capacity}).`,
    msgKey: 'hashing:steps.cleared',
    msgParams: { capacity: table.capacity },
    marker: 'compute',
  });
  return { ok: true, steps: [step], table: next };
}

/**
 * Recreates an empty table with new options (used when switching strategy or
 * size, which resets the contents exactly like the legacy `setConfig`).
 *
 * @param {HashTableState} table
 * @param {{ strategy?: string, capacity?: number }} [options]
 * @returns {HashTableState}
 */
export function resetTable(table: HashTableState, options: { capacity?: number; strategy?: string } = {}) {
  return createTable(options.capacity ?? table.capacity, options.strategy ?? table.strategy);
}

/**
 * Clones a table without changing it (exposed for command-bus style callers).
 *
 * @param {HashTableState} table
 * @returns {HashTableState}
 */
export function copyTable(table: HashTableState) {
  return cloneTable(table);
}
