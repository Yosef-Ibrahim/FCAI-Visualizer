// Static orthogonal 2d range tree: a balanced x-search tree with the points in
// its leaves, and a y-sorted list at every node. Pure commands, no React.
import { formatPoint, pointInRect } from './shared';
import type { BaseStep, Point, Rect } from './shared';

export interface RangeNode {
  id: string;
  xLo: number;
  xHi: number;
  key: number | null;
  point: Point | null;
  left: string | null;
  right: string | null;
  /** Points of the subtree sorted by y (then x). */
  yList: Point[];
}

export interface RangeSnapshot {
  root: string | null;
  nodes: Record<string, RangeNode>;
}

export type RangePhase = 'build' | 'x-visit' | 'x-canonical' | 'x-skip' | 'y-search' | 'report' | 'done';

export interface RangeYSearch {
  nodeId: string;
  bound: 'low' | 'high';
  lo: number;
  hi: number;
  mid: number;
  yLo: number;
  yHi: number;
}

export interface RangeStep extends BaseStep {
  snapshot: RangeSnapshot;
  created: string[];
  activeIds: string[];
  canonical: string[];
  visited: string[];
  ySearch: RangeYSearch | null;
  reported: Point[];
  phase: RangePhase;
}

export interface RangeBuildResult {
  snapshot: RangeSnapshot;
  steps: RangeStep[];
  sortedX: Point[];
}

export interface RangeQueryResult {
  steps: RangeStep[];
  reported: Point[];
  canonical: string[];
}

const STEP = 'advancedStructures:steps.';

function mergeByY(left: readonly Point[], right: readonly Point[]): Point[] {
  const out: Point[] = [];
  let i = 0;
  let j = 0;
  const before = (a: Point, b: Point) => a[1] < b[1] || (a[1] === b[1] && a[0] <= b[0]);
  while (i < left.length && j < right.length) {
    if (before(left[i], right[j])) {
      out.push(left[i]);
      i += 1;
    } else {
      out.push(right[j]);
      j += 1;
    }
  }
  while (i < left.length) out.push(left[i++]);
  while (j < right.length) out.push(right[j++]);
  return out;
}

export function buildRange(points: readonly Point[]): RangeBuildResult {
  const sortedX = [...points].sort((left, right) => left[0] - right[0] || left[1] - right[1]);
  const nodes: Record<string, RangeNode> = {};
  const created: string[] = [];
  const buildSteps: Array<{ id: string; msgKey: string; msgParams: Record<string, string | number>; stepId: string }> = [];

  const build = (lo: number, hi: number): string => {
    const id = `r${lo}-${hi}`;
    if (hi - lo === 1) {
      const point = sortedX[lo];
      nodes[id] = {
        id,
        xLo: point[0],
        xHi: point[0],
        key: null,
        point,
        left: null,
        right: null,
        yList: [point],
      };
      created.push(id);
      buildSteps.push({
        id,
        msgKey: `${STEP}rangeLeaf`,
        msgParams: { point: formatPoint(point) },
        stepId: 'leaf',
      });
      return id;
    }

    const mid = (lo + hi) >> 1;
    const leftId = build(lo, mid);
    const rightId = build(mid, hi);
    const left = nodes[leftId];
    const right = nodes[rightId];
    nodes[id] = {
      id,
      xLo: left.xLo,
      xHi: right.xHi,
      key: right.xLo,
      point: null,
      left: leftId,
      right: rightId,
      yList: mergeByY(left.yList, right.yList),
    };
    created.push(id);
    buildSteps.push({
      id,
      msgKey: `${STEP}rangeNode`,
      msgParams: {
        xLo: left.xLo,
        xHi: right.xHi,
        key: right.xLo,
        count: left.yList.length + right.yList.length,
      },
      stepId: 'merge',
    });
    return id;
  };

  const rootId = sortedX.length ? build(0, sortedX.length) : null;
  const snapshot: RangeSnapshot = { root: rootId, nodes };
  const steps: RangeStep[] = buildSteps.map((entry, index) => ({
    snapshot,
    created: created.slice(0, index + 1),
    activeIds: [entry.id],
    canonical: [],
    visited: [],
    ySearch: null,
    reported: [],
    phase: 'build',
    msgKey: entry.msgKey,
    msgParams: entry.msgParams,
    codeTrace: { functionKey: 'build', stepId: entry.stepId },
  }));
  if (rootId) {
    steps.push({
      snapshot,
      created: [...created],
      activeIds: [rootId],
      canonical: [],
      visited: [],
      ySearch: null,
      reported: [],
      phase: 'done',
      msgKey: `${STEP}rangeBuilt`,
      msgParams: { points: sortedX.length },
      codeTrace: { functionKey: 'build', stepId: 'done' },
    });
  }
  return { snapshot, steps, sortedX };
}

export function queryRange(snapshot: RangeSnapshot, rect: Rect): RangeQueryResult {
  const visited: string[] = [];
  const canonical: string[] = [];
  const reported: Point[] = [];
  const steps: RangeStep[] = [];
  const allCreated = Object.keys(snapshot.nodes);

  const push = (
    activeIds: string[],
    phase: RangePhase,
    msgKey: string,
    msgParams: Record<string, string | number>,
    options: { ySearch?: RangeYSearch | null; functionKey?: string; stepId?: string } = {},
  ) => {
    steps.push({
      snapshot,
      created: allCreated,
      activeIds,
      canonical: [...canonical],
      visited: [...visited],
      ySearch: options.ySearch ?? null,
      reported: [...reported],
      phase,
      msgKey,
      msgParams,
      codeTrace: { functionKey: options.functionKey ?? 'queryX', stepId: options.stepId ?? phase },
    });
  };

  const decompose = (id: string): void => {
    const node = snapshot.nodes[id];
    if (!node) return;
    visited.push(id);

    if (node.xHi < rect[0] || node.xLo > rect[1]) {
      push([id], 'x-skip', `${STEP}rangeSkip`, { xLo: node.xLo, xHi: node.xHi }, { stepId: 'skip' });
      return;
    }
    if (node.xLo >= rect[0] && node.xHi <= rect[1]) {
      canonical.push(id);
      push([id], 'x-canonical', `${STEP}rangeCanonical`, { xLo: node.xLo, xHi: node.xHi, count: node.yList.length }, { stepId: 'canonical' });
      return;
    }
    push([id], 'x-visit', `${STEP}rangeVisit`, { xLo: node.xLo, xHi: node.xHi }, { stepId: 'visit' });
    if (node.left) decompose(node.left);
    if (node.right) decompose(node.right);
  };

  if (snapshot.root) decompose(snapshot.root);

  for (const id of canonical) {
    const node = snapshot.nodes[id];
    const list = node.yList;

    // First index whose y is >= yLo.
    let lowLo = 0;
    let lowHi = list.length;
    while (lowLo < lowHi) {
      const mid = (lowLo + lowHi) >> 1;
      const y = list[mid][1];
      push([id], 'y-search', `${STEP}rangeYProbe`, {
        xLo: node.xLo,
        xHi: node.xHi,
        mid,
        y,
      }, { ySearch: { nodeId: id, bound: 'low', lo: lowLo, hi: lowHi, mid, yLo: rect[2], yHi: rect[3] }, functionKey: 'queryY', stepId: 'low' });
      if (y < rect[2]) lowLo = mid + 1;
      else lowHi = mid;
    }

    // First index whose y is > yHi.
    let highLo = lowLo;
    let highHi = list.length;
    while (highLo < highHi) {
      const mid = (highLo + highHi) >> 1;
      const y = list[mid][1];
      push([id], 'y-search', `${STEP}rangeYProbe`, {
        xLo: node.xLo,
        xHi: node.xHi,
        mid,
        y,
      }, { ySearch: { nodeId: id, bound: 'high', lo: highLo, hi: highHi, mid, yLo: rect[2], yHi: rect[3] }, functionKey: 'queryY', stepId: 'high' });
      if (y > rect[3]) highHi = mid;
      else highLo = mid + 1;
    }

    const found = list.slice(lowLo, highLo).filter((point) => pointInRect(point, rect));
    if (found.length > 0) {
      reported.push(...found);
      push([id], 'report', `${STEP}rangeReport`, {
        xLo: node.xLo,
        xHi: node.xHi,
        count: found.length,
        points: found.map(formatPoint).join(' '),
      }, { functionKey: 'queryY', stepId: 'report' });
    } else {
      push([id], 'report', `${STEP}rangeReportEmpty`, { xLo: node.xLo, xHi: node.xHi }, { functionKey: 'queryY', stepId: 'report' });
    }
  }

  push([], 'done', `${STEP}rangeDone`, { reported: reported.length, canonical: canonical.length }, { functionKey: 'queryX', stepId: 'done' });
  return { steps, reported, canonical };
}
