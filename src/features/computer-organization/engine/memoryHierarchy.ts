// ── Memory hierarchy and locality (§5.1, Figures 5.1–5.3) ───────────────────
// Two ideas the chapter opens with: memory is a pyramid of levels that get
// bigger and slower away from the processor, and programs only touch a small
// part of their address space at a time (temporal and spatial locality).
// The trace keeps one small upper level (a cache of blocks) over a lower level,
// so every access is either a hit in the upper level or a miss that copies one
// whole block up from the lower level.

export type LocalityMode = 'temporal' | 'spatial';
export type HierarchyLevelId = 'processor' | 'cache' | 'main' | 'disk';
export type HierarchyTechnology = 'registers' | 'sram' | 'dram' | 'disk';

export interface HierarchyLevel {
  id: HierarchyLevelId;
  tech: HierarchyTechnology;
}

/** Figure 5.1 from top (closest to the processor) to bottom (largest, slowest). */
export const HIERARCHY_LEVELS: readonly HierarchyLevel[] = [
  { id: 'processor', tech: 'registers' },
  { id: 'cache', tech: 'sram' },
  { id: 'main', tech: 'dram' },
  { id: 'disk', tech: 'disk' },
];

/** A block (line) holds this many consecutive words. */
export const BLOCK_WORDS = 4;
/** Number of blocks the small upper level can hold. */
export const UPPER_BLOCKS = 4;

/** Example timing used for the average access time line (cycles). */
export const HIT_TIME_CYCLES = 1;
export const MISS_PENALTY_CYCLES = 100;

/**
 * Word addresses for each locality pattern:
 * - temporal: words 0, 4 and 8 (one word per block) are visited again soon;
 * - spatial: every word of blocks 0 and 1 is read once, in order.
 */
export const LOCALITY_TRACES: Record<LocalityMode, readonly number[]> = {
  temporal: [0, 4, 0, 8, 4, 0, 8, 0],
  spatial: [0, 1, 2, 3, 4, 5, 6, 7],
};

export interface LocalityStep {
  id: string;
  /** 1-based access number. */
  index: number;
  mode: LocalityMode;
  /** Word address the processor asks for. */
  word: number;
  /** Block that holds the word. */
  block: number;
  firstWord: number;
  lastWord: number;
  hit: boolean;
  /** Blocks in the upper level after this access, oldest first. */
  cached: number[];
  hits: number;
  total: number;
  hitRate: number;
  msgKey: string;
  msgParams: Record<string, string | number>;
}

/** Walks one locality trace through a small upper level of whole blocks. */
export function localityTrace(mode: LocalityMode): LocalityStep[] {
  const cache: number[] = [];
  let hits = 0;
  return LOCALITY_TRACES[mode].map((word, position) => {
    const block = Math.floor(word / BLOCK_WORDS);
    const firstWord = block * BLOCK_WORDS;
    const hit = cache.includes(block);
    if (hit) {
      hits += 1;
    } else {
      if (cache.length >= UPPER_BLOCKS) cache.shift();
      cache.push(block);
    }
    const total = position + 1;
    const msgParams: Record<string, string | number> = hit
      ? { word, block, hitTime: HIT_TIME_CYCLES, hits, total }
      : { word, block, first: firstWord, last: firstWord + BLOCK_WORDS - 1, hits, total };
    return {
      id: `${mode}${position + 1}`,
      index: position + 1,
      mode,
      word,
      block,
      firstWord,
      lastWord: firstWord + BLOCK_WORDS - 1,
      hit,
      cached: [...cache],
      hits,
      total,
      hitRate: hits / total,
      msgKey: hit ? 'memoryHierarchy.steps.hit' : 'memoryHierarchy.steps.miss',
      msgParams,
    };
  });
}

/**
 * Average memory access time: hit time + miss rate × miss penalty.
 * `hits` and `total` come from any prefix of a locality trace.
 */
export function averageAccessTime(
  hits: number,
  total: number,
  hitTime = HIT_TIME_CYCLES,
  missPenalty = MISS_PENALTY_CYCLES,
): number {
  if (total <= 0) return 0;
  const missRate = 1 - hits / total;
  return hitTime + missRate * missPenalty;
}
