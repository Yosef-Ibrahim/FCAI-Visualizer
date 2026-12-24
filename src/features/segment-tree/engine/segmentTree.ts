// Functional segment-tree engine.
// The tree uses the standard 4n backing array, 1-indexed nodes (children 2i and
// 2i+1), a power-of-two padding so every level is full, and lazy propagation for
// range additions. Every command is pure: it clones the input snapshot, runs the
// algorithm on a working copy, and records an immutable snapshot per step.

export const SEGMENT_MODES = Object.freeze(['sum', 'min', 'max'] as const);
export type SegmentMode = (typeof SEGMENT_MODES)[number];

export const SEGMENT_OPERATIONS = Object.freeze(['build', 'query', 'update'] as const);
export type SegmentOperation = (typeof SEGMENT_OPERATIONS)[number];

export const SEGMENT_UPDATE_TYPES = Object.freeze(['point', 'range'] as const);
export type SegmentUpdateType = (typeof SEGMENT_UPDATE_TYPES)[number];

export const MIN_SEGMENT_ELEMENTS = 1;
export const MAX_SEGMENT_ELEMENTS = 16;
export const SEGMENT_VALUE_LIMIT = 999;

export interface SegmentNode {
  id: number;
  l: number;
  r: number;
  sum: number;
  min: number;
  max: number;
  lazy: number;
  built: boolean;
  padding: boolean;
}

export interface SegmentSnapshot {
  n: number;
  m: number;
  capacity: number;
  /** The logical array values (after committed updates, before pending tags). */
  values: number[];
  mode: SegmentMode;
  lazy: boolean;
  /** Index 0 is a dummy cell so nodes[id] matches the 1-based node id. */
  nodes: SegmentNode[];
}

export interface SegmentCodeTrace {
  functionKey: string;
  stepId: string;
}

export interface SegmentRoles {
  path: number[];
  current: number | null;
  visited: number[];
  skipped: number[];
  covered: number[];
  partial: number[];
  changed: number[];
  pushed: number | null;
  tagged: number | null;
  target: number | null;
}

export interface SegmentStep {
  kind: string;
  msg: string;
  msgKey: string;
  msgParams?: Record<string, unknown>;
  codeTrace: SegmentCodeTrace;
  roles: SegmentRoles;
  snapshot: SegmentSnapshot;
  /** Node visits so far in this trace (used by the lazy comparison). */
  visits: number;
}

export interface SegmentTag {
  id: number;
  delta: number;
}

export interface SegmentTraceResult {
  steps: SegmentStep[];
  tree: SegmentSnapshot;
  values: number[];
}

export interface RangeTraceSummary extends SegmentTraceResult {
  visits: number;
  changedCount: number;
  tagsPlaced: number;
}

export interface QueryTraceResult extends SegmentTraceResult {
  result: number;
  visits: number;
}

export interface CompareRangeResult {
  naive: RangeTraceSummary;
  lazy: RangeTraceSummary;
}

export function nextPowerOfTwo(value: number): number {
  let m = 1;
  while (m < value) m *= 2;
  return m;
}

export function intervalOf(id: number, m: number): [number, number] {
  if (id >= m) {
    const leaf = id - m;
    return [leaf, leaf];
  }
  const depth = Math.floor(Math.log2(id));
  const span = m >> depth;
  const position = id - (1 << depth);
  const l = position * span;
  return [l, l + span - 1];
}

function makeNode(id: number, m: number, n: number): SegmentNode {
  const [l, r] = intervalOf(id, m);
  const padding = l === r && l >= n;
  return { id, l, r, sum: 0, min: Infinity, max: -Infinity, lazy: 0, built: false, padding };
}

function pull(snapshot: SegmentSnapshot, id: number): void {
  const node = snapshot.nodes[id];
  const left = snapshot.nodes[id * 2];
  const right = snapshot.nodes[id * 2 + 1];
  node.sum = left.sum + right.sum;
  node.min = Math.min(left.min, right.min);
  node.max = Math.max(left.max, right.max);
}

export function metricOf(mode: SegmentMode, node: Pick<SegmentNode, 'sum' | 'min' | 'max'>): number {
  if (mode === 'min') return node.min;
  if (mode === 'max') return node.max;
  return node.sum;
}

export function formatMetricValue(mode: SegmentMode, value: number): string {
  if (value === Infinity) return '+∞';
  if (value === -Infinity) return '−∞';
  if (mode === 'sum' || mode === 'min' || mode === 'max') return String(value);
  return String(value);
}

export function identityOf(mode: SegmentMode): number {
  if (mode === 'min') return Infinity;
  if (mode === 'max') return -Infinity;
  return 0;
}

export function identityText(mode: SegmentMode): string {
  if (mode === 'min') return '+∞';
  if (mode === 'max') return '−∞';
  return '0';
}

function combineValues(mode: SegmentMode, left: number, right: number): number {
  if (mode === 'min') return Math.min(left, right);
  if (mode === 'max') return Math.max(left, right);
  return left + right;
}

function cloneSnapshot(snapshot: SegmentSnapshot): SegmentSnapshot {
  return {
    ...snapshot,
    values: [...snapshot.values],
    nodes: snapshot.nodes.map((node) => ({ ...node })),
  };
}

/** Add `delta` to a node aggregate and record the lazy tag on internal nodes. */
function applyAdd(snapshot: SegmentSnapshot, id: number, delta: number): void {
  const node = snapshot.nodes[id];
  if (node.padding) return;
  node.sum += delta * (node.r - node.l + 1);
  if (node.min !== Infinity) node.min += delta;
  if (node.max !== -Infinity) node.max += delta;
  if (node.l !== node.r) node.lazy += delta;
}

function pushDown(snapshot: SegmentSnapshot, id: number): boolean {
  const node = snapshot.nodes[id];
  if (!node.lazy || node.l === node.r) return false;
  const tag = node.lazy;
  applyAdd(snapshot, id * 2, tag);
  applyAdd(snapshot, id * 2 + 1, tag);
  node.lazy = 0;
  return true;
}

/** Flush every pending tag down to the leaves (used when lazy is off). */
function materializeAll(snapshot: SegmentSnapshot): void {
  for (let id = 1; id < snapshot.m; id += 1) {
    if (snapshot.nodes[id].lazy !== 0) pushDown(snapshot, id);
  }
}

export function createTree(values: readonly number[], mode: SegmentMode = 'sum', lazy = true): SegmentSnapshot {
  if (!values.length) throw new RangeError('A segment tree needs at least one value.');
  const n = values.length;
  const m = nextPowerOfTwo(n);
  const nodes: SegmentNode[] = [{ id: 0, l: 0, r: 0, sum: 0, min: Infinity, max: -Infinity, lazy: 0, built: true, padding: false }];
  for (let id = 1; id <= 2 * m - 1; id += 1) nodes.push(makeNode(id, m, n));
  const snapshot: SegmentSnapshot = { n, m, capacity: 4 * n, values: [...values], mode, lazy, nodes };
  for (let k = 0; k < m; k += 1) {
    const node = snapshot.nodes[m + k];
    node.built = true;
    if (k < n) {
      node.sum = values[k];
      node.min = values[k];
      node.max = values[k];
      node.padding = false;
    } else {
      node.sum = 0;
      node.min = Infinity;
      node.max = -Infinity;
      node.padding = true;
    }
  }
  for (let start = m >> 1; start >= 1; start >>= 1) {
    for (let id = start; id < 2 * start; id += 1) {
      snapshot.nodes[id].built = true;
      pull(snapshot, id);
    }
  }
  return snapshot;
}

/** Rebuild the tree from the logical array and re-apply pending lazy tags. */
export function createTreeFromTags(
  values: readonly number[],
  tags: readonly SegmentTag[],
  mode: SegmentMode = 'sum',
  lazy = true,
): SegmentSnapshot {
  const snapshot = createTree(values, mode, lazy);
  if (!tags.length) return snapshot;
  const tagById = new Map<number, number>();
  for (const tag of tags) {
    if (!Number.isInteger(tag.id) || tag.id < 1 || tag.id > 2 * snapshot.m - 1) continue;
    if (!Number.isFinite(tag.delta) || tag.delta === 0) continue;
    tagById.set(tag.id, (tagById.get(tag.id) ?? 0) + tag.delta);
  }
  for (let id = 1; id <= 2 * snapshot.m - 1; id += 1) {
    const node = snapshot.nodes[id];
    const own = tagById.get(id);
    if (own && node.built && !node.padding) node.lazy = own;
  }
  // `values` already includes every applied update, so strict descendants of a
  // tagged node still hold the pre-tag aggregates: undo the tag there.
  for (let id = 2; id <= 2 * snapshot.m - 1; id += 1) {
    let subtract = 0;
    let parent = id >> 1;
    while (parent >= 1) {
      subtract += tagById.get(parent) ?? 0;
      parent >>= 1;
    }
    if (!subtract) continue;
    const node = snapshot.nodes[id];
    if (node.padding) continue;
    node.sum -= subtract * (node.r - node.l + 1);
    if (node.min !== Infinity) node.min -= subtract;
    if (node.max !== -Infinity) node.max -= subtract;
  }
  return snapshot;
}

export function tagsOf(snapshot: SegmentSnapshot): SegmentTag[] {
  const tags: SegmentTag[] = [];
  for (let id = 1; id < snapshot.nodes.length; id += 1) {
    const node = snapshot.nodes[id];
    if (node.built && node.lazy !== 0) tags.push({ id, delta: node.lazy });
  }
  return tags;
}

function pathTo(id: number): number[] {
  const path: number[] = [];
  let current = id;
  while (current >= 1) {
    path.push(current);
    current >>= 1;
  }
  return path.reverse();
}

function pushUnique(list: number[], id: number): void {
  if (!list.includes(id)) list.push(id);
}

interface TraceContext {
  snapshot: SegmentSnapshot;
  steps: SegmentStep[];
  visits: number;
  path: number[];
  visited: number[];
  skipped: number[];
  covered: number[];
  partial: number[];
}

function createContext(snapshot: SegmentSnapshot): TraceContext {
  return { snapshot, steps: [], visits: 0, path: [], visited: [], skipped: [], covered: [], partial: [] };
}

interface EmitFields {
  kind: string;
  msg: string;
  msgKey: string;
  msgParams?: Record<string, unknown>;
  codeTrace: SegmentCodeTrace;
  current?: number | null;
  changed?: number[];
  pushed?: number | null;
  tagged?: number | null;
  target?: number | null;
}

function emit(ctx: TraceContext, fields: EmitFields): void {
  ctx.steps.push({
    kind: fields.kind,
    msg: fields.msg,
    msgKey: fields.msgKey,
    msgParams: fields.msgParams,
    codeTrace: fields.codeTrace,
    roles: {
      path: [...ctx.path],
      current: fields.current ?? null,
      visited: [...ctx.visited],
      skipped: [...ctx.skipped],
      covered: [...ctx.covered],
      partial: [...ctx.partial],
      changed: fields.changed ? [...fields.changed] : [],
      pushed: fields.pushed ?? null,
      tagged: fields.tagged ?? null,
      target: fields.target ?? null,
    },
    snapshot: cloneSnapshot(ctx.snapshot),
    visits: ctx.visits,
  });
}

function code(functionKey: string, stepId: string): SegmentCodeTrace {
  return { functionKey, stepId };
}

export function buildTrace(
  values: readonly number[],
  mode: SegmentMode = 'sum',
  lazy = true,
): SegmentTraceResult {
  if (!values.length) throw new RangeError('A segment tree needs at least one value.');
  const n = values.length;
  const m = nextPowerOfTwo(n);
  const capacity = 4 * n;
  const nodes: SegmentNode[] = [{ id: 0, l: 0, r: 0, sum: 0, min: Infinity, max: -Infinity, lazy: 0, built: true, padding: false }];
  for (let id = 1; id <= 2 * m - 1; id += 1) nodes.push(makeNode(id, m, n));
  const snapshot: SegmentSnapshot = { n, m, capacity, values: [...values], mode, lazy, nodes };
  const ctx = createContext(snapshot);

  ctx.path = [1];
  emit(ctx, {
    kind: 'build-sizing',
    msg: `Size choice: 4n. n = ${n}, so the backing array has 4n = ${capacity} slots; the tree uses slots 1 to ${2 * m - 1}.`,
    msgKey: 'segmentTree:steps.buildSizing',
    msgParams: { count: n, capacity, used: 2 * m - 1 },
    codeTrace: code('build', 'size'),
    current: 1,
  });
  emit(ctx, {
    kind: 'build-indexing',
    msg: 'Indexing: the root is node 1, node i has children 2i and 2i+1. A 0-indexed layout would use 2i+1 and 2i+2.',
    msgKey: 'segmentTree:steps.buildIndexing',
    msgParams: { root: 1 },
    codeTrace: code('build', 'indexing'),
    current: 1,
  });
  if (m > n) {
    emit(ctx, {
      kind: 'build-padding',
      msg: `Padding leaves: n = ${n} pads to m = ${m} leaves. Leaves ${n} to ${m - 1} are padding leaves with the identity value (${identityText(mode)}).`,
      msgKey: 'segmentTree:steps.buildPadding',
      msgParams: {
        count: n,
        leaves: m,
        from: n,
        to: m - 1,
        padding: m - n,
        identity: identityText(mode),
        metric: mode,
      },
      codeTrace: code('build', 'padding'),
      current: 1,
    });
  } else {
    emit(ctx, {
      kind: 'build-no-padding',
      msg: `Padding leaves: n = ${n} is already a power of two, so m = n and there are no padding leaves.`,
      msgKey: 'segmentTree:steps.buildNoPadding',
      msgParams: { count: n, leaves: m },
      codeTrace: code('build', 'padding'),
      current: 1,
    });
  }

  for (let k = 0; k < m; k += 1) {
    const id = m + k;
    const node = snapshot.nodes[id];
    node.built = true;
    ctx.path = pathTo(id);
    if (k < n) {
      const value = values[k];
      node.sum = value;
      node.min = value;
      node.max = value;
      node.padding = false;
      emit(ctx, {
        kind: 'build-leaf',
        msg: `Leaf node ${id} covers index ${k} and stores ${value}.`,
        msgKey: 'segmentTree:steps.buildLeaf',
        msgParams: { node: id, index: k, value },
        codeTrace: code('build', 'leaf'),
        current: id,
        changed: [id],
      });
    } else {
      node.sum = 0;
      node.min = Infinity;
      node.max = -Infinity;
      node.padding = true;
      emit(ctx, {
        kind: 'build-padding-leaf',
        msg: `Node ${id} is a padding leaf for index ${k}: it stores the identity ${identityText(mode)} because that index is outside the array.`,
        msgKey: 'segmentTree:steps.buildPaddingLeaf',
        msgParams: { node: id, index: k, identity: identityText(mode), metric: mode },
        codeTrace: code('build', 'padding'),
        current: id,
        changed: [id],
      });
    }
  }

  for (let start = m >> 1; start >= 1; start >>= 1) {
    for (let id = start; id < 2 * start; id += 1) {
      const node = snapshot.nodes[id];
      node.built = true;
      pull(snapshot, id);
      ctx.path = pathTo(id);
      const valueText = formatMetricValue(mode, metricOf(mode, node));
      emit(ctx, {
        kind: 'build-combine',
        msg: `Node ${id} covers [${node.l}, ${node.r}]: combine children ${id * 2} and ${id * 2 + 1} → ${mode} = ${valueText}.`,
        msgKey: 'segmentTree:steps.buildCombine',
        msgParams: {
          node: id,
          lo: node.l,
          hi: node.r,
          left: id * 2,
          right: id * 2 + 1,
          metric: mode,
          value: valueText,
        },
        codeTrace: code('build', 'combine'),
        current: id,
        changed: [id],
      });
    }
  }

  ctx.path = [1];
  emit(ctx, {
    kind: 'build-complete',
    msg: `Build complete. Every internal node holds the ${mode} of its interval.`,
    msgKey: 'segmentTree:steps.buildComplete',
    msgParams: { metric: mode, value: formatMetricValue(mode, metricOf(mode, snapshot.nodes[1])), count: n, leaves: m },
    codeTrace: code('build', 'complete'),
    current: 1,
  });
  return { steps: ctx.steps, tree: cloneSnapshot(snapshot), values: [...values] };
}

export function queryTrace(
  base: SegmentSnapshot,
  ql: number,
  qr: number,
  mode: SegmentMode = base.mode,
  lazy: boolean = base.lazy,
): QueryTraceResult {
  const snapshot = cloneSnapshot(base);
  snapshot.mode = mode;
  snapshot.lazy = lazy;
  if (!lazy) materializeAll(snapshot);
  const ctx = createContext(snapshot);
  ctx.path = [1];
  emit(ctx, {
    kind: 'query-start',
    msg: `Query the ${mode} over [${ql}, ${qr}].`,
    msgKey: 'segmentTree:steps.queryStart',
    msgParams: { metric: mode, lo: ql, hi: qr },
    codeTrace: code('query', 'start'),
    current: 1,
  });

  const visit = (id: number): number => {
    ctx.visits += 1;
    pushUnique(ctx.visited, id);
    ctx.path = pathTo(id);
    const node = snapshot.nodes[id];
    if (qr < node.l || node.r < ql) {
      pushUnique(ctx.skipped, id);
      emit(ctx, {
        kind: 'query-disjoint',
        msg: `Node [${node.l}, ${node.r}] does not overlap [${ql}, ${qr}], so skip it.`,
        msgKey: 'segmentTree:steps.queryDisjoint',
        msgParams: { node: id, l: node.l, r: node.r, lo: ql, hi: qr },
        codeTrace: code('query', 'disjoint'),
        current: id,
      });
      return identityOf(mode);
    }
    if (ql <= node.l && node.r <= qr) {
      pushUnique(ctx.covered, id);
      const value = metricOf(mode, node);
      const valueText = formatMetricValue(mode, value);
      if (node.lazy !== 0) {
        emit(ctx, {
          kind: 'query-full-tagged',
          msg: `Node [${node.l}, ${node.r}] is fully inside [${ql}, ${qr}]. Its lazy tag ${node.lazy} is already in the stored value ${valueText}; take it as is.`,
          msgKey: 'segmentTree:steps.queryFullTagged',
          msgParams: { node: id, l: node.l, r: node.r, lo: ql, hi: qr, value: valueText, tag: node.lazy, metric: mode },
          codeTrace: code('query', 'found'),
          current: id,
          tagged: id,
        });
      } else {
        emit(ctx, {
          kind: 'query-full',
          msg: `Node [${node.l}, ${node.r}] is fully inside [${ql}, ${qr}]: take its stored ${mode} (${valueText}) and stop.`,
          msgKey: 'segmentTree:steps.queryFull',
          msgParams: { node: id, l: node.l, r: node.r, lo: ql, hi: qr, value: valueText, metric: mode },
          codeTrace: code('query', 'found'),
          current: id,
        });
      }
      return value;
    }
    pushUnique(ctx.partial, id);
    emit(ctx, {
      kind: 'query-partial',
      msg: `Node [${node.l}, ${node.r}] is only partly inside [${ql}, ${qr}]: descend into its children.`,
      msgKey: 'segmentTree:steps.queryPartial',
      msgParams: { node: id, l: node.l, r: node.r, lo: ql, hi: qr },
      codeTrace: code('query', 'partial'),
      current: id,
    });
    if (lazy && node.lazy !== 0) {
      const tag = node.lazy;
      pushDown(snapshot, id);
      emit(ctx, {
        kind: 'query-push',
        msg: `Node ${id} has a pending lazy tag ${tag}. Push it to children ${id * 2} and ${id * 2 + 1}, then clear the tag before descending.`,
        msgKey: 'segmentTree:steps.queryPush',
        msgParams: { node: id, tag, left: id * 2, right: id * 2 + 1, l: node.l, r: node.r },
        codeTrace: code('query', 'push'),
        current: id,
        pushed: id,
        changed: [id * 2, id * 2 + 1],
      });
    }
    const left = visit(id * 2);
    const right = visit(id * 2 + 1);
    const combined = combineValues(mode, left, right);
    ctx.path = pathTo(id);
    emit(ctx, {
      kind: 'query-combine',
      msg: `Combine the two child results for [${node.l}, ${node.r}] with ${mode}: ${formatMetricValue(mode, combined)}.`,
      msgKey: 'segmentTree:steps.queryCombine',
      msgParams: {
        node: id,
        l: node.l,
        r: node.r,
        metric: mode,
        value: formatMetricValue(mode, combined),
        left: formatMetricValue(mode, left),
        right: formatMetricValue(mode, right),
      },
      codeTrace: code('query', 'merge'),
      current: id,
    });
    return combined;
  };

  const result = visit(1);
  ctx.path = [1];
  emit(ctx, {
    kind: 'query-result',
    msg: `Result: the ${mode} of [${ql}, ${qr}] is ${formatMetricValue(mode, result)}.`,
    msgKey: 'segmentTree:steps.queryResult',
    msgParams: { metric: mode, lo: ql, hi: qr, value: formatMetricValue(mode, result) },
    codeTrace: code('query', 'complete'),
    current: null,
  });
  return {
    steps: ctx.steps,
    tree: cloneSnapshot(snapshot),
    values: [...snapshot.values],
    result,
    visits: ctx.visits,
  };
}

export function pointUpdateTrace(
  base: SegmentSnapshot,
  index: number,
  value: number,
  mode: SegmentMode = base.mode,
  lazy: boolean = base.lazy,
): SegmentTraceResult {
  const snapshot = cloneSnapshot(base);
  snapshot.mode = mode;
  snapshot.lazy = lazy;
  if (!lazy) materializeAll(snapshot);
  const ctx = createContext(snapshot);
  const leafId = snapshot.m + index;
  const changedAll: number[] = [];

  ctx.path = [1];
  emit(ctx, {
    kind: 'update-start',
    msg: `Point update: set index ${index} to ${value}. Leaf node ${leafId} holds it.`,
    msgKey: 'segmentTree:steps.pointStart',
    msgParams: { index, value, leaf: leafId },
    codeTrace: code('pointUpdate', 'start'),
    current: 1,
    target: leafId,
  });

  const descend = (id: number): void => {
    ctx.visits += 1;
    pushUnique(ctx.visited, id);
    ctx.path = pathTo(id);
    const node = snapshot.nodes[id];
    if (node.l === node.r) {
      const oldValue = node.sum;
      node.sum = value;
      node.min = value;
      node.max = value;
      node.lazy = 0;
      if (oldValue !== value) pushUnique(changedAll, id);
      emit(ctx, {
        kind: 'update-leaf',
        msg: `Leaf [${node.l}, ${node.r}] changes from ${oldValue} to ${value}.`,
        msgKey: 'segmentTree:steps.pointLeaf',
        msgParams: { index: node.l, old: oldValue, new: value, node: id },
        codeTrace: code('pointUpdate', 'leaf-update'),
        current: id,
        changed: oldValue !== value ? [id] : [],
        target: id,
      });
      return;
    }
    if (lazy && node.lazy !== 0) {
      const tag = node.lazy;
      pushDown(snapshot, id);
      emit(ctx, {
        kind: 'update-push',
        msg: `Node [${node.l}, ${node.r}] carries lazy tag ${tag}. Push it to its children before going down.`,
        msgKey: 'segmentTree:steps.pointPush',
        msgParams: { node: id, l: node.l, r: node.r, tag, left: id * 2, right: id * 2 + 1 },
        codeTrace: code('pointUpdate', 'push'),
        current: id,
        pushed: id,
        changed: [id * 2, id * 2 + 1],
      });
    }
    const oldMetric = metricOf(mode, node);
    const mid = (node.l + node.r) >> 1;
    const goLeft = index <= mid;
    emit(ctx, {
      kind: 'update-descend',
      msg: goLeft
        ? `Index ${index} lies in [${node.l}, ${node.r}]: descend into the left child ${id * 2}.`
        : `Index ${index} lies in [${node.l}, ${node.r}]: descend into the right child ${id * 2 + 1}.`,
      msgKey: goLeft ? 'segmentTree:steps.pointLeft' : 'segmentTree:steps.pointRight',
      msgParams: { node: id, index, l: node.l, r: node.r, child: goLeft ? id * 2 : id * 2 + 1 },
      codeTrace: code('pointUpdate', 'descend'),
      current: id,
      target: leafId,
    });
    descend(goLeft ? id * 2 : id * 2 + 1);
    pull(snapshot, id);
    const newMetric = metricOf(mode, node);
    const changedNow = oldMetric !== newMetric;
    if (changedNow) pushUnique(changedAll, id);
    ctx.path = pathTo(id);
    emit(ctx, {
      kind: 'update-recompute',
      msg: changedNow
        ? `Recompute node [${node.l}, ${node.r}] from its children: ${formatMetricValue(mode, oldMetric)} → ${formatMetricValue(mode, newMetric)}.`
        : `Recompute node [${node.l}, ${node.r}]: it stays ${formatMetricValue(mode, newMetric)}.`,
      msgKey: changedNow ? 'segmentTree:steps.pointRecomputeChanged' : 'segmentTree:steps.pointRecomputeSame',
      msgParams: {
        node: id,
        l: node.l,
        r: node.r,
        old: formatMetricValue(mode, oldMetric),
        new: formatMetricValue(mode, newMetric),
        value: formatMetricValue(mode, newMetric),
        metric: mode,
      },
      codeTrace: code('pointUpdate', 'recompute'),
      current: id,
      changed: changedNow ? [id] : [],
      target: leafId,
    });
  };

  descend(1);
  const nextValues = [...snapshot.values];
  nextValues[index] = value;
  snapshot.values = nextValues;
  ctx.path = [1];
  emit(ctx, {
    kind: 'update-complete',
    msg: `Point update complete. Changed nodes: ${changedAll.length ? changedAll.join(', ') : 'none'}.`,
    msgKey: 'segmentTree:steps.pointComplete',
    msgParams: {
      index,
      value,
      count: changedAll.length,
      nodes: changedAll.length ? changedAll.join(', ') : '—',
    },
    codeTrace: code('pointUpdate', 'complete'),
    current: null,
    changed: changedAll,
    target: leafId,
  });
  return { steps: ctx.steps, tree: cloneSnapshot(snapshot), values: nextValues };
}

function rangeSummary(result: SegmentTraceResult, snapshot: SegmentSnapshot): RangeTraceSummary {
  const last = result.steps[result.steps.length - 1];
  const changedCount = last ? last.roles.changed.length : 0;
  return {
    ...result,
    visits: last ? last.visits : 0,
    changedCount,
    tagsPlaced: tagsOf(snapshot).length,
  };
}

export function rangeUpdateTrace(
  base: SegmentSnapshot,
  lo: number,
  hi: number,
  delta: number,
  mode: SegmentMode = base.mode,
  lazy: boolean = base.lazy,
): RangeTraceSummary {
  const snapshot = cloneSnapshot(base);
  snapshot.mode = mode;
  snapshot.lazy = lazy;
  if (!lazy) materializeAll(snapshot);
  const ctx = createContext(snapshot);
  const changedAll: number[] = [];
  const nextValues = [...snapshot.values];
  for (let index = lo; index <= hi; index += 1) nextValues[index] += delta;
  snapshot.values = nextValues;

  ctx.path = [1];
  emit(ctx, {
    kind: 'range-start',
    msg: lazy
      ? `Range update: add ${delta} to every element in [${lo}, ${hi}]. Lazy is on, so fully covered nodes will stop the recursion.`
      : `Range update: add ${delta} to every element in [${lo}, ${hi}]. Lazy is off, so the recursion goes down to every leaf.`,
    msgKey: lazy ? 'segmentTree:steps.rangeStartOn' : 'segmentTree:steps.rangeStartOff',
    msgParams: { lo, hi, delta },
    codeTrace: code(lazy ? 'rangeUpdate' : 'rangeUpdateNaive', 'start'),
    current: 1,
  });

  const update = (id: number): void => {
    ctx.visits += 1;
    pushUnique(ctx.visited, id);
    ctx.path = pathTo(id);
    const node = snapshot.nodes[id];
    if (hi < node.l || node.r < lo) {
      pushUnique(ctx.skipped, id);
      emit(ctx, {
        kind: 'range-disjoint',
        msg: `Node [${node.l}, ${node.r}] does not overlap [${lo}, ${hi}], so skip it.`,
        msgKey: 'segmentTree:steps.rangeDisjoint',
        msgParams: { node: id, l: node.l, r: node.r, lo, hi },
        codeTrace: code(lazy ? 'rangeUpdate' : 'rangeUpdateNaive', 'disjoint'),
        current: id,
      });
      return;
    }
    const isLeaf = node.l === node.r;
    if (lo <= node.l && node.r <= hi) {
      if (lazy) {
        const oldMetric = metricOf(mode, node);
        applyAdd(snapshot, id, delta);
        const newMetric = metricOf(mode, node);
        if (oldMetric !== newMetric) pushUnique(changedAll, id);
        pushUnique(ctx.covered, id);
        if (isLeaf) {
          emit(ctx, {
            kind: 'range-full-leaf',
            msg: `Leaf [${node.l}, ${node.r}] is fully inside [${lo}, ${hi}]: add ${delta}, ${formatMetricValue(mode, oldMetric)} → ${formatMetricValue(mode, newMetric)}.`,
            msgKey: 'segmentTree:steps.rangeFullLeaf',
            msgParams: {
              node: id,
              index: node.l,
              lo,
              hi,
              delta,
              old: formatMetricValue(mode, oldMetric),
              new: formatMetricValue(mode, newMetric),
            },
            codeTrace: code('rangeUpdate', 'leaf-update'),
            current: id,
            changed: [id],
            tagged: null,
          });
        } else {
          emit(ctx, {
            kind: 'range-full',
            msg: `Node [${node.l}, ${node.r}] is fully inside [${lo}, ${hi}]: add ${delta} to its ${mode} and record lazy tag ${node.lazy}, then stop.`,
            msgKey: 'segmentTree:steps.rangeFull',
            msgParams: {
              node: id,
              l: node.l,
              r: node.r,
              lo,
              hi,
              delta,
              value: formatMetricValue(mode, newMetric),
              tag: node.lazy,
              count: node.r - node.l + 1,
              metric: mode,
            },
            codeTrace: code('rangeUpdate', 'found'),
            current: id,
            changed: [id],
            tagged: id,
          });
        }
        return;
      }
      if (isLeaf) {
        const oldValue = node.sum;
        node.sum += delta;
        node.min += delta;
        node.max += delta;
        pushUnique(ctx.covered, id);
        pushUnique(changedAll, id);
        emit(ctx, {
          kind: 'range-leaf',
          msg: `Leaf [${node.l}, ${node.r}] changes from ${oldValue} to ${node.sum}.`,
          msgKey: 'segmentTree:steps.rangeLeaf',
          msgParams: { node: id, index: node.l, delta, old: oldValue, new: node.sum },
          codeTrace: code('rangeUpdateNaive', 'leaf-update'),
          current: id,
          changed: [id],
        });
        return;
      }
      pushUnique(ctx.covered, id);
      emit(ctx, {
        kind: 'range-naive-full',
        msg: `Node [${node.l}, ${node.r}] is fully inside [${lo}, ${hi}], but lazy is off, so descend to every leaf in it.`,
        msgKey: 'segmentTree:steps.rangeNaiveFull',
        msgParams: { node: id, l: node.l, r: node.r, lo, hi },
        codeTrace: code('rangeUpdateNaive', 'naive'),
        current: id,
      });
    } else {
      pushUnique(ctx.partial, id);
      emit(ctx, {
        kind: 'range-partial',
        msg: `Node [${node.l}, ${node.r}] is only partly inside [${lo}, ${hi}]: descend into its children.`,
        msgKey: 'segmentTree:steps.rangePartial',
        msgParams: { node: id, l: node.l, r: node.r, lo, hi },
        codeTrace: code(lazy ? 'rangeUpdate' : 'rangeUpdateNaive', 'partial'),
        current: id,
      });
      if (lazy && node.lazy !== 0) {
        const tag = node.lazy;
        pushDown(snapshot, id);
        emit(ctx, {
          kind: 'range-push',
          msg: `Node ${id} has a pending lazy tag ${tag}. Push it to children ${id * 2} and ${id * 2 + 1}, then clear the tag before descending.`,
          msgKey: 'segmentTree:steps.queryPush',
          msgParams: { node: id, tag, left: id * 2, right: id * 2 + 1, l: node.l, r: node.r },
          codeTrace: code('rangeUpdate', 'push'),
          current: id,
          pushed: id,
          changed: [id * 2, id * 2 + 1],
        });
      }
    }
    const oldMetric = metricOf(mode, node);
    update(id * 2);
    update(id * 2 + 1);
    pull(snapshot, id);
    const newMetric = metricOf(mode, node);
    const changedNow = oldMetric !== newMetric;
    if (changedNow) pushUnique(changedAll, id);
    ctx.path = pathTo(id);
    emit(ctx, {
      kind: 'range-recompute',
      msg: `Recompute node [${node.l}, ${node.r}] from its children: ${formatMetricValue(mode, oldMetric)} → ${formatMetricValue(mode, newMetric)}.`,
      msgKey: 'segmentTree:steps.rangeRecompute',
      msgParams: {
        node: id,
        l: node.l,
        r: node.r,
        old: formatMetricValue(mode, oldMetric),
        new: formatMetricValue(mode, newMetric),
        metric: mode,
      },
      codeTrace: code(lazy ? 'rangeUpdate' : 'rangeUpdateNaive', 'recompute'),
      current: id,
      changed: changedNow ? [id] : [],
    });
  };

  update(1);
  const tagsPlaced = tagsOf(snapshot).length;
  ctx.path = [1];
  emit(ctx, {
    kind: 'range-complete',
    msg: lazy
      ? `Range update complete with lazy on: ${ctx.visits} node visits and ${tagsPlaced} lazy tag(s). Changed nodes: ${changedAll.length}.`
      : `Range update complete with lazy off: ${ctx.visits} node visits. Changed nodes: ${changedAll.length}.`,
    msgKey: lazy ? 'segmentTree:steps.rangeCompleteLazy' : 'segmentTree:steps.rangeCompleteNaive',
    msgParams: { lo, hi, delta, visits: ctx.visits, changed: changedAll.length, tags: tagsPlaced },
    codeTrace: code(lazy ? 'rangeUpdate' : 'rangeUpdateNaive', 'complete'),
    current: null,
    changed: changedAll,
  });

  const tree = cloneSnapshot(snapshot);
  const result = { steps: ctx.steps, tree, values: [...nextValues] };
  return rangeSummary(result, tree);
}

export function compareRangeUpdate(
  base: SegmentSnapshot,
  lo: number,
  hi: number,
  delta: number,
  mode: SegmentMode = base.mode,
): CompareRangeResult {
  return {
    naive: rangeUpdateTrace(base, lo, hi, delta, mode, false),
    lazy: rangeUpdateTrace(base, lo, hi, delta, mode, true),
  };
}
