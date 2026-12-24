export interface IntervalRange {
  lo: number;
  hi: number;
}

export interface IntervalNode {
  id: number;
  lo: number;
  hi: number;
  left?: IntervalNode;
  right?: IntervalNode;
}

export interface IntervalTraceStep {
  nodeId: number | null;
  takenIds: number[];
  kind: 'visit' | 'take' | 'skip' | 'stop';
  whyKey: string;
  whyParams?: Record<string, number | string>;
}

export interface IntervalBuild {
  endpoints: number[];
  leaves: IntervalRange[];
  root: IntervalNode;
}

export interface IntervalCanonicalResult {
  cover: IntervalRange[];
  nodeIds: number[];
  steps: IntervalTraceStep[];
}

export type IntervalParseResult =
  | { ok: true; intervals: IntervalRange[] }
  | { ok: false; message: string };

const INTERVAL_TOKEN = /\[((?:-?\d+(?:\.\d+)?)),\s*((?:-?\d+(?:\.\d+)?))\[/g;

export function parseHalfOpenIntervals(text: string): IntervalParseResult {
  const source = text.trim();
  if (!source) return { ok: false, message: 'Enter at least one [l,r[ interval.' };
  const intervals: IntervalRange[] = [];
  let cursor = 0;
  for (const match of source.matchAll(INTERVAL_TOKEN)) {
    const start = match.index ?? 0;
    if (source.slice(cursor, start).trim()) {
      return { ok: false, message: 'Malformed interval syntax. Use [l,r[ separated by spaces.' };
    }
    const lo = Number(match[1]);
    const hi = Number(match[2]);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo >= hi) {
      return { ok: false, message: 'Each interval must have finite l < r values.' };
    }
    intervals.push({ lo, hi });
    cursor = start + match[0].length;
  }
  if (source.slice(cursor).trim() || intervals.length === 0) {
    return { ok: false, message: 'Malformed interval syntax. Use [l,r[ separated by spaces.' };
  }
  return { ok: true, intervals };
}

export function parseHalfOpenQuery(text: string): { ok: true; interval: IntervalRange } | { ok: false; message: string } {
  const parsed = parseHalfOpenIntervals(text);
  if (!parsed.ok) return parsed;
  if (parsed.intervals.length !== 1) return { ok: false, message: 'Enter exactly one query interval.' };
  return { ok: true, interval: parsed.intervals[0] };
}

export function formatInterval(interval: IntervalRange): string {
  return `[${interval.lo},${interval.hi}[`;
}

export function buildIntervalSegmentTree(intervals: IntervalRange[]): IntervalBuild {
  const endpoints = [...new Set(intervals.flatMap((interval) => [interval.lo, interval.hi]))].sort((a, b) => a - b);
  if (endpoints.length < 2) throw new RangeError('At least two distinct endpoints are required.');
  const leaves = endpoints.slice(0, -1).map((lo, index) => ({ lo, hi: endpoints[index + 1] }));

  let nextId = 1;
  const build = (lo: number, hi: number): IntervalNode => {
    const id = nextId++;
    if (hi - lo === 1) return { id, lo: endpoints[lo], hi: endpoints[hi] };
    const mid = Math.floor((lo + hi) / 2);
    return {
      id,
      lo: endpoints[lo],
      hi: endpoints[hi],
      left: build(lo, mid),
      right: build(mid, hi),
    };
  };
  return { endpoints, leaves, root: build(0, endpoints.length - 1) };
}

export function canonicalIntervalCover(build: IntervalBuild, query: IntervalRange): IntervalCanonicalResult {
  const taken: IntervalRange[] = [];
  const nodeIds: number[] = [];
  const steps: IntervalTraceStep[] = [];
  const takenIds = new Set<number>();

  const visit = (node: IntervalNode, depth: number): void => {
    const noOverlap = node.hi <= query.lo || node.lo >= query.hi;
    if (noOverlap) {
      steps.push({
        nodeId: node.id,
        takenIds: [...takenIds],
        kind: 'skip',
        whyKey: 'whyDisjoint',
        whyParams: { lo: node.lo, hi: node.hi, queryLo: query.lo, queryHi: query.hi },
      });
      return;
    }
    if (node.lo >= query.lo && node.hi <= query.hi) {
      taken.push({ lo: node.lo, hi: node.hi });
      nodeIds.push(node.id);
      takenIds.add(node.id);
      steps.push({
        nodeId: node.id,
        takenIds: [...takenIds],
        kind: 'take',
        whyKey: 'whyWhole',
        whyParams: { lo: node.lo, hi: node.hi },
      });
      return;
    }
    steps.push({
      nodeId: node.id,
      takenIds: [...takenIds],
      kind: 'visit',
      whyKey: 'whyPartial',
      whyParams: { lo: node.lo, hi: node.hi, queryLo: query.lo, queryHi: query.hi },
    });
    if (!node.left || !node.right) {
      steps.push({
        nodeId: node.id,
        takenIds: [...takenIds],
        kind: 'stop',
        whyKey: 'whyLeafStop',
        whyParams: { lo: node.lo, hi: node.hi },
      });
      return;
    }
    if (node.left.lo < query.hi && node.left.hi > query.lo) visit(node.left, depth + 1);
    if (node.right.lo < query.hi && node.right.hi > query.lo) visit(node.right, depth + 1);
  };

  visit(build.root, 0);
  return { cover: taken, nodeIds, steps };
}

export const INTERVAL_PRESETS = Object.freeze([
  {
    id: '2021',
    label: '2021 Final items 19-24',
    intervals: '[2,7[ [4,5[ [4,15[ [7,12[ [9,13[ [11,13[ [11,15[',
    queries: ['[9,13[', '[2,15[', '[5,12[', '[4,11[', '[2,12[', '[4,12['],
    leaves: '[2,4[ [4,5[ [5,7[ [7,9[ [9,11[ [11,12[ [12,13[ [13,15[',
  },
  {
    id: '2022',
    label: '2022 Final items 19-24',
    intervals: '[2,3[ [3,6[ [3,8[ [4,12[ [8,12[ [9,15[ [10,12[ [10,15[',
    queries: ['[4,12[', '[2,15[', '[6,12[', '[4,10[', '[2,12[', '[6,15['],
    leaves: '[2,3[ [3,4[ [4,6[ [6,8[ [8,9[ [9,10[ [10,12[ [12,15[',
  },
  {
    id: '2024',
    label: '2024 Final items 16-20',
    intervals: '[1,12[ [1,6[ [3,8[ [8,12[ [9,11[ [9,15[ [10,12[ [10,15[',
    queries: ['[8,12[', '[9,15[', '[3,10[', '[3,11[', '[6,15['],
    leaves: '[1,3[ [3,6[ [6,8[ [8,9[ [9,10[ [10,11[ [11,12[ [12,15[',
  },
] as const);
