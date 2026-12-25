// Cache walkthrough engine. Every number comes from the verified trace in
// cache_data.md: 32-bit byte addresses, 128-byte cache, 16-byte (4-word) blocks,
// 8 blocks, 14 addresses, LRU replacement inside a set.
// The 88 states follow the step contract in cache_steps.md (S01..S88).
// S01..S43 belong to the `cache-direct` lesson and S44..S88 to the
// `cache-associative` lesson; each state is complete and resolved by its id.

import { lessonStepId, type LessonId, type LessonStepBase } from '../lessons/types';

export const CACHE_BYTES = 128;
export const BLOCK_BYTES = 16;
export const WORD_BYTES = 4;
export const CACHE_BLOCKS = CACHE_BYTES / BLOCK_BYTES;
export const WORDS_PER_BLOCK = BLOCK_BYTES / WORD_BYTES;
export const OFFSET_BITS = 4;
export const ADDRESS_BITS = 32;
export const HIT_TIME_CYCLES = 1;
export const MISS_PENALTY_CYCLES = 100;

export type CacheAssoc = 1 | 2 | 4;
export const CACHE_ASSOCS: readonly CacheAssoc[] = [1, 2, 4];

export const TRACE_ADDRESSES: readonly number[] = [
  0x0000, 0x0004, 0x0000, 0x0010, 0x0018, 0x0020, 0x0024,
  0x0080, 0x0000, 0x0080, 0x0024, 0x0040, 0x0008, 0x0020,
];

export const BOOK_FIG_5_16_MISS_RATES = [10.3, 8.6, 8.3, 8.1] as const;

export function setsCountFor(associativity: CacheAssoc): number {
  return CACHE_BLOCKS / associativity;
}

export function indexBitsFor(associativity: CacheAssoc): number {
  return Math.log2(setsCountFor(associativity));
}

export function tagBitsFor(associativity: CacheAssoc): number {
  return ADDRESS_BITS - indexBitsFor(associativity) - OFFSET_BITS;
}

export function hexAddress(value: number, digits = 4): string {
  return `0x${value.toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function formatRate(hits: number, misses: number): string {
  const accesses = hits + misses;
  if (accesses === 0) return '0';
  return String(Math.round((hits / accesses) * 1000) / 10);
}

export interface SimLine {
  block: number | null;
  lastUsed: number;
}

export interface CacheAccess {
  access: number;
  address: number;
  block: number;
  word: number;
  index: number;
  tag: number;
  offset: number;
  hit: boolean;
  evicted: number | null;
  activeWay: number;
  lruWayBefore: number;
  setsBefore: SimLine[][];
  setsAfter: SimLine[][];
  storedTagBefore: number | null;
  incomingTag: number;
  hits: number;
  misses: number;
}

function cloneSets(sets: SimLine[][]): SimLine[][] {
  return sets.map((set) => set.map((line) => ({ ...line })));
}

/** Smallest last-used stamp among the valid ways of one set. */
export function lruWayOf(set: readonly SimLine[]): number | null {
  let way: number | null = null;
  set.forEach((line, index) => {
    if (line.block === null) return;
    if (way === null || line.lastUsed < set[way].lastUsed) way = index;
  });
  return way;
}

/** Simulate the 14-address trace for 1, 2 or 4 ways with LRU replacement. */
export function simulateCache(associativity: CacheAssoc): CacheAccess[] {
  const setsCount = setsCountFor(associativity);
  const sets: SimLine[][] = Array.from({ length: setsCount }, () =>
    Array.from({ length: associativity }, () => ({ block: null, lastUsed: 0 })),
  );
  let hits = 0;
  let misses = 0;
  const results: CacheAccess[] = [];

  TRACE_ADDRESSES.forEach((address, position) => {
    const access = position + 1;
    const block = Math.floor(address / BLOCK_BYTES);
    const offset = address % BLOCK_BYTES;
    const word = offset / WORD_BYTES;
    const index = block % setsCount;
    const tag = Math.floor(block / setsCount);
    const setsBefore = cloneSets(sets);
    const set = sets[index];

    const hitWay = set.findIndex((line) => line.block === block);
    const hit = hitWay >= 0;
    let activeWay = hitWay;
    let evicted: number | null = null;

    const emptyWay = set.findIndex((line) => line.block === null);
    const lruWayBefore =
      emptyWay >= 0 ? emptyWay : (lruWayOf(set) ?? 0);

    if (hit) {
      hits += 1;
      set[hitWay].lastUsed = access;
    } else {
      misses += 1;
      const way = lruWayBefore;
      evicted = set[way].block;
      set[way] = { block, lastUsed: access };
      activeWay = way;
    }

    results.push({
      access,
      address,
      block,
      word,
      index,
      tag,
      offset,
      hit,
      evicted,
      activeWay,
      lruWayBefore,
      setsBefore,
      setsAfter: cloneSets(sets),
      storedTagBefore: setsBefore[index][lruWayBefore].block === null
        ? null
        : Math.floor((setsBefore[index][lruWayBefore].block as number) / setsCount),
      incomingTag: tag,
      hits,
      misses,
    });
  });

  return results;
}

const SIMULATIONS: Record<CacheAssoc, CacheAccess[]> = {
  1: simulateCache(1),
  2: simulateCache(2),
  4: simulateCache(4),
};

export function simulationFor(associativity: CacheAssoc): CacheAccess[] {
  return SIMULATIONS[associativity];
}

/** Average memory access time: hit time + miss rate x miss penalty. */
export function amatFor(associativity: CacheAssoc): { missRate: number; amat: number } {
  const results = SIMULATIONS[associativity];
  const hits = results[results.length - 1].hits;
  const misses = results[results.length - 1].misses;
  const missRate = misses / (hits + misses);
  return { missRate, amat: HIT_TIME_CYCLES + missRate * MISS_PENALTY_CYCLES };
}

/**
 * S84 block-size model, computed from the same 14-address trace and the same
 * LRU rule, in the 4-way design of the associative lesson. A bigger block puts
 * more bytes on the bus, so the 100-cycle penalty of a 16-byte block grows in
 * proportion to the bytes moved; hit time stays 1 cycle.
 */
export interface BlockSizeModel {
  blockBytes: number;
  ways: number;
  sets: number;
  hits: number;
  misses: number;
  missRate: number;
  missPenalty: number;
  amat: number;
}

export const BLOCK_SIZE_OPTIONS = [16, 32, 64] as const;

function simulateBlockBytes(blockBytes: number): { hits: number; misses: number; ways: number; sets: number } {
  const blocks = CACHE_BYTES / blockBytes;
  const ways = Math.min(4, blocks);
  const sets = blocks / ways;
  const lines: SimLine[][] = Array.from({ length: sets }, () =>
    Array.from({ length: ways }, () => ({ block: null, lastUsed: 0 })),
  );
  let hits = 0;
  let misses = 0;
  TRACE_ADDRESSES.forEach((address, position) => {
    const access = position + 1;
    const block = Math.floor(address / blockBytes);
    const set = lines[block % sets];
    const hitWay = set.findIndex((line) => line.block === block);
    if (hitWay >= 0) {
      hits += 1;
      set[hitWay].lastUsed = access;
      return;
    }
    misses += 1;
    const emptyWay = set.findIndex((line) => line.block === null);
    const way = emptyWay >= 0 ? emptyWay : (lruWayOf(set) ?? 0);
    set[way] = { block, lastUsed: access };
  });
  return { hits, misses, ways, sets };
}

function buildBlockSizeModels(): BlockSizeModel[] {
  return BLOCK_SIZE_OPTIONS.map((blockBytes) => {
    const { hits, misses, ways, sets } = simulateBlockBytes(blockBytes);
    const missRate = misses / (hits + misses);
    const missPenalty = MISS_PENALTY_CYCLES * (blockBytes / BLOCK_BYTES);
    return {
      blockBytes,
      ways,
      sets,
      hits,
      misses,
      missRate,
      missPenalty,
      amat: HIT_TIME_CYCLES + missRate * missPenalty,
    };
  });
}

export const BLOCK_SIZE_MODELS: readonly BlockSizeModel[] = buildBlockSizeModels();

export type CacheWalkPhase =
  | 'intro'
  | 'fields'
  | 'trace'
  | 'assoc'
  | 'replacement'
  | 'numbers'
  | 'threeCs'
  | 'recap';

export type CacheWalkVariant =
  | 'tool'
  | 'hierarchy'
  | 'params'
  | 'rowExpand'
  | 'reset'
  | 'stall'
  | 'loopPulse'
  | 'loopArray'
  | 'blockSlide'
  | 'terms'
  | 'analogy'
  | 'addressBar'
  | 'splitOffset'
  | 'toggleWord'
  | 'splitIndex'
  | 'splitTag'
  | 'formulas'
  | 'typedAddress'
  | 'lookup'
  | 'tagTable'
  | 'tagStorage'
  | 'oneWaySets'
  | 'traceStart'
  | 'traceAccess'
  | 'tagCompare'
  | 'evict'
  | 'conflictMiss'
  | 'missSplit'
  | 'cause'
  | 'switchAssoc'
  | 'fieldWidths'
  | 'resetKeepTrace'
  | 'assocTrace'
  | 'compareRuns'
  | 'fastReplay'
  | 'replay13'
  | 'floor'
  | 'candidates'
  | 'lruView'
  | 'lruWalk'
  | 'lruCost'
  | 'amatFormula'
  | 'bookExample'
  | 'threeDesigns'
  | 'comparators'
  | 'cpi'
  | 'cpiTotal'
  | 'stallShare'
  | 'bookMissRates'
  | 'diminishing'
  | 'threeCs'
  | 'capacityExample'
  | 'blockSize'
  | 'levelStack'
  | 'recap';

export interface CacheWayView {
  valid: boolean;
  block: number | null;
  tag: number | null;
  words: Array<number | null>;
  lastUsed: number | null;
  lru: boolean;
}

export interface CacheSetView {
  index: number;
  ways: CacheWayView[];
}

export interface CacheInspector {
  address: number;
  hex: string;
  bits: string;
  block: number;
  index: number;
  tag: number;
  offset: number;
  word: number;
  tagBits: number;
  indexBits: number;
  offsetBits: number;
  show: { tag: boolean; index: boolean; offset: boolean };
  /** Derived numbers stay hidden until the step that introduces them. */
  reveal: { block: boolean; index: boolean; tag: boolean; offset: boolean; word: boolean };
  arithmetic: string[];
  typed: boolean;
  toggleWord: boolean;
}

export type CachePanel =
  | { kind: 'strips'; count: number }
  | { kind: 'code'; lines: string[]; pulse: 'sum' | 'array' | 'block' | null }
  | { kind: 'terms' }
  | { kind: 'analogy' }
  | { kind: 'formulas'; titleKey?: string; lines: string[] }
  | { kind: 'tagTable'; rows: Array<{ block: number; index: number; tag: number }> }
  | {
      kind: 'bars';
      titleKey?: string;
      bars: Array<{ labelKey?: string; label?: string; value: number; display: string; highlight?: boolean }>;
      max: number;
      dashed?: number;
      noteKey?: string;
    }
  | {
      kind: 'cards';
      titleKey?: string;
      cards: Array<{
        titleKey: string;
        bodyKey?: string;
        bodyParams?: Record<string, string | number>;
        value?: string;
      }>;
    }
  | { kind: 'stats'; titleKey?: string; items: Array<{ labelKey: string; value: string }>; noteKey?: string }
  | { kind: 'chips'; titleKey?: string; items: string[]; highlight?: number[]; noteKey?: string }
  | { kind: 'levels'; titleKey?: string; items: Array<{ nameKey: string; rate?: string; rateKey?: string }> };

export interface CacheStats {
  accesses: number;
  hits: number;
  misses: number;
  hitRate: number;
}

export interface CacheSecondaryView {
  associativity: CacheAssoc;
  sets: CacheSetView[];
  activeSet: number;
  activeWay: number;
  verdict: 'hit' | 'miss';
  evicted: number | null;
  stats: CacheStats;
}

export interface CacheWalkStep extends LessonStepBase {
  /** Contract id from cache_steps.md, S01..S88. */
  contract: string;
  lesson: 'cache-direct' | 'cache-associative';
  phase: CacheWalkPhase;
  variant: CacheWalkVariant;
  associativity: CacheAssoc;
  sets: CacheSetView[];
  setsCount: number;
  ways: number;
  indexBits: number;
  tagBits: number;
  inspector: CacheInspector | null;
  trace: { addresses: readonly number[]; results: Array<'H' | 'M' | null>; index: number | null } | null;
  stats: CacheStats | null;
  activeSet: number | null;
  activeWay: number | null;
  lruWay: number | null;
  evicted: number | null;
  verdict: 'hit' | 'miss' | null;
  lruView: boolean;
  tagCompare: { stored: number | null; incoming: number; mismatch: boolean } | null;
  secondary: CacheSecondaryView | null;
  panel: CachePanel | null;
  /** True after the user has opened the LRU view (S66 onwards). */
  lruAvailable: boolean;
}

function setsView(
  sets: SimLine[][],
  associativity: CacheAssoc,
  activeSet: number | null,
  activeWay: number | null,
  lruWay: number | null,
): CacheSetView[] {
  const setsCount = setsCountFor(associativity);
  return sets.map((set, setIndex) => ({
    index: setIndex,
    ways: set.map((line, wayIndex) => ({
      valid: line.block !== null,
      block: line.block,
      tag: line.block === null ? null : Math.floor(line.block / setsCount),
      words: line.block === null
        ? Array.from({ length: WORDS_PER_BLOCK }, () => null)
        : Array.from({ length: WORDS_PER_BLOCK }, (_, word) => line.block! * WORDS_PER_BLOCK + word),
      lastUsed: line.block === null ? null : line.lastUsed,
      lru: activeSet === setIndex && lruWay === wayIndex && line.block !== null,
    })),
  }));
}

function emptyLines(associativity: CacheAssoc): SimLine[][] {
  return Array.from({ length: setsCountFor(associativity) }, () =>
    Array.from({ length: associativity }, () => ({ block: null, lastUsed: 0 })),
  );
}

export function arithmeticFor(associativity: CacheAssoc, address: number): string[] {
  const setsCount = setsCountFor(associativity);
  const block = Math.floor(address / BLOCK_BYTES);
  const offset = address % BLOCK_BYTES;
  const word = offset / WORD_BYTES;
  const index = block % setsCount;
  const tag = Math.floor(block / setsCount);
  return [
    `${hexAddress(address)} / 16 = ${block} → block ${block}`,
    `${block} mod ${setsCount} = ${index} → index ${index}`,
    `${block} / ${setsCount} = ${tag} → tag ${tag}`,
    `${hexAddress(address)} mod 16 = ${offset} → offset ${offset}`,
    `${offset} / 4 = ${word} → w${word}`,
  ];
}

export interface CacheAddressDecode {
  address: number;
  hex: string;
  bits: string;
  block: number;
  index: number;
  tag: number;
  offset: number;
  word: number;
  tagBits: number;
  indexBits: number;
  offsetBits: number;
}

/** Decode one address for a design. Shared by the inspector and its controls. */
export function decodeCacheAddress(
  associativity: CacheAssoc,
  address: number,
): CacheAddressDecode {
  const setsCount = setsCountFor(associativity);
  const block = Math.floor(address / BLOCK_BYTES);
  const offset = address % BLOCK_BYTES;
  const word = offset / WORD_BYTES;
  return {
    address,
    hex: hexAddress(address),
    bits: address.toString(2).padStart(ADDRESS_BITS, '0'),
    block,
    index: block % setsCount,
    tag: Math.floor(block / setsCount),
    offset,
    word,
    tagBits: tagBitsFor(associativity),
    indexBits: indexBitsFor(associativity),
    offsetBits: OFFSET_BITS,
  };
}

function makeInspector(
  associativity: CacheAssoc,
  address: number,
  options: {
    showTag?: boolean;
    showIndex?: boolean;
    showOffset?: boolean;
    reveal?: Partial<CacheInspector['reveal']>;
    typed?: boolean;
    toggleWord?: boolean;
    arithmetic?: string[];
  } = {},
): CacheInspector {
  const decoded = decodeCacheAddress(associativity, address);
  return {
    ...decoded,
    show: {
      tag: options.showTag ?? true,
      index: options.showIndex ?? true,
      offset: options.showOffset ?? true,
    },
    reveal: {
      block: options.reveal?.block ?? true,
      index: options.reveal?.index ?? true,
      tag: options.reveal?.tag ?? true,
      offset: options.reveal?.offset ?? true,
      word: options.reveal?.word ?? true,
    },
    arithmetic: options.arithmetic ?? [],
    typed: options.typed ?? false,
    toggleWord: options.toggleWord ?? false,
  };
}

function zeroStats(): CacheStats {
  return { accesses: 0, hits: 0, misses: 0, hitRate: 0 };
}

function latestResults(associativity: CacheAssoc, upTo: number | null): Array<'H' | 'M' | null> {
  const results = SIMULATIONS[associativity];
  return TRACE_ADDRESSES.map((_, position) => {
    if (upTo === null || position >= upTo) return null;
    return results[position].hit ? 'H' : 'M';
  });
}

interface Init extends Partial<CacheWalkStep> {
  s: number;
  phase: CacheWalkPhase;
  variant: CacheWalkVariant;
  assoc: CacheAssoc;
  msgKey: string;
  params?: Record<string, string | number>;
}

function traceSnapshot(
  associativity: CacheAssoc,
  access: number,
  stage: 'before' | 'after',
  lruView: boolean,
): Partial<CacheWalkStep> {
  const record = SIMULATIONS[associativity][access - 1];
  const setsLines = stage === 'before' ? record.setsBefore : record.setsAfter;
  const hits = stage === 'before' ? record.hits - (record.hit ? 1 : 0) : record.hits;
  const misses = stage === 'before' ? record.misses - (record.hit ? 0 : 1) : record.misses;
  const lruWay = stage === 'before'
    ? record.lruWayBefore
    : lruWayOf(setsLines[record.index]);
  const results = latestResults(associativity, access - 1);
  if (stage === 'after') results[access - 1] = record.hit ? 'H' : 'M';
  const inspector = makeInspector(associativity, record.address, {
    arithmetic: arithmeticFor(associativity, record.address),
  });
  return {
    associativity,
    sets: setsView(setsLines, associativity, record.index, record.activeWay, lruWay),
    inspector,
    trace: { addresses: TRACE_ADDRESSES, results, index: access - 1 },
    stats: { accesses: hits + misses, hits, misses, hitRate: hits + misses === 0 ? 0 : hits / (hits + misses) },
    activeSet: record.index,
    activeWay: record.activeWay,
    lruWay,
    evicted: stage === 'after' ? record.evicted : null,
    verdict: stage === 'after' ? (record.hit ? 'hit' : 'miss') : null,
    lruView,
    tagCompare: {
      stored: record.storedTagBefore,
      incoming: record.incomingTag,
      mismatch: record.storedTagBefore !== record.incomingTag,
    },
  };
}

function buildWalk(): CacheWalkStep[] {
  const raw: Array<Partial<CacheWalkStep> & {
    s: number;
    phase: CacheWalkPhase;
    variant: CacheWalkVariant;
    assoc: CacheAssoc;
    msgKey: string;
    params?: Record<string, string | number>;
  }> = [];
  const add = (init: Init): void => {
    raw.push(init);
  };

  const emptyDefaults = (associativity: CacheAssoc): Partial<CacheWalkStep> => ({
    associativity,
    sets: setsView(emptyLines(associativity), associativity, null, null, null),
    inspector: null,
    trace: null,
    stats: null,
    activeSet: null,
    activeWay: null,
    lruWay: null,
    evicted: null,
    verdict: null,
    lruView: false,
    tagCompare: null,
    secondary: null,
    panel: null,
    lruAvailable: false,
  });

  const blockRow = emptyLines(1);
  blockRow[0][0] = { block: 0, lastUsed: 1 };

  // ---- Intro: S01..S13 ----------------------------------------------------
  add({ s: 1, phase: 'intro', variant: 'tool', assoc: 1, msgKey: 'cacheWalk.s01', ...emptyDefaults(1) });
  add({ s: 2, phase: 'intro', variant: 'hierarchy', assoc: 1, msgKey: 'cacheWalk.s02', ...emptyDefaults(1) });
  add({ s: 3, phase: 'intro', variant: 'params', assoc: 1, msgKey: 'cacheWalk.s03', ...emptyDefaults(1) });
  add({
    s: 4,
    phase: 'intro',
    variant: 'rowExpand',
    assoc: 1,
    msgKey: 'cacheWalk.s04',
    ...emptyDefaults(1),
    activeSet: 0,
    activeWay: 0,
  });
  add({
    s: 5,
    phase: 'intro',
    variant: 'reset',
    assoc: 1,
    msgKey: 'cacheWalk.s05',
    ...emptyDefaults(1),
    stats: zeroStats(),
  });
  add({
    s: 6,
    phase: 'intro',
    variant: 'stall',
    assoc: 1,
    msgKey: 'cacheWalk.s06',
    ...emptyDefaults(1),
    panel: { kind: 'strips', count: 1 },
  });
  add({
    s: 7,
    phase: 'intro',
    variant: 'stall',
    assoc: 1,
    msgKey: 'cacheWalk.s07',
    ...emptyDefaults(1),
    panel: { kind: 'strips', count: 5 },
  });
  add({
    s: 8,
    phase: 'intro',
    variant: 'loopPulse',
    assoc: 1,
    msgKey: 'cacheWalk.s08',
    ...emptyDefaults(1),
    panel: { kind: 'code', lines: ['for (int i = 0; i < 4; i++)', '    sum += a[i];'], pulse: null },
  });
  add({
    s: 9,
    phase: 'intro',
    variant: 'loopPulse',
    assoc: 1,
    msgKey: 'cacheWalk.s09',
    ...emptyDefaults(1),
    panel: { kind: 'code', lines: ['for (int i = 0; i < 4; i++)', '    sum += a[i];'], pulse: 'sum' },
  });
  add({
    s: 10,
    phase: 'intro',
    variant: 'loopArray',
    assoc: 1,
    msgKey: 'cacheWalk.s10',
    ...emptyDefaults(1),
    panel: { kind: 'code', lines: ['for (int i = 0; i < 4; i++)', '    sum += a[i];'], pulse: 'array' },
  });
  add({
    s: 11,
    phase: 'intro',
    variant: 'blockSlide',
    assoc: 1,
    msgKey: 'cacheWalk.s11',
    ...emptyDefaults(1),
    sets: setsView(blockRow, 1, 0, 0, null),
    activeSet: 0,
    activeWay: 0,
    panel: { kind: 'code', lines: ['for (int i = 0; i < 4; i++)', '    sum += a[i];'], pulse: 'block' },
  });
  add({
    s: 12,
    phase: 'intro',
    variant: 'terms',
    assoc: 1,
    msgKey: 'cacheWalk.s12',
    ...emptyDefaults(1),
    sets: setsView(blockRow, 1, 0, 0, null),
    activeSet: 0,
    activeWay: 0,
    panel: { kind: 'terms' },
  });
  add({
    s: 13,
    phase: 'intro',
    variant: 'analogy',
    assoc: 1,
    msgKey: 'cacheWalk.s13',
    ...emptyDefaults(1),
    panel: { kind: 'analogy' },
  });

  // ---- Fields: S14..S24 ---------------------------------------------------
  add({
    s: 14,
    phase: 'fields',
    variant: 'addressBar',
    assoc: 1,
    msgKey: 'cacheWalk.s14',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, {
      showTag: false,
      showIndex: false,
      showOffset: false,
      reveal: { block: false, index: false, tag: false, offset: false, word: false },
    }),
  });
  add({
    s: 15,
    phase: 'fields',
    variant: 'splitOffset',
    assoc: 1,
    msgKey: 'cacheWalk.s15',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, {
      showTag: false,
      showIndex: false,
      showOffset: true,
      reveal: { block: false, index: false, tag: false, offset: true, word: true },
      arithmetic: ['0x0084 mod 16 = 4 → offset 4', '4 / 4 = 1 → w1'],
    }),
  });
  add({
    s: 16,
    phase: 'fields',
    variant: 'toggleWord',
    assoc: 1,
    msgKey: 'cacheWalk.s16',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, {
      showTag: false,
      showIndex: false,
      showOffset: true,
      reveal: { block: false, index: false, tag: false, offset: true, word: true },
      toggleWord: true,
      arithmetic: ['0x0080 mod 16 = 0 → offset 0 → w0', '0x0084 mod 16 = 4 → offset 4 → w1'],
    }),
  });
  add({
    s: 17,
    phase: 'fields',
    variant: 'splitIndex',
    assoc: 1,
    msgKey: 'cacheWalk.s17',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, {
      showTag: false,
      showIndex: true,
      showOffset: true,
      reveal: { block: true, index: true, tag: false, offset: true, word: true },
      arithmetic: ['0x0084 / 16 = 8 → block 8', '8 mod 8 = 0 → index 0'],
    }),
  });
  add({
    s: 18,
    phase: 'fields',
    variant: 'splitTag',
    assoc: 1,
    msgKey: 'cacheWalk.s18',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, {
      arithmetic: ['tag = 32 − 4 − 3 = 25 bits', '8 / 8 = 1 → tag 1'],
    }),
  });
  add({
    s: 19,
    phase: 'fields',
    variant: 'formulas',
    assoc: 1,
    msgKey: 'cacheWalk.s19',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084),
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.formulasTitle',
      lines: ['block = address / 16', 'index = block mod 8', 'tag = block / 8'],
    },
  });
  add({
    s: 20,
    phase: 'fields',
    variant: 'typedAddress',
    assoc: 1,
    msgKey: 'cacheWalk.s20',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, { typed: true, arithmetic: arithmeticFor(1, 0x0084) }),
  });
  add({
    s: 21,
    phase: 'fields',
    variant: 'lookup',
    assoc: 1,
    msgKey: 'cacheWalk.s21',
    ...emptyDefaults(1),
    inspector: makeInspector(1, 0x0084, { typed: true, arithmetic: arithmeticFor(1, 0x0084) }),
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.lookupTitle',
      lines: ['index = 0 → row 0', 'tag = 1 vs —', 'valid = 0', 'MISS'],
    },
  });
  add({
    s: 22,
    phase: 'fields',
    variant: 'tagTable',
    assoc: 1,
    msgKey: 'cacheWalk.s22',
    ...emptyDefaults(1),
    panel: {
      kind: 'tagTable',
      rows: Array.from({ length: 9 }, (_, block) => ({
        block,
        index: block % setsCountFor(1),
        tag: Math.floor(block / setsCountFor(1)),
      })),
    },
  });
  add({
    s: 23,
    phase: 'fields',
    variant: 'tagStorage',
    assoc: 1,
    msgKey: 'cacheWalk.s23',
    ...emptyDefaults(1),
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.tagStorageTitle',
      lines: [
        '16 KiB / 16 B = 1024 blocks',
        'index = 10 bits, offset = 4 bits → tag = 18 bits',
        'data 131072 + valid 1024 + tag 1024 × 18 = 18432 bits',
        '150528 bits = 147 Kibibits = 18.4 KiB',
        '18.4 × 1.15 = 21.2 KiB',
      ],
    },
  });
  add({
    s: 24,
    phase: 'fields',
    variant: 'oneWaySets',
    assoc: 1,
    msgKey: 'cacheWalk.s24',
    ...emptyDefaults(1),
  });

  // ---- Direct-mapped trace: S25..S43 -------------------------------------
  add({
    s: 25,
    phase: 'trace',
    variant: 'traceStart',
    assoc: 1,
    msgKey: 'cacheWalk.s25',
    ...emptyDefaults(1),
    stats: zeroStats(),
    trace: { addresses: TRACE_ADDRESSES, results: latestResults(1, null), index: 0 },
  });

  const traceKey = (associativity: CacheAssoc, access: number): string => {
    const record = SIMULATIONS[associativity][access - 1];
    if (record.hit) return 'cacheWalk.traceHit';
    return record.evicted === null ? 'cacheWalk.traceMissEmpty' : 'cacheWalk.traceMissEvict';
  };

  const addTraceStep = (
    s: number,
    phase: CacheWalkPhase,
    variant: CacheWalkVariant,
    associativity: CacheAssoc,
    access: number,
    lruView = false,
    lruAvailable = false,
    msgKeyOverride?: string,
  ): void => {
    const snapshot = traceSnapshot(associativity, access, 'after', lruView);
    add({
      s,
      phase,
      variant,
      assoc: associativity,
      msgKey: msgKeyOverride ?? traceKey(associativity, access),
      ...emptyDefaults(associativity),
      ...snapshot,
      lruAvailable,
    });
  };

  for (let access = 1; access <= 7; access += 1) {
    addTraceStep(25 + access, 'trace', 'traceAccess', 1, access);
  }

  // S33: access 8, before the eviction (row 0 holds block 0, tag mismatch).
  add({
    s: 33,
    phase: 'trace',
    variant: 'tagCompare',
    assoc: 1,
    msgKey: 'cacheWalk.s33',
    ...emptyDefaults(1),
    ...traceSnapshot(1, 8, 'before', false),
  });
  // S34: access 8, after the eviction.
  addTraceStep(34, 'trace', 'evict', 1, 8);
  // S35: name the conflict miss, same state as S34 with the caption.
  add({
    s: 35,
    phase: 'trace',
    variant: 'conflictMiss',
    assoc: 1,
    msgKey: 'cacheWalk.s35',
    ...emptyDefaults(1),
    ...traceSnapshot(1, 8, 'after', false),
  });
  for (let access = 9; access <= 14; access += 1) {
    // S36..S41: a direct-mapped cache has rows, not ways, so the wording says row.
    const record = SIMULATIONS[1][access - 1];
    const rowKey = record.hit
      ? 'cacheWalk.traceHitRow'
      : record.evicted === null ? 'cacheWalk.traceMissEmptyRow' : 'cacheWalk.traceMissEvictRow';
    addTraceStep(27 + access, 'trace', 'traceAccess', 1, access, false, false, rowKey);
  }
  // S42: split the misses (5 compulsory + 3 conflict).
  add({
    s: 42,
    phase: 'trace',
    variant: 'missSplit',
    assoc: 1,
    msgKey: 'cacheWalk.s42',
    ...emptyDefaults(1),
    ...traceSnapshot(1, 14, 'after', false),
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.missSplitTitle',
      max: 8,
      bars: [
        { labelKey: 'cacheWalk.labels.compulsory', value: 5, display: '5', highlight: true },
        { labelKey: 'cacheWalk.labels.conflict', value: 3, display: '3' },
      ],
    },
  });
  add({
    s: 43,
    phase: 'trace',
    variant: 'cause',
    assoc: 1,
    msgKey: 'cacheWalk.s43',
    ...emptyDefaults(1),
    ...traceSnapshot(1, 14, 'after', false),
  });

  // ---- 2-way: S44..S61 ----------------------------------------------------
  add({
    s: 44,
    phase: 'assoc',
    variant: 'switchAssoc',
    assoc: 2,
    msgKey: 'cacheWalk.s44',
    ...emptyDefaults(2),
    stats: zeroStats(),
    trace: { addresses: TRACE_ADDRESSES, results: latestResults(2, null), index: null },
    panel: {
      kind: 'stats',
      items: [
        { labelKey: 'cacheWalk.labels.setsCount', value: '4' },
        { labelKey: 'cacheWalk.labels.waysCount', value: '2' },
        { labelKey: 'cacheWalk.labels.indexBits', value: '2' },
        { labelKey: 'cacheWalk.labels.tagBits', value: '26' },
      ],
    },
  });
  add({
    s: 45,
    phase: 'assoc',
    variant: 'fieldWidths',
    assoc: 2,
    msgKey: 'cacheWalk.s45',
    ...emptyDefaults(2),
    inspector: makeInspector(2, 0x0084, { arithmetic: arithmeticFor(2, 0x0084) }),
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.tagBitsTitle',
      cards: [
        { titleKey: 'cacheWalk.labels.assoc1', value: '66K' },
        { titleKey: 'cacheWalk.labels.assoc2', value: '70K' },
        { titleKey: 'cacheWalk.labels.assoc4', value: '74K' },
        { titleKey: 'cacheWalk.labels.fullyAssoc', value: '115K' },
      ],
    },
  });
  add({
    s: 46,
    phase: 'assoc',
    variant: 'resetKeepTrace',
    assoc: 2,
    msgKey: 'cacheWalk.s46',
    ...emptyDefaults(2),
    stats: zeroStats(),
    trace: { addresses: TRACE_ADDRESSES, results: latestResults(2, null), index: null },
  });
  for (let access = 1; access <= 14; access += 1) {
    addTraceStep(46 + access, 'assoc', 'assocTrace', 2, access);
  }
  add({
    s: 61,
    phase: 'assoc',
    variant: 'compareRuns',
    assoc: 2,
    msgKey: 'cacheWalk.s61',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 14, 'after', false),
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.missesCompareTitle',
      max: 8,
      bars: [
        { labelKey: 'cacheWalk.labels.assoc1', value: 8, display: '8' },
        { labelKey: 'cacheWalk.labels.assoc2', value: 6, display: '6', highlight: true },
      ],
    },
  });

  // ---- 4-way: S62..S65 ----------------------------------------------------
  add({
    s: 62,
    phase: 'assoc',
    variant: 'switchAssoc',
    assoc: 4,
    msgKey: 'cacheWalk.s62',
    ...emptyDefaults(4),
    stats: zeroStats(),
    trace: { addresses: TRACE_ADDRESSES, results: latestResults(4, null), index: null },
    panel: {
      kind: 'stats',
      items: [
        { labelKey: 'cacheWalk.labels.setsCount', value: '2' },
        { labelKey: 'cacheWalk.labels.waysCount', value: '4' },
        { labelKey: 'cacheWalk.labels.indexBits', value: '1' },
        { labelKey: 'cacheWalk.labels.tagBits', value: '27' },
      ],
    },
  });
  add({
    s: 63,
    phase: 'assoc',
    variant: 'fastReplay',
    assoc: 4,
    msgKey: 'cacheWalk.s63',
    ...emptyDefaults(4),
    ...traceSnapshot(4, 14, 'after', false),
  });
  // S64: replay access 13 (0x0008) in 2-way (miss) and 4-way (hit).
  {
    const four = traceSnapshot(4, 13, 'after', false);
    const twoRecord = SIMULATIONS[2][12];
    const twoLru = lruWayOf(twoRecord.setsAfter[twoRecord.index]);
    add({
      s: 64,
      phase: 'assoc',
      variant: 'replay13',
      assoc: 4,
      msgKey: 'cacheWalk.s64',
      ...emptyDefaults(4),
      ...four,
      secondary: {
        associativity: 2,
        sets: setsView(twoRecord.setsAfter, 2, twoRecord.index, twoRecord.activeWay, twoLru),
        activeSet: twoRecord.index,
        activeWay: twoRecord.activeWay,
        verdict: twoRecord.hit ? 'hit' : 'miss',
        evicted: twoRecord.evicted,
        stats: {
          accesses: twoRecord.hits + twoRecord.misses,
          hits: twoRecord.hits,
          misses: twoRecord.misses,
          hitRate: twoRecord.hits / (twoRecord.hits + twoRecord.misses),
        },
      },
    });
  }
  add({
    s: 65,
    phase: 'assoc',
    variant: 'floor',
    assoc: 4,
    msgKey: 'cacheWalk.s65',
    ...emptyDefaults(4),
    ...traceSnapshot(4, 14, 'after', false),
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.floorTitle',
      max: 8,
      dashed: 5,
      noteKey: 'cacheWalk.labels.floorNote',
      bars: [
        { labelKey: 'cacheWalk.labels.assoc1', value: 8, display: '8' },
        { labelKey: 'cacheWalk.labels.assoc2', value: 6, display: '6' },
        { labelKey: 'cacheWalk.labels.assoc4', value: 5, display: '5', highlight: true },
      ],
    },
  });

  // ---- Replacement / LRU: S66..S72 ---------------------------------------
  add({
    s: 66,
    phase: 'replacement',
    variant: 'candidates',
    assoc: 2,
    msgKey: 'cacheWalk.s66',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 8, 'after', false),
    lruAvailable: true,
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.candidatesTitle',
      cards: [
        { titleKey: 'cacheWalk.labels.assoc1', bodyKey: 'cacheWalk.labels.cand1' },
        { titleKey: 'cacheWalk.labels.assoc2', bodyKey: 'cacheWalk.labels.cand2' },
        { titleKey: 'cacheWalk.labels.assoc4', bodyKey: 'cacheWalk.labels.cand4' },
      ],
    },
  });
  add({
    s: 67,
    phase: 'replacement',
    variant: 'lruView',
    assoc: 2,
    msgKey: 'cacheWalk.s67',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 8, 'after', true),
    lruAvailable: true,
  });
  add({
    s: 68,
    phase: 'replacement',
    variant: 'lruWalk',
    assoc: 2,
    msgKey: 'cacheWalk.s68',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 1, 'after', true),
    lruAvailable: true,
  });
  add({
    s: 69,
    phase: 'replacement',
    variant: 'lruWalk',
    assoc: 2,
    msgKey: 'cacheWalk.s69',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 8, 'after', true),
    lruAvailable: true,
  });
  add({
    s: 70,
    phase: 'replacement',
    variant: 'lruWalk',
    assoc: 2,
    msgKey: 'cacheWalk.s70',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 9, 'after', true),
    lruAvailable: true,
  });
  add({
    s: 71,
    phase: 'replacement',
    variant: 'lruWalk',
    assoc: 2,
    msgKey: 'cacheWalk.s71',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 12, 'after', true),
    lruAvailable: true,
  });
  add({
    s: 72,
    phase: 'replacement',
    variant: 'lruCost',
    assoc: 2,
    msgKey: 'cacheWalk.s72',
    ...emptyDefaults(2),
    ...traceSnapshot(2, 12, 'after', true),
    lruAvailable: true,
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.lruCostTitle',
      cards: [
        { titleKey: 'cacheWalk.labels.assoc2', bodyKey: 'cacheWalk.labels.lru2' },
        { titleKey: 'cacheWalk.labels.assoc4', bodyKey: 'cacheWalk.labels.lru4' },
        { titleKey: 'cacheWalk.labels.assoc8', bodyKey: 'cacheWalk.labels.lru8' },
      ],
    },
  });

  // ---- Numbers: S73..S81 --------------------------------------------------
  add({
    s: 73,
    phase: 'numbers',
    variant: 'amatFormula',
    assoc: 4,
    msgKey: 'cacheWalk.s73',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.amatTitle',
      lines: ['AMAT = hit time + miss rate × miss penalty'],
    },
  });
  add({
    s: 74,
    phase: 'numbers',
    variant: 'bookExample',
    assoc: 4,
    msgKey: 'cacheWalk.s74',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.bookExampleTitle',
      lines: ['1 + 0.05 × 20 = 2 cycles', '2 cycles × 1 ns = 2 ns'],
    },
  });
  {
    const one = amatFor(1);
    const two = amatFor(2);
    const four = amatFor(4);
    const line = (entry: { missRate: number; amat: number }): Record<string, string | number> => ({
      rate: `${Math.round(entry.missRate * 1000) / 10}%`,
      amat: entry.amat.toFixed(2),
    });
    add({
      s: 75,
      phase: 'numbers',
      variant: 'threeDesigns',
      assoc: 4,
      msgKey: 'cacheWalk.s75',
      ...emptyDefaults(4),
      sets: [],
      panel: {
        kind: 'cards',
        titleKey: 'cacheWalk.labels.threeDesignsTitle',
        cards: [
          { titleKey: 'cacheWalk.labels.assoc1', bodyKey: 'cacheWalk.labels.designLine', bodyParams: line(one) },
          { titleKey: 'cacheWalk.labels.assoc2', bodyKey: 'cacheWalk.labels.designLine', bodyParams: line(two) },
          { titleKey: 'cacheWalk.labels.assoc4', bodyKey: 'cacheWalk.labels.designLine', bodyParams: line(four) },
        ],
      },
    });
  }
  add({
    s: 76,
    phase: 'numbers',
    variant: 'comparators',
    assoc: 4,
    msgKey: 'cacheWalk.s76',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.comparatorsTitle',
      cards: [
        { titleKey: 'cacheWalk.labels.assoc1', bodyKey: 'cacheWalk.labels.comp1' },
        { titleKey: 'cacheWalk.labels.assoc4', bodyKey: 'cacheWalk.labels.comp4' },
      ],
    },
  });
  add({
    s: 77,
    phase: 'numbers',
    variant: 'cpi',
    assoc: 4,
    msgKey: 'cacheWalk.s77',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.cpiTitle',
      lines: ['2% × 100 = 2.00 cycles', '36% × 4% × 100 = 1.44 cycles', '2.00 + 1.44 = 3.44 cycles'],
    },
  });
  add({
    s: 78,
    phase: 'numbers',
    variant: 'cpiTotal',
    assoc: 4,
    msgKey: 'cacheWalk.s78',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'formulas',
      titleKey: 'cacheWalk.labels.cpiTotalTitle',
      lines: ['2.00 + 3.44 = 5.44 CPI', '5.44 / 2 = 2.72× slower'],
    },
  });
  add({
    s: 79,
    phase: 'numbers',
    variant: 'stallShare',
    assoc: 4,
    msgKey: 'cacheWalk.s79',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.stallShareTitle',
      max: 100,
      bars: [
        { labelKey: 'cacheWalk.labels.stallBase', value: 63, display: '63%' },
        { labelKey: 'cacheWalk.labels.stallFast', value: 77, display: '77%', highlight: true },
      ],
    },
  });
  add({
    s: 80,
    phase: 'numbers',
    variant: 'bookMissRates',
    assoc: 4,
    msgKey: 'cacheWalk.s80',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.missRatesTitle',
      max: 12,
      bars: [
        { labelKey: 'cacheWalk.labels.assoc1', value: BOOK_FIG_5_16_MISS_RATES[0], display: '10.3%' },
        { labelKey: 'cacheWalk.labels.assoc2', value: BOOK_FIG_5_16_MISS_RATES[1], display: '8.6%' },
        { labelKey: 'cacheWalk.labels.assoc4', value: BOOK_FIG_5_16_MISS_RATES[2], display: '8.3%' },
        { labelKey: 'cacheWalk.labels.assoc8', value: BOOK_FIG_5_16_MISS_RATES[3], display: '8.1%' },
      ],
    },
  });
  add({
    s: 81,
    phase: 'numbers',
    variant: 'diminishing',
    assoc: 4,
    msgKey: 'cacheWalk.s81',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'bars',
      titleKey: 'cacheWalk.labels.missRatesTitle',
      max: 12,
      noteKey: 'cacheWalk.labels.diminishingNote',
      bars: [
        { labelKey: 'cacheWalk.labels.assoc1', value: BOOK_FIG_5_16_MISS_RATES[0], display: '10.3%', highlight: true },
        { labelKey: 'cacheWalk.labels.assoc2', value: BOOK_FIG_5_16_MISS_RATES[1], display: '8.6%', highlight: true },
        { labelKey: 'cacheWalk.labels.assoc4', value: BOOK_FIG_5_16_MISS_RATES[2], display: '8.3%' },
        { labelKey: 'cacheWalk.labels.assoc8', value: BOOK_FIG_5_16_MISS_RATES[3], display: '8.1%' },
      ],
    },
  });

  // ---- Three Cs and closing figures: S82..S85 -----------------------------
  add({
    s: 82,
    phase: 'threeCs',
    variant: 'threeCs',
    assoc: 4,
    msgKey: 'cacheWalk.s82',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.threeCsTitle',
      cards: [
        { titleKey: 'cacheWalk.labels.csCompulsory', bodyKey: 'cacheWalk.labels.csCompulsoryNote' },
        { titleKey: 'cacheWalk.labels.csCapacity', bodyKey: 'cacheWalk.labels.csCapacityNote' },
        { titleKey: 'cacheWalk.labels.csConflict', bodyKey: 'cacheWalk.labels.csConflictNote' },
      ],
    },
  });
  add({
    s: 83,
    phase: 'threeCs',
    variant: 'capacityExample',
    assoc: 4,
    msgKey: 'cacheWalk.s83',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'stats',
      titleKey: 'cacheWalk.labels.capacityTitle',
      items: [
        { labelKey: 'cacheWalk.labels.capDistinct', value: '6' },
        { labelKey: 'cacheWalk.labels.capCache', value: '4' },
        { labelKey: 'cacheWalk.labels.statsAccesses', value: '6' },
        { labelKey: 'cacheWalk.labels.statsMisses', value: '6' },
      ],
    },
  });
  add({
    s: 84,
    phase: 'threeCs',
    variant: 'blockSize',
    assoc: 4,
    msgKey: 'cacheWalk.s84',
    ...emptyDefaults(4),
    sets: [],
    panel: null,
  });
  add({
    s: 85,
    phase: 'threeCs',
    variant: 'levelStack',
    assoc: 4,
    msgKey: 'cacheWalk.s85',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'levels',
      titleKey: 'cacheWalk.labels.levelsTitle',
      items: [
        { nameKey: 'cacheWalk.labels.levelL1', rate: '5–10%' },
        { nameKey: 'cacheWalk.labels.levelL2', rate: '≈4%' },
        { nameKey: 'cacheWalk.labels.levelL3', rate: '≈1%' },
        { nameKey: 'cacheWalk.labels.levelDram', rateKey: 'cacheWalk.labels.levelDramRate' },
      ],
    },
  });

  // ---- Recap: S86..S88 ----------------------------------------------------
  add({
    s: 86,
    phase: 'recap',
    variant: 'recap',
    assoc: 4,
    msgKey: 'cacheWalk.s86',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.recapTitle',
      cards: [{ titleKey: 'cacheWalk.labels.recap1Title', bodyKey: 'cacheWalk.labels.recap1Body' }],
    },
  });
  add({
    s: 87,
    phase: 'recap',
    variant: 'recap',
    assoc: 4,
    msgKey: 'cacheWalk.s87',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.recapTitle',
      cards: [{ titleKey: 'cacheWalk.labels.recap2Title', bodyKey: 'cacheWalk.labels.recap2Body' }],
    },
  });
  add({
    s: 88,
    phase: 'recap',
    variant: 'recap',
    assoc: 4,
    msgKey: 'cacheWalk.s88',
    ...emptyDefaults(4),
    sets: [],
    panel: {
      kind: 'cards',
      titleKey: 'cacheWalk.labels.recapTitle',
      cards: [{ titleKey: 'cacheWalk.labels.recap3Title', bodyKey: 'cacheWalk.labels.recap3Body' }],
    },
  });

  if (raw.length !== 88) throw new Error(`cache walkthrough needs 88 steps, got ${raw.length}`);

  return raw.map((init): CacheWalkStep => {
    const s = init.s;
    const lesson: CacheWalkStep['lesson'] = s <= 43 ? 'cache-direct' : 'cache-associative';
    const localIndex = lesson === 'cache-direct' ? s : s - 43;
    const associativity = init.assoc;
    const sets = init.sets ?? [];
    const params: Record<string, string | number> = {
      s,
      ways: associativity,
      setsCount: setsCountFor(associativity),
      indexBits: indexBitsFor(associativity),
      tagBits: tagBitsFor(associativity),
    };
    const inspector = init.inspector ?? null;
    const trace = init.trace ?? null;
    const stats = init.stats ?? null;
    const sourceAddress = inspector !== null
      ? inspector
      : trace !== null && trace.index !== null
        ? (() => {
            const address = trace.addresses[trace.index];
            const setsCount = setsCountFor(associativity);
            const block = Math.floor(address / BLOCK_BYTES);
            const offset = address % BLOCK_BYTES;
            return {
              hex: hexAddress(address),
              block,
              index: block % setsCount,
              tag: Math.floor(block / setsCount),
              offset,
              word: offset / WORD_BYTES,
            };
          })()
        : null;
    if (sourceAddress !== null) {
      Object.assign(params, {
        address: sourceAddress.hex,
        block: sourceAddress.block,
        index: sourceAddress.index,
        tag: sourceAddress.tag,
        offset: sourceAddress.offset,
        word: sourceAddress.word,
      });
    }
    if (init.activeSet !== null && init.activeSet !== undefined) params.set = init.activeSet;
    if (init.activeWay !== null && init.activeWay !== undefined) params.way = init.activeWay;
    if (trace !== null && trace.index !== null) params.access = trace.index + 1;
    if (stats !== null) {
      params.hits = stats.hits;
      params.misses = stats.misses;
      params.accesses = stats.accesses;
      params.rate = formatRate(stats.hits, stats.misses);
    }
    if (init.evicted !== null && init.evicted !== undefined) params.evicted = init.evicted;
    Object.assign(params, init.params ?? {});

    return {
      id: lessonStepId(lesson as LessonId, localIndex),
      index: localIndex,
      msgKey: init.msgKey,
      msgParams: params,
      contract: `S${String(s).padStart(2, '0')}`,
      lesson,
      phase: init.phase,
      variant: init.variant,
      associativity,
      sets,
      setsCount: setsCountFor(associativity),
      ways: associativity,
      indexBits: indexBitsFor(associativity),
      tagBits: tagBitsFor(associativity),
      inspector,
      trace,
      stats,
      activeSet: init.activeSet ?? null,
      activeWay: init.activeWay ?? null,
      lruWay: init.lruWay ?? null,
      evicted: init.evicted ?? null,
      verdict: init.verdict ?? null,
      lruView: init.lruView ?? false,
      tagCompare: init.tagCompare ?? null,
      secondary: init.secondary ?? null,
      panel: init.panel ?? null,
      lruAvailable: init.lruAvailable ?? false,
    };
  });
}

export const CACHE_WALK_STEPS: readonly CacheWalkStep[] = buildWalk();

export const CACHE_DIRECT_STEPS: readonly CacheWalkStep[] = CACHE_WALK_STEPS.filter(
  (step) => step.lesson === 'cache-direct',
);
export const CACHE_ASSOC_STEPS: readonly CacheWalkStep[] = CACHE_WALK_STEPS.filter(
  (step) => step.lesson === 'cache-associative',
);

export const CACHE_DIRECT_STEP_IDS: readonly string[] = CACHE_DIRECT_STEPS.map((step) => step.id);
export const CACHE_ASSOC_STEP_IDS: readonly string[] = CACHE_ASSOC_STEPS.map((step) => step.id);
export const CACHE_WALK_STEP_IDS: readonly string[] = CACHE_WALK_STEPS.map((step) => step.id);

const STEP_BY_ID: Record<string, CacheWalkStep> = Object.fromEntries(
  CACHE_WALK_STEPS.map((step) => [step.id, step]),
);

export function getCacheWalkStep(id: string): CacheWalkStep | undefined {
  return STEP_BY_ID[id];
}

export function getCacheDirectStep(id: string): CacheWalkStep | undefined {
  return STEP_BY_ID[id];
}

export function getCacheAssociativeStep(id: string): CacheWalkStep | undefined {
  return STEP_BY_ID[id];
}

/** Canonical step id for each associativity control in the scene. */
export const ASSOC_TARGETS: Record<CacheAssoc, string> = {
  1: 'cache-direct:step-25',
  2: 'cache-associative:step-04',
  4: 'cache-associative:step-19',
};
