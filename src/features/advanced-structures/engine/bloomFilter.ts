// Bloom filter: m bits, k hash functions. Inserting sets k bits; querying only
// answers "maybe present" or "definitely absent". Pure commands, no React.
import type { BaseStep, ParseError } from './shared';

export const BLOOM_BITS = 16;
export const BLOOM_HASHES = 3;
export const MAX_BLOOM_ITEMS = 8;
export const MAX_BLOOM_WORD = 12;

export interface BloomSnapshot {
  m: number;
  k: number;
  bits: number[];
  items: string[];
}

export type BloomPhase = 'insert' | 'insert-done' | 'check' | 'absent' | 'maybe' | 'done';

export interface BloomStep extends BaseStep, BloomSnapshot {
  item: string;
  hashIndex: number;
  position: number;
  active: number[];
  phase: BloomPhase;
  result: 'absent' | 'maybe' | null;
}

export interface BloomResult {
  ok: true;
  snapshot: BloomSnapshot;
  steps: BloomStep[];
  result: 'absent' | 'maybe';
  inserted: string[];
  query: string;
}

const STEP = 'advancedStructures:steps.';

/** FNV-1a with a seed per hash function so each of the k hashes differs. */
export function bloomHash(item: string, seed: number, m: number): number {
  let hash = (2166136261 ^ Math.imul(seed + 1, 2654435761)) >>> 0;
  for (let index = 0; index < item.length; index += 1) {
    hash ^= item.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash % m;
}

export function bloomPositions(item: string, m = BLOOM_BITS, k = BLOOM_HASHES): number[] {
  return Array.from({ length: k }, (_, seed) => bloomHash(item, seed, m));
}

export function parseBloomItems(raw: string): ({ ok: true; items: string[] } | ParseError) {
  const items = raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (items.length === 0) return { ok: false, errorKey: 'errors.itemsEmpty' };
  if (items.length > MAX_BLOOM_ITEMS) return { ok: false, errorKey: 'errors.itemsMax' };
  for (const item of items) {
    if (/\s/.test(item)) return { ok: false, errorKey: 'errors.itemsFormat' };
    if (item.length > MAX_BLOOM_WORD) return { ok: false, errorKey: 'errors.itemsLong' };
  }
  return { ok: true, items };
}

export function runBloomFilter(
  itemsRaw: string,
  queryRaw: string,
  m = BLOOM_BITS,
  k = BLOOM_HASHES,
): BloomResult | ParseError {
  const parsedItems = parseBloomItems(itemsRaw);
  if (!parsedItems.ok) return parsedItems;
  const query = queryRaw.trim();
  if (!query) return { ok: false, errorKey: 'errors.queryEmpty' };
  if (/\s/.test(query)) return { ok: false, errorKey: 'errors.itemsFormat' };
  if (query.length > MAX_BLOOM_WORD) return { ok: false, errorKey: 'errors.itemsLong' };

  let bits = Array.from({ length: m }, () => 0);
  const inserted: string[] = [];
  const steps: BloomStep[] = [];

  const push = (
    phase: BloomPhase,
    item: string,
    hashIndex: number,
    position: number,
    active: number[],
    result: 'absent' | 'maybe' | null,
    msgKey: string,
    msgParams: Record<string, string | number>,
    functionKey: string,
    stepId: string,
  ) => {
    steps.push({
      m,
      k,
      bits: [...bits],
      items: [...inserted],
      item,
      hashIndex,
      position,
      active,
      phase,
      result,
      msgKey,
      msgParams,
      codeTrace: { functionKey, stepId },
    });
  };

  parsedItems.items.forEach((item) => {
    const positions = bloomPositions(item, m, k);
    positions.forEach((position, hashIndex) => {
      bits = [...bits];
      bits[position] = 1;
      push(
        'insert',
        item,
        hashIndex,
        position,
        positions.slice(0, hashIndex + 1),
        null,
        `${STEP}bloomInsert`,
        { item, hash: hashIndex + 1, position },
        'insert',
        'hash',
      );
    });
    inserted.push(item);
    push('insert-done', item, -1, -1, positions, null, `${STEP}bloomInserted`, { item }, 'insert', 'set');
  });

  const queryPositions = bloomPositions(query, m, k);
  let absentAt = -1;
  for (let hashIndex = 0; hashIndex < queryPositions.length; hashIndex += 1) {
    const position = queryPositions[hashIndex];
    push(
      'check',
      query,
      hashIndex,
      position,
      queryPositions.slice(0, hashIndex + 1),
      null,
      `${STEP}bloomCheck`,
      { item: query, hash: hashIndex + 1, position, bit: bits[position] },
      'query',
      'check',
    );
    if (bits[position] === 0) {
      absentAt = hashIndex;
      break;
    }
  }

  const result: 'absent' | 'maybe' = absentAt >= 0 ? 'absent' : 'maybe';
  const reportKey = absentAt >= 0 ? `${STEP}bloomAbsent` : `${STEP}bloomMaybe`;
  push(
    result,
    query,
    absentAt >= 0 ? absentAt : -1,
    absentAt >= 0 ? queryPositions[absentAt] : -1,
    absentAt >= 0 ? queryPositions.slice(0, absentAt + 1) : queryPositions,
    result,
    reportKey,
    absentAt >= 0
      ? { item: query, position: queryPositions[absentAt] }
      : { item: query },
    'query',
    'done',
  );

  return {
    ok: true,
    snapshot: { m, k, bits, items: inserted },
    steps,
    result,
    inserted,
    query,
  };
}
