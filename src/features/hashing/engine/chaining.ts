import type { HashTableState } from './table';
// @ts-check

// ── Separate chaining ───────────────────────────────────────────────────────
// Every bucket owns a chain (array) of keys. Deleting unlinks the node, so the
// strategy never produces tombstones.

import { formatHashFormula, hash1 } from './hash';
import { cloneTable, makeStep } from './table';

/**
 * @typedef {import('./table').HashTableState} HashTableState
 * @typedef {import('./table').HashStep} HashStep
 */

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, inserted: boolean, duplicate: boolean, index: number, steps: HashStep[], table: HashTableState }}
 */
export function chainInsert(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const idx = hash1(key, m);
  const formula = formatHashFormula('chaining', key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let probes = 0;
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'insert',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    collisions,
    probes,
    msg: `Compute ${formula} — target bucket ${idx}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula, index: idx },
    marker: 'compute',
  }));

  const chain = (next.buckets[idx].chain ??= []);
  for (let c = 0; c < chain.length; c += 1) {
    probes += 1;
    if (chain[c] === key) {
      steps.push(makeStep(next, {
        kind: 'duplicate',
        phase: 'done',
        op: 'insert',
        key,
        formula,
        bucketIndex: idx,
        probePath: [idx],
        targetIndex: idx,
        activeChainIndex: c,
        collisions,
        probes,
        msg: `Key ${key} already exists in bucket ${idx}; skipping duplicate insert.`,
        msgKey: 'hashing:steps.duplicateFound',
        msgParams: { key, index: idx },
        marker: 'duplicate',
      }));
      return { ok: true, inserted: false, duplicate: true, index: idx, steps, table: next };
    }

    collisions += 1;
    steps.push(makeStep(next, {
      kind: 'probe',
      phase: 'probe',
      op: 'insert',
      key,
      formula,
      bucketIndex: idx,
      probePath: [idx],
      activeChainIndex: c,
      collisions,
      probes,
      msg: `Bucket ${idx} node ${c} holds ${chain[c]} ≠ ${key}; continue walking chain.`,
      msgKey: 'hashing:steps.chainCheckNode',
      msgParams: { index: idx, pos: c, existing: chain[c], key },
      marker: 'probe',
    }));
  }

  chain.push(key);
  const insertedPos = chain.length - 1;
  steps.push(makeStep(next, {
    kind: 'insert',
    phase: 'write',
    op: 'insert',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    targetIndex: idx,
    activeChainIndex: insertedPos,
    collisions,
    probes: Math.max(1, probes),
    msg: insertedPos === 0
      ? `Inserted key ${key} into empty bucket ${idx}.`
      : `Collision resolved by chaining: appended key ${key} to bucket ${idx}.`,
    msgKey: insertedPos === 0 ? 'hashing:steps.insertChainEmpty' : 'hashing:steps.insertChainAppend',
    msgParams: { key, index: idx, length: chain.length },
    marker: 'write',
  }));

  return { ok: true, inserted: true, duplicate: false, index: idx, steps, table: next };
}

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, found: boolean, index: number, chainIndex?: number, steps: HashStep[], table: HashTableState }}
 */
export function chainSearch(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const idx = hash1(key, m);
  const formula = formatHashFormula('chaining', key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let probes = 0;
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'search',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    collisions,
    probes,
    msg: `Compute ${formula} — searching bucket ${idx}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula, index: idx },
    marker: 'compute',
  }));

  const chain = (next.buckets[idx].chain ??= []);
  for (let c = 0; c < chain.length; c += 1) {
    probes += 1;
    if (chain[c] === key) {
      steps.push(makeStep(next, {
        kind: 'found',
        phase: 'done',
        op: 'search',
        key,
        formula,
        bucketIndex: idx,
        probePath: [idx],
        targetIndex: idx,
        activeChainIndex: c,
        collisions,
        probes,
        msg: `Found key ${key} at bucket ${idx}, chain position ${c}.`,
        msgKey: 'hashing:steps.searchFoundChain',
        msgParams: { key, index: idx, pos: c },
        marker: 'found',
      }));
      return { ok: true, found: true, index: idx, chainIndex: c, steps, table: next };
    }

    collisions += 1;
    steps.push(makeStep(next, {
      kind: 'probe',
      phase: 'search',
      op: 'search',
      key,
      formula,
      bucketIndex: idx,
      probePath: [idx],
      activeChainIndex: c,
      collisions,
      probes,
      msg: `Bucket ${idx} node ${c} holds ${chain[c]} ≠ ${key}; advancing along chain.`,
      msgKey: 'hashing:steps.chainCheckNode',
      msgParams: { index: idx, pos: c, existing: chain[c], key },
      marker: 'probe',
    }));
  }

  steps.push(makeStep(next, {
    kind: 'not-found',
    phase: 'done',
    op: 'search',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    collisions,
    probes: Math.max(1, probes),
    msg: `Key ${key} was not found in bucket ${idx}.`,
    msgKey: 'hashing:steps.searchNotFoundChain',
    msgParams: { key, index: idx },
    marker: 'notFound',
  }));

  return { ok: true, found: false, index: -1, steps, table: next };
}

/**
 * @param {HashTableState} table
 * @param {number} key
 * @returns {{ ok: true, deleted: boolean, index: number, steps: HashStep[], table: HashTableState }}
 */
export function chainRemove(table: HashTableState, key: number) {
  const next = cloneTable(table);
  const m = next.capacity;
  const idx = hash1(key, m);
  const formula = formatHashFormula('chaining', key, m, 0);
  /** @type {HashStep[]} */
  const steps = [];
  let probes = 0;
  let collisions = 0;

  steps.push(makeStep(next, {
    kind: 'compute',
    phase: 'hash',
    op: 'delete',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    collisions,
    probes,
    msg: `Compute ${formula} — locating key ${key} in bucket ${idx}.`,
    msgKey: 'hashing:steps.computeHash',
    msgParams: { key, formula, index: idx },
    marker: 'compute',
  }));

  const chain = (next.buckets[idx].chain ??= []);
  for (let c = 0; c < chain.length; c += 1) {
    probes += 1;
    if (chain[c] === key) {
      chain.splice(c, 1);
      steps.push(makeStep(next, {
        kind: 'delete',
        phase: 'delete',
        op: 'delete',
        key,
        formula,
        bucketIndex: idx,
        probePath: [idx],
        targetIndex: idx,
        activeChainIndex: c,
        collisions,
        probes,
        msg: `Unlinked key ${key} from bucket ${idx}.`,
        msgKey: 'hashing:steps.deleteChain',
        msgParams: { key, index: idx },
        marker: 'delete',
      }));
      return { ok: true, deleted: true, index: idx, steps, table: next };
    }

    collisions += 1;
    steps.push(makeStep(next, {
      kind: 'probe',
      phase: 'probe',
      op: 'delete',
      key,
      formula,
      bucketIndex: idx,
      probePath: [idx],
      activeChainIndex: c,
      collisions,
      probes,
      msg: `Bucket ${idx} node ${c} holds ${chain[c]} ≠ ${key}; continue walking chain.`,
      msgKey: 'hashing:steps.chainCheckNode',
      msgParams: { index: idx, pos: c, existing: chain[c], key },
      marker: 'probe',
    }));
  }

  steps.push(makeStep(next, {
    kind: 'not-found',
    phase: 'done',
    op: 'delete',
    key,
    formula,
    bucketIndex: idx,
    probePath: [idx],
    collisions,
    probes: Math.max(1, probes),
    msg: `Key ${key} not found in bucket ${idx}; nothing deleted.`,
    msgKey: 'hashing:steps.deleteNotFound',
    msgParams: { key },
    marker: 'notFound',
  }));

  return { ok: true, deleted: false, index: -1, steps, table: next };
}
