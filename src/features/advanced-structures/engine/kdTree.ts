// Static 2d kd tree: axis-aligned separators alternate between x and y, and
// points live only in the leaves. Pure commands, no React.
import { formatNumber, formatPoint, pointInRect } from './shared';
import type { BaseStep, Point, Rect } from './shared';

export type KdAxis = 'x' | 'y';

export interface KdNode {
  id: string;
  axis: KdAxis | null;
  split: number | null;
  point: Point | null;
  left: string | null;
  right: string | null;
}

export interface KdSnapshot {
  root: string | null;
  nodes: Record<string, KdNode>;
}

export type KdPhase = 'build' | 'visit' | 'leaf' | 'report' | 'done';

export interface KdStep extends BaseStep {
  snapshot: KdSnapshot;
  created: string[];
  activeId: string | null;
  visited: string[];
  reported: Point[];
  rejected: Point[];
  phase: KdPhase;
  branch: 'left' | 'right' | 'both' | 'leaf' | null;
}

export interface KdBuildResult {
  snapshot: KdSnapshot;
  steps: KdStep[];
}

export interface KdQueryResult {
  steps: KdStep[];
  reported: Point[];
}

const STEP = 'advancedStructures:steps.';

function nextAxis(axis: KdAxis): KdAxis {
  return axis === 'x' ? 'y' : 'x';
}

export function buildKd(points: readonly Point[]): KdBuildResult {
  const nodes: Record<string, KdNode> = {};
  const steps: KdStep[] = [];
  const created: string[] = [];
  let counter = 0;

  const push = (activeId: string, msgKey: string, msgParams: Record<string, string | number>, stepId: string) => {
    steps.push({
      snapshot: { root: null, nodes: { ...nodes } },
      created: [...created],
      activeId,
      visited: [],
      reported: [],
      rejected: [],
      phase: 'build',
      branch: null,
      msgKey,
      msgParams,
      codeTrace: { functionKey: 'build', stepId },
    });
  };

  const build = (subset: readonly Point[], axis: KdAxis): string => {
    if (subset.length === 1) {
      counter += 1;
      const id = `k${counter}`;
      nodes[id] = { id, axis: null, split: null, point: subset[0], left: null, right: null };
      created.push(id);
      push(id, `${STEP}kdLeaf`, { point: formatPoint(subset[0]) }, 'leaf');
      return id;
    }

    const sorted = [...subset].sort((left, right) => (
      axis === 'x' ? left[0] - right[0] || left[1] - right[1] : left[1] - right[1] || left[0] - right[0]
    ));
    const mid = sorted.length >> 1;
    const leftPoints = sorted.slice(0, mid);
    const rightPoints = sorted.slice(mid);
    const coord = (point: Point) => (axis === 'x' ? point[0] : point[1]);
    const leftMax = Math.max(...leftPoints.map(coord));
    const rightMin = Math.min(...rightPoints.map(coord));
    const split = (leftMax + rightMin) / 2;

    const leftId = build(leftPoints, nextAxis(axis));
    const rightId = build(rightPoints, nextAxis(axis));
    counter += 1;
    const id = `k${counter}`;
    nodes[id] = { id, axis, split, point: null, left: leftId, right: rightId };
    created.push(id);
    push(
      id,
      `${STEP}kdSplit`,
      { axis: axis.toUpperCase(), split: formatNumber(split), count: subset.length },
      'split',
    );
    return id;
  };

  const rootId = build(points, 'x');
  const snapshot: KdSnapshot = { root: rootId, nodes };
  for (const step of steps) step.snapshot = snapshot;
  steps.push({
    snapshot,
    created: [...created],
    activeId: rootId,
    visited: [],
    reported: [],
    rejected: [],
    phase: 'done',
    branch: null,
    msgKey: `${STEP}kdBuilt`,
    msgParams: { points: points.length },
    codeTrace: { functionKey: 'build', stepId: 'done' },
  });

  return { snapshot, steps };
}

export function queryKd(snapshot: KdSnapshot, rect: Rect): KdQueryResult {
  const visited: string[] = [];
  const reported: Point[] = [];
  const rejected: Point[] = [];
  const steps: KdStep[] = [];
  const allCreated = Object.keys(snapshot.nodes);

  const push = (
    activeId: string,
    phase: KdPhase,
    branch: KdStep['branch'],
    msgKey: string,
    msgParams: Record<string, string | number>,
    stepId: string,
  ) => {
    steps.push({
      snapshot,
      created: allCreated,
      activeId,
      visited: [...visited],
      reported: [...reported],
      rejected: [...rejected],
      phase,
      branch,
      msgKey,
      msgParams,
      codeTrace: { functionKey: 'query', stepId },
    });
  };

  const walk = (id: string): void => {
    const node = snapshot.nodes[id];
    if (!node) return;
    visited.push(id);

    if (node.point) {
      if (pointInRect(node.point, rect)) {
        reported.push(node.point);
        push(id, 'report', 'leaf', `${STEP}kdReport`, { point: formatPoint(node.point) }, 'leaf');
      } else {
        rejected.push(node.point);
        push(id, 'leaf', 'leaf', `${STEP}kdReject`, { point: formatPoint(node.point) }, 'leaf');
      }
      return;
    }

    if (node.axis === null || node.split === null) return;
    const low = node.axis === 'x' ? rect[0] : rect[2];
    const high = node.axis === 'x' ? rect[1] : rect[3];
    const split = node.split;

    if (high < split) {
      push(id, 'visit', 'left', `${STEP}kdGoLeft`, { axis: node.axis.toUpperCase(), split: formatNumber(split) }, 'visit');
      walk(node.left as string);
    } else if (low > split) {
      push(id, 'visit', 'right', `${STEP}kdGoRight`, { axis: node.axis.toUpperCase(), split: formatNumber(split) }, 'visit');
      walk(node.right as string);
    } else {
      push(id, 'visit', 'both', `${STEP}kdGoBoth`, { axis: node.axis.toUpperCase(), split: formatNumber(split) }, 'visit');
      walk(node.left as string);
      walk(node.right as string);
    }
  };

  if (snapshot.root) walk(snapshot.root);

  push('', 'done', null, `${STEP}kdDone`, { reported: reported.length, visited: visited.length }, 'done');
  return { steps, reported };
}
