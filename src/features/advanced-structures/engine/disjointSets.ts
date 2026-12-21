// Disjoint sets (union-find) with the weight rule: the root of the larger tree
// becomes the parent of the root of the smaller tree. Pure commands, no React.
import type { BaseStep, ParseError } from './shared';

export interface DsuSnapshot {
  parent: number[];
  size: number[];
}

export type DsuPhase = 'init' | 'find' | 'compare' | 'link' | 'same' | 'done';

export interface DsuStep extends BaseStep, DsuSnapshot {
  active: number[];
  path: number[];
  phase: DsuPhase;
}

export interface DsuOperation {
  op: 'union' | 'find';
  a: number;
  b?: number;
}

export interface DsuResult {
  ok: true;
  n: number;
  snapshot: DsuSnapshot;
  steps: DsuStep[];
  sets: number;
  height: number;
  operations: DsuOperation[];
}

export const MAX_DSU_ELEMENTS = 10;
export const MAX_DSU_OPS = 14;

const STEP = 'advancedStructures:steps.';

function findRoot(parent: number[], start: number): { root: number; path: number[] } {
  const path: number[] = [start];
  let current = start;
  while (parent[current] !== current) {
    current = parent[current];
    path.push(current);
  }
  return { root: current, path };
}

function treeHeight(parent: number[]): number {
  let best = 0;
  for (let node = 0; node < parent.length; node += 1) {
    let depth = 0;
    let current = node;
    while (parent[current] !== current) {
      current = parent[current];
      depth += 1;
    }
    if (depth > best) best = depth;
  }
  return best;
}

export function parseOperations(raw: string): ({ ok: true; operations: DsuOperation[]; maxId: number; hasUnion: boolean } | ParseError) {
  const parts = raw
    .split(/[;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return { ok: false, errorKey: 'errors.opsEmpty' };
  if (parts.length > MAX_DSU_OPS) return { ok: false, errorKey: 'errors.opsMax' };
  const operations: DsuOperation[] = [];
  let maxId = 0;
  let hasUnion = false;
  for (const part of parts) {
    const match = /^(u|union|f|find)\s*\(?\s*(\d+)\s*(?:[,\s]\s*(\d+)\s*)?\)?$/i.exec(part);
    if (!match) return { ok: false, errorKey: 'errors.opsFormat' };
    const op = match[1].toLowerCase().startsWith('u') ? 'union' : 'find';
    const a = Number(match[2]);
    maxId = Math.max(maxId, a);
    if (op === 'union') {
      if (match[3] === undefined) return { ok: false, errorKey: 'errors.opsFormat' };
      const b = Number(match[3]);
      maxId = Math.max(maxId, b);
      if (a === b) return { ok: false, errorKey: 'errors.opsSameElement' };
      hasUnion = true;
      operations.push({ op, a, b });
    } else {
      if (match[3] !== undefined) return { ok: false, errorKey: 'errors.opsFormat' };
      operations.push({ op, a });
    }
  }
  return { ok: true, operations, maxId, hasUnion };
}

export function defaultOperations(n: number): string {
  const unions = Array.from({ length: n - 1 }, (_, index) => `u ${index} ${index + 1}`);
  return [...unions, `f ${n - 1}`].join('; ');
}

export function runDisjointSets(countRaw: string, opsRaw: string): DsuResult | ParseError {
  const countText = countRaw.trim();
  if (!/^\d+$/.test(countText)) return { ok: false, errorKey: 'errors.dsuCountFormat' };
  const n = Number(countText);
  if (n < 2 || n > MAX_DSU_ELEMENTS) return { ok: false, errorKey: 'errors.dsuCountRange' };

  const parsed = parseOperations(opsRaw);
  if (!parsed.ok) return parsed;
  if (parsed.maxId >= n) return { ok: false, errorKey: 'errors.opsElementRange' };

  let parent = Array.from({ length: n }, (_, index) => index);
  let size = Array.from({ length: n }, () => 1);
  const steps: DsuStep[] = [];

  const push = (
    phase: DsuPhase,
    active: number[],
    path: number[],
    msgKey: string,
    msgParams: Record<string, string | number>,
    functionKey: string,
    stepId: string,
  ) => {
    steps.push({
      parent: [...parent],
      size: [...size],
      active,
      path,
      phase,
      msgKey,
      msgParams,
      codeTrace: { functionKey, stepId },
    });
  };

  push('init', [], [], `${STEP}dsuInit`, { count: n }, 'init', 'init');

  for (const operation of parsed.operations) {
    if (operation.op === 'find') {
      const { root, path } = findRoot(parent, operation.a);
      const walked: number[] = [operation.a];
      for (let index = 1; index < path.length; index += 1) {
        walked.push(path[index]);
        push(
          'find',
          [path[index]],
          [...walked],
          `${STEP}dsuFindStep`,
          { element: path[index - 1], next: path[index] },
          'find',
          'find-loop',
        );
      }
      push('find', [root], [...path], `${STEP}dsuFind`, { element: operation.a, root }, 'find', 'find-root');
      continue;
    }

    const left = findRoot(parent, operation.a);
    for (let index = 1; index < left.path.length; index += 1) {
      push(
        'find',
        [left.path[index]],
        left.path.slice(0, index + 1),
        `${STEP}dsuFindStep`,
        { element: left.path[index - 1], next: left.path[index] },
        'find',
        'find-loop',
      );
    }
    push('find', [left.root], [...left.path], `${STEP}dsuFind`, { element: operation.a, root: left.root }, 'find', 'find-root');

    const b = operation.b as number;
    const right = findRoot(parent, b);
    for (let index = 1; index < right.path.length; index += 1) {
      push(
        'find',
        [right.path[index]],
        right.path.slice(0, index + 1),
        `${STEP}dsuFindStep`,
        { element: right.path[index - 1], next: right.path[index] },
        'find',
        'find-loop',
      );
    }
    push('find', [right.root], [...right.path], `${STEP}dsuFind`, { element: b, root: right.root }, 'find', 'find-root');

    if (left.root === right.root) {
      push('same', [left.root], [], `${STEP}dsuSame`, { root: left.root }, 'union', 'same');
      continue;
    }

    const big = size[left.root] >= size[right.root] ? left.root : right.root;
    const small = big === left.root ? right.root : left.root;
    push(
      'compare',
      [left.root, right.root],
      [],
      `${STEP}dsuCompare`,
      { rootA: left.root, sizeA: size[left.root], rootB: right.root, sizeB: size[right.root] },
      'union',
      'compare',
    );

    parent = [...parent];
    size = [...size];
    parent[small] = big;
    size[big] += size[small];
    push(
      'link',
      [big, small],
      [small, big],
      `${STEP}dsuLink`,
      { big, small, size: size[big] },
      'union',
      'link',
    );
  }

  const sets = parent.filter((value, index) => value === index).length;
  const height = treeHeight(parent);
  push('done', [], [], `${STEP}dsuDone`, { sets, height }, 'find', 'done');

  return {
    ok: true,
    n,
    snapshot: { parent: [...parent], size: [...size] },
    steps,
    sets,
    height,
    operations: parsed.operations,
  };
}
