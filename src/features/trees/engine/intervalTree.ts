// Functional interval-tree commands with AVL, red-black, and unbalanced BST strategies.
import type { RbColor, TreeCodeTrace, TreeStepRoles } from './common';

export const INTERVAL_STRATEGIES = Object.freeze(['avl', 'red-black', 'unbalanced'] as const);
export type IntervalStrategy = (typeof INTERVAL_STRATEGIES)[number];
export type IntervalQueryMode = 'all' | 'first';

export interface Interval {
  start: number;
  end: number;
}

export type IntervalInput = Interval | readonly [number, number];

export interface IntervalTreeNode {
  interval: Interval;
  maxEnd: number;
  left: IntervalTreeNode | null;
  right: IntervalTreeNode | null;
  height?: number;
  color?: RbColor | null;
  parent?: IntervalTreeNode | null;
}

export interface IntervalTree {
  root: IntervalTreeNode | null;
  strategy: IntervalStrategy;
}

interface IntervalTreeTarget {
  root: IntervalTreeNode | null;
}

export interface IntervalStepInput {
  kind: string;
  operation?: string;
  explanation?: string;
  msg?: string;
  msgKey?: string;
  msgParams?: Record<string, unknown>;
  involved?: string[];
  roles?: TreeStepRoles;
  codeTrace?: TreeCodeTrace;
}

export interface IntervalTreeStep extends IntervalStepInput {
  involved: string[];
  roles: TreeStepRoles;
  msg: string | undefined;
  snapshot: { root: IntervalTreeNode | null };
  tree: IntervalTreeNode | null;
}

export interface IntervalInsertResult {
  tree: IntervalTree;
  steps: IntervalTreeStep[];
  inserted: boolean;
}

export interface IntervalRemoveResult {
  tree: IntervalTree;
  steps: IntervalTreeStep[];
  deleted: boolean;
}

export interface IntervalSearchResult {
  found: boolean;
  matches: Interval[];
  steps: IntervalTreeStep[];
}

const BLACK: RbColor = 'black';
const RED: RbColor = 'red';

export function createTree(strategy: IntervalStrategy = 'avl'): IntervalTree {
  assertStrategy(strategy);
  return { root: null, strategy };
}

export function validateInterval(interval: IntervalInput): Interval {
  const start = Array.isArray(interval) ? interval[0] : (interval as Interval | null | undefined)?.start;
  const end = Array.isArray(interval) ? interval[1] : (interval as Interval | null | undefined)?.end;
  if (typeof start !== 'number' || typeof end !== 'number' || !Number.isFinite(start) || !Number.isFinite(end) || start > end) {
    throw new TypeError('Intervals must have finite endpoints with start <= end.');
  }
  return { start, end };
}

export function compareIntervals(first: Interval, second: Interval): number {
  if (first.start !== second.start) return first.start < second.start ? -1 : 1;
  if (first.end !== second.end) return first.end < second.end ? -1 : 1;
  return 0;
}

export function intervalId(interval: Interval): string {
  return JSON.stringify([interval.start, interval.end]);
}

export function intervalLabel(interval: Interval): string {
  return `[${interval.start}, ${interval.end}]`;
}

export function snapshotNode(node: IntervalTreeNode | null): IntervalTreeNode | null {
  if (!node) return null;
  const result: IntervalTreeNode = {
    interval: { ...node.interval },
    maxEnd: node.maxEnd,
    left: snapshotNode(node.left),
    right: snapshotNode(node.right),
  };
  if (Number.isInteger(node.height)) result.height = node.height;
  if (node.color) result.color = node.color;
  return result;
}

export function inOrder(tree: Pick<IntervalTree, 'root'>): Interval[] {
  const intervals: Interval[] = [];
  const visit = (node: IntervalTreeNode | null): void => {
    if (!node) return;
    visit(node.left);
    intervals.push({ ...node.interval });
    visit(node.right);
  };
  visit(tree.root);
  return intervals;
}

export function treeHeight(node: IntervalTreeNode | null): number {
  return node ? 1 + Math.max(treeHeight(node.left), treeHeight(node.right)) : -1;
}

export function validateTree(tree: IntervalTree, strategy: IntervalStrategy = tree.strategy): string[] {
  assertStrategy(strategy);
  const violations: string[] = [];
  if (tree.root && strategy === 'red-black' && tree.root.color !== BLACK) {
    violations.push('The root must be black.');
  }

  const inspect = (node: IntervalTreeNode | null, min: Interval | null, max: Interval | null): number => {
    if (!node) return strategy === 'red-black' ? 1 : 0;
    const key = node.interval;
    if ((min && compareIntervals(key, min) <= 0) || (max && compareIntervals(key, max) >= 0)) {
      violations.push(`Search-tree ordering is invalid at ${intervalLabel(key)}.`);
    }

    const leftHeight = inspect(node.left, min, key);
    const rightHeight = inspect(node.right, key, max);
    const expectedMax = Math.max(
      key.end,
      node.left?.maxEnd ?? -Infinity,
      node.right?.maxEnd ?? -Infinity,
    );
    if (node.maxEnd !== expectedMax) {
      violations.push(`Node ${intervalLabel(key)} stores max ${node.maxEnd} instead of ${expectedMax}.`);
    }

    if (strategy === 'avl') {
      if (Math.abs(leftHeight - rightHeight) > 1) {
        violations.push(`Node ${intervalLabel(key)} is not AVL balanced.`);
      }
      if (node.height !== Math.max(leftHeight, rightHeight)) {
        violations.push(`Node ${intervalLabel(key)} stores an invalid height.`);
      }
    } else if (strategy === 'red-black') {
      if (node.color !== RED && node.color !== BLACK) {
        violations.push(`Node ${intervalLabel(key)} has an invalid color.`);
      }
      if (node.color === RED && (node.left?.color === RED || node.right?.color === RED)) {
        violations.push(`Red node ${intervalLabel(key)} has a red child.`);
      }
      if (leftHeight !== rightHeight) {
        violations.push(`Black height differs below ${intervalLabel(key)}.`);
      }
      return leftHeight + (node.color === BLACK ? 1 : 0);
    }
    return Math.max(leftHeight, rightHeight) + 1;
  };

  inspect(tree.root, null, null);
  return violations;
}

function assertStrategy(strategy: string): asserts strategy is IntervalStrategy {
  if (!(INTERVAL_STRATEGIES as readonly string[]).includes(strategy)) {
    throw new RangeError(`Unknown interval-tree strategy: ${strategy}`);
  }
}

function cloneNode(node: IntervalTreeNode | null, parent: IntervalTreeNode | null = null): IntervalTreeNode | null {
  if (!node) return null;
  const copy: IntervalTreeNode = {
    interval: { ...node.interval },
    maxEnd: node.maxEnd,
    height: node.height,
    color: node.color,
    parent,
    left: null,
    right: null,
  };
  copy.left = cloneNode(node.left, copy);
  copy.right = cloneNode(node.right, copy);
  return copy;
}

function colorOf(node: IntervalTreeNode | null | undefined): RbColor {
  return node?.color ?? BLACK;
}

function heightOf(node: IntervalTreeNode | null | undefined): number {
  return node?.height ?? -1;
}

function refresh(node: IntervalTreeNode | null): void {
  if (!node) return;
  node.height = Math.max(heightOf(node.left), heightOf(node.right)) + 1;
  node.maxEnd = Math.max(
    node.interval.end,
    node.left?.maxEnd ?? -Infinity,
    node.right?.maxEnd ?? -Infinity,
  );
}

function refreshUp(node: IntervalTreeNode | null | undefined): void {
  let current = node ?? null;
  while (current) {
    refresh(current);
    current = current.parent ?? null;
  }
}

function balanceFactor(node: IntervalTreeNode): number {
  return heightOf(node.left) - heightOf(node.right);
}

function makeStep(
  steps: IntervalTreeStep[],
  fields: IntervalStepInput,
  root: IntervalTreeNode | null,
): void {
  const tree = snapshotNode(root);
  const snapshot = { root: tree };
  steps.push({
    involved: [],
    roles: {},
    ...fields,
    msg: fields.msg ?? fields.explanation ?? fields.operation,
    snapshot,
    tree,
  });
}

type EmitFn = (fields: IntervalStepInput) => void;

function createRecorder(target: IntervalTreeTarget, steps: IntervalTreeStep[]): EmitFn {
  return (fields: IntervalStepInput) => makeStep(steps, fields, target.root);
}

function makeNode(
  interval: Interval,
  strategy: IntervalStrategy,
  parent: IntervalTreeNode | null,
): IntervalTreeNode {
  return {
    interval: { ...interval },
    maxEnd: interval.end,
    height: 0,
    color: strategy === 'red-black' ? RED : null,
    parent,
    left: null,
    right: null,
  };
}

function replaceAtParent(
  target: IntervalTreeTarget,
  oldRoot: IntervalTreeNode,
  newRoot: IntervalTreeNode | null,
): void {
  const parent = oldRoot.parent ?? null;
  if (!parent) target.root = newRoot;
  else if (parent.left === oldRoot) parent.left = newRoot;
  else parent.right = newRoot;
  if (newRoot) newRoot.parent = parent;
}

function rotateLeft(target: IntervalTreeTarget, pivot: IntervalTreeNode): IntervalTreeNode {
  const promoted = pivot.right;
  if (!promoted) return pivot;
  pivot.right = promoted.left;
  if (pivot.right) pivot.right.parent = pivot;
  replaceAtParent(target, pivot, promoted);
  promoted.left = pivot;
  pivot.parent = promoted;
  refresh(pivot);
  refresh(promoted);
  return promoted;
}

function rotateRight(target: IntervalTreeTarget, pivot: IntervalTreeNode): IntervalTreeNode {
  const promoted = pivot.left;
  if (!promoted) return pivot;
  pivot.left = promoted.right;
  if (pivot.left) pivot.left.parent = pivot;
  replaceAtParent(target, pivot, promoted);
  promoted.right = pivot;
  pivot.parent = promoted;
  refresh(pivot);
  refresh(promoted);
  return promoted;
}

function intervalRoles(
  current: IntervalTreeNode | null,
  target: Interval | null,
  path: Interval[] = [],
  extra: Partial<TreeStepRoles> = {},
): TreeStepRoles {
  return {
    current: current ? intervalId(current.interval) : null,
    target: target ? intervalId(target) : null,
    path: path.map(intervalId),
    ...extra,
  };
}

function recordRotation(
  emit: EmitFn,
  direction: 'left' | 'right',
  pivot: IntervalTreeNode,
  promoted: IntervalTreeNode,
): void {
  emit({
    kind: `rotate-${direction}`,
    operation: `${direction === 'left' ? 'Left' : 'Right'} rotation`,
    explanation: `Rotate ${direction} around ${intervalLabel(pivot.interval)} to restore the tree invariant.`,
    msgKey: 'trees:steps.intervalRotate',
    msgParams: { direction, interval: intervalLabel(pivot.interval) },
    roles: intervalRoles(promoted, pivot.interval),
    involved: [intervalId(pivot.interval), intervalId(promoted.interval)],
    codeTrace: { functionKey: `rotate${direction === 'left' ? 'Left' : 'Right'}`, stepId: 'rotate' },
  });
}

function rebalanceAvl(
  target: IntervalTreeTarget,
  node: IntervalTreeNode | null,
  emit: EmitFn,
): void {
  let current = node;
  while (current) {
    refresh(current);
    let subtreeRoot = current;
    const factor = balanceFactor(current);
    if (factor > 1 && current.left) {
      if (balanceFactor(current.left) < 0) {
        const pivot = current.left;
        const promoted = rotateLeft(target, pivot);
        recordRotation(emit, 'left', pivot, promoted);
      }
      const pivot = current;
      subtreeRoot = rotateRight(target, pivot);
      recordRotation(emit, 'right', pivot, subtreeRoot);
    } else if (factor < -1 && current.right) {
      if (balanceFactor(current.right) > 0) {
        const pivot = current.right;
        const promoted = rotateRight(target, pivot);
        recordRotation(emit, 'right', pivot, promoted);
      }
      const pivot = current;
      subtreeRoot = rotateLeft(target, pivot);
      recordRotation(emit, 'left', pivot, subtreeRoot);
    }
    current = subtreeRoot.parent ?? null;
  }
}

function findExact(
  target: IntervalTreeTarget,
  interval: Interval,
  emit: EmitFn,
  operation: string,
): IntervalTreeNode | null {
  const path: Interval[] = [];
  let current = target.root;
  while (current) {
    path.push(current.interval);
    const comparison = compareIntervals(interval, current.interval);
    emit({
      kind: comparison === 0 ? 'found' : 'compare',
      operation: comparison === 0 ? `Found ${intervalLabel(interval)}` : `Compare with ${intervalLabel(current.interval)}`,
      explanation: comparison === 0
        ? `Found ${intervalLabel(interval)}.`
        : `Compare ${intervalLabel(interval)} with ${intervalLabel(current.interval)} and follow the ordered child.`,
      msgKey: comparison === 0 ? 'trees:steps.intervalFound' : 'trees:steps.intervalCompare',
      msgParams: { target: intervalLabel(interval), current: intervalLabel(current.interval) },
      roles: intervalRoles(current, interval, path),
      involved: [intervalId(current.interval), intervalId(interval)],
      codeTrace: { functionKey: operation, stepId: comparison === 0 ? 'found' : 'compare' },
    });
    if (comparison === 0) return current;
    current = comparison < 0 ? current.left : current.right;
  }
  return null;
}

export function insert(
  tree: IntervalTree,
  input: IntervalInput,
  strategy: IntervalStrategy = tree.strategy,
): IntervalInsertResult {
  const interval = validateInterval(input);
  assertStrategy(strategy);
  const working = cloneNode(tree.root);
  const target: IntervalTreeTarget = { root: working };
  const steps: IntervalTreeStep[] = [];
  const emit = createRecorder(target, steps);
  const label = intervalLabel(interval);
  emit({
    kind: 'insert-start',
    operation: `Insert ${label}`,
    explanation: `Insert ${label} using the ordered start and end endpoints.`,
    msgKey: 'trees:steps.intervalInsertStart',
    msgParams: { interval: label },
    roles: intervalRoles(null, interval, []),
    codeTrace: { functionKey: 'insert', stepId: 'start' },
  });

  let parent: IntervalTreeNode | null = null;
  let current = target.root;
  const path: Interval[] = [];
  let comparison = 0;
  while (current) {
    parent = current;
    path.push(current.interval);
    comparison = compareIntervals(interval, current.interval);
    if (comparison === 0) {
      emit({
        kind: 'duplicate',
        operation: `Ignore duplicate ${label}`,
        explanation: `${label} is already stored; identical intervals are ignored.`,
        msgKey: 'trees:steps.intervalDuplicate',
        msgParams: { interval: label },
        roles: intervalRoles(current, interval, path),
        codeTrace: { functionKey: 'insert', stepId: 'duplicate' },
      });
      return { tree, steps, inserted: false };
    }
    emit({
      kind: 'compare',
      operation: `Compare with ${intervalLabel(current.interval)}`,
      explanation: `Compare by start endpoint, then end endpoint, and continue ${comparison < 0 ? 'left' : 'right'}.`,
      msgKey: 'trees:steps.intervalCompare',
      msgParams: { target: label, current: intervalLabel(current.interval) },
      roles: intervalRoles(current, interval, path),
      codeTrace: { functionKey: 'insert', stepId: 'compare' },
    });
    current = comparison < 0 ? current.left : current.right;
  }

  const node = makeNode(interval, strategy, parent);
  if (!parent) target.root = node;
  else if (comparison < 0) parent.left = node;
  else parent.right = node;
  emit({
    kind: 'insert',
    operation: `Attach ${label}`,
    explanation: `Attach ${label}; its max endpoint starts at ${interval.end}.`,
    msgKey: 'trees:steps.intervalAttach',
    msgParams: { interval: label, max: interval.end },
    roles: intervalRoles(node, interval, path),
    codeTrace: { functionKey: 'insert', stepId: 'attach' },
  });

  if (strategy === 'avl') rebalanceAvl(target, parent ?? node, emit);
  else {
    refreshUp(parent ?? node);
    if (strategy === 'red-black') fixRedBlackInsert(target, node, emit);
  }

  refreshUp(node);
  emit({
    kind: 'done',
    operation: `Insert ${label} complete`,
    explanation: `Insertion is complete. Every node's max endpoint is current.`,
    msgKey: 'trees:steps.intervalInsertComplete',
    msgParams: { interval: label },
    roles: intervalRoles(node, interval, []),
    codeTrace: { functionKey: 'insert', stepId: 'complete' },
  });
  return { tree: { root: snapshotNode(target.root), strategy }, steps, inserted: true };
}

function fixRedBlackInsert(
  target: IntervalTreeTarget,
  inserted: IntervalTreeNode,
  emit: EmitFn,
): void {
  let current: IntervalTreeNode = inserted;
  while (current.parent?.color === RED) {
    const parent = current.parent;
    const grandparent = parent.parent;
    if (!grandparent) break;
    if (parent === grandparent.left) {
      const uncle = grandparent.right;
      if (uncle && colorOf(uncle) === RED) {
        parent.color = BLACK;
        uncle.color = BLACK;
        grandparent.color = RED;
        emit({
          kind: 'recolor',
          operation: 'Recolor red parent and uncle',
          explanation: 'The parent and uncle are red, so recolor them black and move the check upward.',
          msgKey: 'trees:steps.intervalRecolor',
          roles: intervalRoles(current, current.interval, [], {
            parent: intervalId(parent.interval),
            uncle: intervalId(uncle.interval),
          }),
          codeTrace: { functionKey: 'insert', stepId: 'recolor' },
        });
        current = grandparent;
      } else {
        if (current === parent.right) {
          current = parent;
          const promoted = rotateLeft(target, current);
          recordRotation(emit, 'left', current, promoted);
        }
        const nextParent = current.parent;
        const pivot = nextParent?.parent;
        if (nextParent && pivot) {
          nextParent.color = BLACK;
          pivot.color = RED;
          const promoted = rotateRight(target, pivot);
          recordRotation(emit, 'right', pivot, promoted);
        }
      }
    } else {
      const uncle = grandparent.left;
      if (uncle && colorOf(uncle) === RED) {
        parent.color = BLACK;
        uncle.color = BLACK;
        grandparent.color = RED;
        emit({
          kind: 'recolor',
          operation: 'Recolor red parent and uncle',
          explanation: 'The parent and uncle are red, so recolor them black and move the check upward.',
          msgKey: 'trees:steps.intervalRecolor',
          roles: intervalRoles(current, current.interval, [], {
            parent: intervalId(parent.interval),
            uncle: intervalId(uncle.interval),
          }),
          codeTrace: { functionKey: 'insert', stepId: 'recolor' },
        });
        current = grandparent;
      } else {
        if (current === parent.left) {
          current = parent;
          const promoted = rotateRight(target, current);
          recordRotation(emit, 'right', current, promoted);
        }
        const nextParent = current.parent;
        const pivot = nextParent?.parent;
        if (nextParent && pivot) {
          nextParent.color = BLACK;
          pivot.color = RED;
          const promoted = rotateLeft(target, pivot);
          recordRotation(emit, 'left', pivot, promoted);
        }
      }
    }
  }
  if (target.root && target.root.color !== BLACK) {
    target.root.color = BLACK;
    emit({
      kind: 'recolor',
      operation: 'Color the root black',
      explanation: 'The root is black, completing red-black insertion repair.',
      msgKey: 'trees:steps.intervalRootBlack',
      roles: intervalRoles(target.root, target.root.interval, []),
      codeTrace: { functionKey: 'insert', stepId: 'root-black' },
    });
  }
  refreshUp(inserted);
}

function minimum(node: IntervalTreeNode): IntervalTreeNode {
  let current = node;
  while (current.left) current = current.left;
  return current;
}

function transplant(
  target: IntervalTreeTarget,
  oldNode: IntervalTreeNode,
  newNode: IntervalTreeNode | null,
): void {
  replaceAtParent(target, oldNode, newNode);
}

function removeUnbalanced(
  target: IntervalTreeTarget,
  node: IntervalTreeNode,
): IntervalTreeNode | null {
  let rebalanceFrom: IntervalTreeNode | null;
  if (!node.left) {
    rebalanceFrom = node.parent ?? null;
    transplant(target, node, node.right);
    rebalanceFrom ??= target.root;
  } else if (!node.right) {
    rebalanceFrom = node.parent ?? null;
    transplant(target, node, node.left);
    rebalanceFrom ??= target.root;
  } else {
    const successor = minimum(node.right);
    if (successor.parent !== node) {
      rebalanceFrom = successor.parent ?? null;
      transplant(target, successor, successor.right);
      successor.right = node.right;
      if (successor.right) successor.right.parent = successor;
    } else {
      rebalanceFrom = successor;
    }
    transplant(target, node, successor);
    successor.left = node.left;
    if (successor.left) successor.left.parent = successor;
    refresh(successor);
  }
  refreshUp(rebalanceFrom);
  return rebalanceFrom;
}

function fixRedBlackDelete(
  target: IntervalTreeTarget,
  initialCurrent: IntervalTreeNode | null,
  initialParent: IntervalTreeNode | null,
  emit: EmitFn,
): void {
  let current = initialCurrent;
  let parent = initialParent;
  while (current !== target.root && colorOf(current) === BLACK) {
    if (!parent) break;
    if (current === parent.left) {
      let sibling = parent.right;
      if (sibling && colorOf(sibling) === RED) {
        sibling.color = BLACK;
        parent.color = RED;
        const promoted = rotateLeft(target, parent);
        recordRotation(emit, 'left', parent, promoted);
        sibling = parent.right;
      }
      if (colorOf(sibling?.left) === BLACK && colorOf(sibling?.right) === BLACK) {
        if (sibling) sibling.color = RED;
        current = parent;
        parent = current.parent ?? null;
        emit({
          kind: 'repair',
          operation: 'Move extra blackness upward',
          explanation: 'The sibling and its children are black, so continue the repair at the parent.',
          msgKey: 'trees:steps.intervalBlackSibling',
          roles: intervalRoles(current, current.interval, []),
          codeTrace: { functionKey: 'remove', stepId: 'repair' },
        });
      } else {
        if (sibling && colorOf(sibling.right) === BLACK) {
          if (sibling.left) sibling.left.color = BLACK;
          sibling.color = RED;
          const pivot = sibling;
          const promoted = rotateRight(target, pivot);
          recordRotation(emit, 'right', pivot, promoted);
          sibling = parent.right;
        }
        if (sibling) sibling.color = parent.color;
        parent.color = BLACK;
        if (sibling?.right) sibling.right.color = BLACK;
        const promoted = rotateLeft(target, parent);
        recordRotation(emit, 'left', parent, promoted);
        current = target.root;
        parent = null;
      }
    } else {
      let sibling = parent.left;
      if (sibling && colorOf(sibling) === RED) {
        sibling.color = BLACK;
        parent.color = RED;
        const promoted = rotateRight(target, parent);
        recordRotation(emit, 'right', parent, promoted);
        sibling = parent.left;
      }
      if (colorOf(sibling?.right) === BLACK && colorOf(sibling?.left) === BLACK) {
        if (sibling) sibling.color = RED;
        current = parent;
        parent = current.parent ?? null;
        emit({
          kind: 'repair',
          operation: 'Move extra blackness upward',
          explanation: 'The sibling and its children are black, so continue the repair at the parent.',
          msgKey: 'trees:steps.intervalBlackSibling',
          roles: intervalRoles(current, current.interval, []),
          codeTrace: { functionKey: 'remove', stepId: 'repair' },
        });
      } else {
        if (sibling && colorOf(sibling.left) === BLACK) {
          if (sibling.right) sibling.right.color = BLACK;
          sibling.color = RED;
          const pivot = sibling;
          const promoted = rotateLeft(target, pivot);
          recordRotation(emit, 'left', pivot, promoted);
          sibling = parent.left;
        }
        if (sibling) sibling.color = parent.color;
        parent.color = BLACK;
        if (sibling?.left) sibling.left.color = BLACK;
        const promoted = rotateRight(target, parent);
        recordRotation(emit, 'right', parent, promoted);
        current = target.root;
        parent = null;
      }
    }
    refreshUp(current ?? parent);
  }
  if (current) current.color = BLACK;
}

export function remove(
  tree: IntervalTree,
  input: IntervalInput,
  strategy: IntervalStrategy = tree.strategy,
): IntervalRemoveResult {
  const interval = validateInterval(input);
  assertStrategy(strategy);
  const target: IntervalTreeTarget = { root: cloneNode(tree.root) };
  const steps: IntervalTreeStep[] = [];
  const emit = createRecorder(target, steps);
  const label = intervalLabel(interval);
  emit({
    kind: 'delete-start',
    operation: `Delete ${label}`,
    explanation: `Find the exact interval ${label} before removing it.`,
    msgKey: 'trees:steps.intervalDeleteStart',
    msgParams: { interval: label },
    roles: intervalRoles(null, interval, []),
    codeTrace: { functionKey: 'remove', stepId: 'start' },
  });

  const node = findExact(target, interval, emit, 'remove');
  if (!node) {
    emit({
      kind: 'not-found',
      operation: `${label} not found`,
      explanation: `${label} is not stored; nothing was removed.`,
      msgKey: 'trees:steps.intervalNotFound',
      msgParams: { interval: label },
      roles: intervalRoles(null, interval, []),
      codeTrace: { functionKey: 'remove', stepId: 'not-found' },
    });
    return { tree, steps, deleted: false };
  }

  let rebalanceFrom: IntervalTreeNode | null;
  if (strategy !== 'red-black') {
    rebalanceFrom = removeUnbalanced(target, node);
    if (strategy === 'avl') rebalanceAvl(target, rebalanceFrom ?? target.root, emit);
  } else {
    let moved: IntervalTreeNode = node;
    let removedColor: RbColor = colorOf(moved);
    let fixNode: IntervalTreeNode | null;
    let fixParent: IntervalTreeNode | null;
    if (!node.left) {
      fixNode = node.right;
      fixParent = node.parent ?? null;
      transplant(target, node, node.right);
      fixParent ??= target.root;
    } else if (!node.right) {
      fixNode = node.left;
      fixParent = node.parent ?? null;
      transplant(target, node, node.left);
      fixParent ??= target.root;
    } else {
      moved = minimum(node.right);
      removedColor = colorOf(moved);
      fixNode = moved.right;
      if (moved.parent === node) {
        fixParent = moved;
        if (fixNode) fixNode.parent = moved;
      } else {
        fixParent = moved.parent ?? null;
        transplant(target, moved, moved.right);
        moved.right = node.right;
        if (moved.right) moved.right.parent = moved;
      }
      transplant(target, node, moved);
      moved.left = node.left;
      if (moved.left) moved.left.parent = moved;
      moved.color = node.color;
      refresh(moved);
    }
    refreshUp(fixParent);
    emit({
      kind: 'delete',
      operation: `Remove ${label}`,
      explanation: `Remove ${label}; ${removedColor === BLACK ? 'repair the black height if needed.' : 'the removed node was red.'}`,
      msgKey: 'trees:steps.intervalDeleteNode',
      msgParams: { interval: label },
      roles: intervalRoles(moved, interval, []),
      codeTrace: { functionKey: 'remove', stepId: 'delete' },
    });
    if (removedColor === BLACK) fixRedBlackDelete(target, fixNode, fixParent, emit);
    if (target.root) target.root.color = BLACK;
    refreshUp(target.root);
  }

  emit({
    kind: 'done',
    operation: `Delete ${label} complete`,
    explanation: `Deletion is complete and the selected tree invariants are restored.`,
    msgKey: 'trees:steps.intervalDeleteComplete',
    msgParams: { interval: label },
    roles: intervalRoles(null, interval, []),
    codeTrace: { functionKey: 'remove', stepId: 'complete' },
  });
  return { tree: { root: snapshotNode(target.root), strategy }, steps, deleted: true };
}

function overlaps(first: Interval, second: Interval): boolean {
  return first.start <= second.end && second.start <= first.end;
}

export function searchOverlaps(
  tree: IntervalTree,
  input: IntervalInput,
  mode: IntervalQueryMode = 'all',
): IntervalSearchResult {
  const query = validateInterval(input);
  if (!['first', 'all'].includes(mode)) throw new RangeError(`Unknown overlap result mode: ${mode}`);
  const steps: IntervalTreeStep[] = [];
  const matches: Interval[] = [];
  const path: Interval[] = [];
  const emit = (fields: IntervalStepInput) => makeStep(steps, fields, tree.root);
  const recordVisit = (node: IntervalTreeNode, kind: 'visit' | 'match', messageKey: string): void => {
    path.push(node.interval);
    emit({
      kind,
      operation: `${kind === 'match' ? 'Overlap' : 'Visit'} ${intervalLabel(node.interval)}`,
      explanation: kind === 'match'
        ? `${intervalLabel(node.interval)} overlaps ${intervalLabel(query)}.`
        : `Check whether ${intervalLabel(node.interval)} overlaps ${intervalLabel(query)}.`,
      msgKey: messageKey,
      msgParams: { interval: intervalLabel(node.interval), query: intervalLabel(query) },
      roles: intervalRoles(node, query, path, { matched: matches.map(intervalId) }),
      involved: [intervalId(node.interval), intervalId(query)],
      codeTrace: { functionKey: 'searchOverlaps', stepId: kind === 'match' ? 'match' : 'visit' },
    });
  };

  emit({
    kind: 'query-start',
    operation: `Search for overlaps with ${intervalLabel(query)}`,
    explanation: `Search for intervals that overlap ${intervalLabel(query)} using closed-interval endpoints.`,
    msgKey: 'trees:steps.intervalQueryStart',
    msgParams: { query: intervalLabel(query) },
    roles: intervalRoles(null, query, []),
    codeTrace: { functionKey: 'searchOverlaps', stepId: 'start' },
  });

  if (mode === 'first') {
    let current = tree.root;
    while (current) {
      recordVisit(current, 'visit', 'trees:steps.intervalVisit');
      if (overlaps(current.interval, query)) {
        matches.push({ ...current.interval });
        recordVisit(current, 'match', 'trees:steps.intervalMatch');
        break;
      }
      current = current.left && current.left.maxEnd >= query.start
        ? current.left
        : current.right;
    }
  } else {
    const visit = (node: IntervalTreeNode | null): void => {
      if (!node || node.maxEnd < query.start) return;
      if (node.left && node.left.maxEnd >= query.start) visit(node.left);
      if (node.interval.start <= query.end) {
        recordVisit(node, 'visit', 'trees:steps.intervalVisit');
        if (overlaps(node.interval, query)) {
          matches.push({ ...node.interval });
          recordVisit(node, 'match', 'trees:steps.intervalMatch');
        }
        visit(node.right);
      }
    };
    visit(tree.root);
  }

  emit({
    kind: matches.length ? 'query-found' : 'query-empty',
    operation: matches.length
      ? `Found ${matches.length} overlapping interval${matches.length === 1 ? '' : 's'}`
      : 'No overlapping intervals',
    explanation: matches.length
      ? `Found ${matches.length} overlapping interval${matches.length === 1 ? '' : 's'} in start/end order.`
      : `No stored interval overlaps ${intervalLabel(query)}.`,
    msgKey: matches.length ? 'trees:steps.intervalQueryComplete' : 'trees:steps.intervalQueryEmpty',
    msgParams: { count: matches.length, query: intervalLabel(query) },
    roles: intervalRoles(null, query, path, { matched: matches.map(intervalId) }),
    codeTrace: { functionKey: 'searchOverlaps', stepId: 'complete' },
  });
  return { found: matches.length > 0, matches, steps };
}

export function fromArray(
  intervals: readonly IntervalInput[],
  strategy: IntervalStrategy = 'avl',
): IntervalTree {
  let tree = createTree(strategy);
  for (const interval of intervals) {
    tree = insert(tree, interval, strategy).tree;
  }
  return tree;
}

export function countNodes(node: IntervalTreeNode | null): number {
  return node ? 1 + countNodes(node.left) + countNodes(node.right) : 0;
}
