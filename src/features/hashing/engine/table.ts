export interface Bucket {
  index: number;
  state?: string;
  key?: number | null;
  chain?: number[];
}

export type OpenBucket = Bucket;
export type ChainBucket = Bucket;

export interface HashTableState {
  strategy: string;
  capacity: number;
  buckets: Bucket[];
  [key: string]: unknown;
}

export interface HashStep {
  [key: string]: unknown;
}

// @ts-check

// ── Table state, metrics and trace steps ────────────────────────────────────
// A table is a plain immutable-by-convention object. Commands clone it before
// mutating, so every trace step can keep its own bucket snapshot.

import { codeLinesFor } from './listings';
import {
  DEFAULT_TABLE_SIZE,
  HASH_STRATEGIES,
  SLOT_STATE,
  formatHashFormula,
  isPrime,
} from './hash';

/**
 * @typedef {Object} OpenBucket
 * @property {number} index
 * @property {string} state
 * @property {number | null} key
 */

/**
 * @typedef {Object} ChainBucket
 * @property {number} index
 * @property {number[]} chain
 */

/** @typedef {OpenBucket | ChainBucket} Bucket */

/**
 * @typedef {Object} HashTableState
 * @property {string} strategy
 * @property {number} capacity
 * @property {Bucket[]} buckets
 */

/**
 * @typedef {Object} HashMetrics
 * @property {number} size
 * @property {number} capacity
 * @property {number} loadFactor
 * @property {number} tombstones
 * @property {number} effectiveLoad
 * @property {number} collisions
 * @property {number} probes
 */

/**
 * @typedef {Object} StepSnapshotBucket
 * @property {number} index
 * @property {string} state
 * @property {number | null} key
 * @property {number[]} chain
 */

/**
 * @typedef {Object} HashStep
 * @property {string} kind
 * @property {string} phase
 * @property {string} op
 * @property {string} strategy
 * @property {number | null} key
 * @property {string} formula
 * @property {number | null} bucketIndex
 * @property {number[]} probePath
 * @property {number | null} targetIndex
 * @property {number | null} activeChainIndex
 * @property {StepSnapshotBucket[]} buckets
 * @property {HashMetrics} metrics
 * @property {string} msg
 * @property {string} msgKey
 * @property {Record<string, string | number>} msgParams
 * @property {{ js: number, python: number, cpp: number }} codeLines
 */

/**
 * Creates an empty table. Non-prime sizes fall back to the default size, and
 * unknown strategies fall back to linear probing.
 *
 * @param {number} [size]
 * @param {string} [strategy]
 * @returns {HashTableState}
 */
export function createTable(size = DEFAULT_TABLE_SIZE, strategy = 'linear'): HashTableState {
  const safeStrategy = HASH_STRATEGIES.includes(strategy) ? strategy : 'linear';
  const capacity = isPrime(size) ? size : DEFAULT_TABLE_SIZE;
  /** @type {Bucket[]} */
  const buckets = Array.from({ length: capacity }, (_, index) => (
    safeStrategy === 'chaining'
      ? { index, chain: [] }
      : { index, state: SLOT_STATE.EMPTY, key: null }
  ));
  return { strategy: safeStrategy, capacity, buckets };
}

/**
 * Deep-copies the mutable parts of a table before a command mutates it.
 *
 * @param {HashTableState} table
 * @returns {HashTableState}
 */
export function cloneTable(table: HashTableState): HashTableState {
  return {
    strategy: table.strategy,
    capacity: table.capacity,
    buckets: table.strategy === 'chaining'
      ? table.buckets.map((bucket) => ({
          index: bucket.index,
          chain: [...(/** @type {ChainBucket} */ (bucket).chain ?? [])],
        }))
      : table.buckets.map((bucket) => ({ ...bucket })),
  };
}

/**
 * @param {HashTableState} table
 * @returns {StepSnapshotBucket[]}
 */
export function snapshotBuckets(table: HashTableState): Bucket[] {
  if (table.strategy === 'chaining') {
    return table.buckets.map((bucket) => {
      const chain = [...(/** @type {ChainBucket} */ (bucket).chain ?? [])];
      return {
        index: bucket.index,
        state: chain.length > 0 ? SLOT_STATE.OCCUPIED : SLOT_STATE.EMPTY,
        key: chain.length > 0 ? chain[0] : null,
        chain,
      };
    });
  }

  return table.buckets.map((bucket) => {
    const open = /** @type {OpenBucket} */ (bucket);
    return {
      index: open.index,
      state: open.state,
      key: open.state === SLOT_STATE.OCCUPIED ? open.key : null,
      chain: open.state === SLOT_STATE.OCCUPIED && open.key != null ? [open.key] : [],
    };
  });
}

/**
 * @param {HashTableState} table
 * @returns {number}
 */
export function tableSize(table: HashTableState): number {
  if (table.strategy === 'chaining') {
    return table.buckets.reduce(
      (sum, bucket) => sum + (/** @type {ChainBucket} */ (bucket).chain ?? []).length,
      0,
    );
  }
  return table.buckets.reduce(
    (sum, bucket) => sum + (/** @type {OpenBucket} */ (bucket).state === SLOT_STATE.OCCUPIED ? 1 : 0),
    0,
  );
}

/**
 * @param {HashTableState} table
 * @returns {number}
 */
export function tombstoneCount(table: HashTableState): number {
  if (table.strategy === 'chaining') return 0;
  return table.buckets.reduce(
    (sum, bucket) => sum + (/** @type {OpenBucket} */ (bucket).state === SLOT_STATE.DELETED ? 1 : 0),
    0,
  );
}

/**
 * @param {HashTableState} table
 * @param {number} [collisions]
 * @param {number} [probes]
 * @returns {HashMetrics}
 */
export function getMetrics(table: HashTableState, collisions = 0, probes = 0) {
  const size = tableSize(table);
  const tombstones = tombstoneCount(table);
  return {
    size,
    capacity: table.capacity,
    loadFactor: size / table.capacity,
    tombstones,
    effectiveLoad: (size + tombstones) / table.capacity,
    collisions,
    probes,
  };
}

/**
 * Public table descriptor used by the store and the tests.
 *
 * @param {HashTableState} table
 * @returns {{ strategy: string, capacity: number, buckets: StepSnapshotBucket[], metrics: HashMetrics }}
 */
export function getState(table: HashTableState) {
  return {
    strategy: table.strategy,
    capacity: table.capacity,
    buckets: snapshotBuckets(table),
    metrics: getMetrics(table),
  };
}

/**
 * @param {HashTableState} table
 * @param {Object} context
 * @param {string} context.kind
 * @param {string} context.phase
 * @param {string} context.op
 * @param {number | null} [context.key]
 * @param {string} [context.formula]
 * @param {number | null} [context.bucketIndex]
 * @param {number[]} [context.probePath]
 * @param {number | null} [context.targetIndex]
 * @param {number | null} [context.activeChainIndex]
 * @param {number} [context.collisions]
 * @param {number} [context.probes]
 * @param {string} context.msg
 * @param {string} context.msgKey
 * @param {Record<string, string | number>} [context.msgParams]
 * @param {string} context.marker Semantic listing marker for `codeLines`.
 * @returns {HashStep}
 */
export interface MakeStepContext {
  kind: string;
  phase?: string;
  op: string;
  key?: number | null;
  formula?: string;
  bucketIndex?: number | null;
  probePath?: number[];
  targetIndex?: number | null;
  activeChainIndex?: number | null;
  msgKey: string;
  msgParams?: Record<string, string | number>;
  marker: string;
  collisions?: number;
  probes?: number;
  [key: string]: unknown;
}
export function makeStep(table: HashTableState, context: MakeStepContext): HashStep {
  const {
    kind,
    phase,
    op,
    key = null,
    formula = formatHashFormula(table.strategy, key, table.capacity, 0),
    bucketIndex = null,
    probePath = [],
    targetIndex = null,
    activeChainIndex = null,
    collisions = 0,
    probes = 0,
    msg,
    msgKey,
    msgParams = {},
    marker,
  } = context;

  return {
    kind,
    phase,
    op,
    strategy: table.strategy,
    key,
    formula,
    bucketIndex,
    probePath: [...probePath],
    targetIndex,
    activeChainIndex,
    buckets: snapshotBuckets(table),
    metrics: getMetrics(table, collisions, probes),
    msg,
    msgKey,
    msgParams: { ...msgParams },
    codeLines: codeLinesFor(table.strategy, op, marker),
  };
}
