export interface BinaryTreeNode {
  value: number;
  left: BinaryTreeNode | null;
  right: BinaryTreeNode | null;
  height?: number;
  color?: string;
  parent?: BinaryTreeNode | null;
  [key: string]: unknown;
}

// Shared helpers for the functional tree engines.
// A tree value is a plain, immutable object: `{ root }` for the binary trees,
// `{ root, nextId, order }` for the B-Tree and `{ root, nextId, words }` for
// the trie. Commands never mutate the tree they receive: they clone it into a
// working shape, run the algorithm, and record an immutable snapshot per step.

export const RED = 'red';
export const BLACK = 'black';

export function createTree() {
  return { root: null };
}

export function snapshotNode(node) {
  if (!node) return null;
  const copy = {
    value: node.value,
    left: snapshotNode(node.left),
    right: snapshotNode(node.right),
  };
  if (typeof node.height === 'number') copy.height = node.height;
  if (node.color) copy.color = node.color;
  return copy;
}

export function snapshotTree(tree) {
  return { root: snapshotNode(tree.root) };
}

/**
 * Deep clone into mutable working nodes. Red-Black rotations rely on parent
 * links, so the clone can build them once and drop them in every snapshot.
 */
export function cloneNode(node, withParent = false) {
  if (!node) return null;
  const copy: BinaryTreeNode = { value: node.value, left: null, right: null };
  if (typeof node.height === 'number') copy.height = node.height;
  if (node.color) copy.color = node.color;
  if (withParent) copy.parent = null;
  copy.left = cloneNode(node.left, withParent);
  copy.right = cloneNode(node.right, withParent);
  if (withParent) {
    if (copy.left) copy.left.parent = copy;
    if (copy.right) copy.right.parent = copy;
  }
  return copy;
}

export function cloneTree(tree, withParent = false) {
  return { root: cloneNode(tree.root, withParent) };
}

export function countNodes(node) {
  return node ? 1 + countNodes(node.left) + countNodes(node.right) : 0;
}

export function treeHeight(node) {
  return node ? 1 + Math.max(treeHeight(node.left), treeHeight(node.right)) : -1;
}

export function inOrder(node) {
  const out = [];
  const walk = (current) => {
    if (!current) return;
    walk(current.left);
    out.push(current.value);
    walk(current.right);
  };
  walk(node);
  return out;
}

export function preOrder(node) {
  const out = [];
  const walk = (current) => {
    if (!current) return;
    out.push(current.value);
    walk(current.left);
    walk(current.right);
  };
  walk(node);
  return out;
}

export function postOrder(node) {
  const out = [];
  const walk = (current) => {
    if (!current) return;
    walk(current.left);
    walk(current.right);
    out.push(current.value);
  };
  walk(node);
  return out;
}

export function breadthFirst(node) {
  const out = [];
  const queue = node ? [node] : [];
  while (queue.length) {
    const current = queue.shift();
    out.push(current.value);
    if (current.left) queue.push(current.left);
    if (current.right) queue.push(current.right);
  }
  return out;
}

export function findNode(node, value) {
  let current = node;
  while (current) {
    if (value === current.value) return current;
    current = value < current.value ? current.left : current.right;
  }
  return null;
}

/**
 * In-order neighbour of a value that must already exist in the tree.
 * Mirrors the legacy contract: absent values have no neighbour, and the
 * minimum/maximum have no predecessor/successor respectively.
 */
export function orderedNeighbourWithSteps(tree, value, direction) {
  if (!Number.isFinite(value)) throw new TypeError('Tree values must be finite numbers.');
  const isPredecessor = direction === 'predecessor';
  const steps = [];
  const path = [];
  const emit = (fields) => insertStep(steps, fields, tree.root);

  emit({
    kind: 'neighbour-start',
    operation: `Find ${direction} of ${value}`,
    explanation: `Find the in-order ${direction} of ${value}.`,
    msgKey: isPredecessor ? 'trees:steps.predecessorStart' : 'trees:steps.successorStart',
    msgParams: { value },
    roles: { target: value, path: [] },
  });

  let current = tree.root;
  while (current) {
    path.push(current.value);
    const isLeft = value < current.value;
    emit({
      kind: 'compare',
      operation: `Compare with ${current.value}`,
      explanation: `${value} is ${value === current.value ? 'equal to' : isLeft ? 'less' : 'greater'} than ${current.value}.`,
      msgKey: value === current.value
        ? 'trees:steps.compareEqual'
        : isLeft
          ? 'trees:steps.searchCompareLeft'
          : 'trees:steps.searchCompareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value, target: value, path: [...path] },
    });
    if (value === current.value) break;
    current = isLeft ? current.left : current.right;
  }

  const order = inOrder(tree.root);
  const index = order.indexOf(value);
  const result = index < 0
    ? null
    : isPredecessor
      ? (index > 0 ? order[index - 1] : null)
      : (index < order.length - 1 ? order[index + 1] : null);

  if (result === null) {
    const absent = index < 0;
    emit({
      kind: 'not-found',
      operation: absent ? `${value} not found` : `No ${direction} for ${value}`,
      explanation: absent
        ? `${value} is not in the tree.`
        : `${value} has no in-order ${direction} in this tree.`,
      msgKey: absent
        ? 'trees:steps.searchNotFound'
        : isPredecessor
          ? 'trees:steps.predecessorNone'
          : 'trees:steps.successorNone',
      msgParams: { value },
      involved: [value],
      roles: { target: value, path: [...path], current: absent ? undefined : value },
      property: 'all',
    });
    return { found: false, value: null, reason: absent ? 'absent' : 'none', steps };
  }

  emit({
    kind: 'found',
    operation: `${direction} of ${value} is ${result}`,
    explanation: `The in-order ${direction} of ${value} is ${result}.`,
    msgKey: isPredecessor ? 'trees:steps.predecessorFound' : 'trees:steps.successorFound',
    msgParams: { value, result },
    involved: [value, result],
    roles: { current: result, target: value, path: [...path] },
  });
  return { found: true, value: result, reason: null, steps };
}

export function predecessorWithSteps(tree, value) {
  return orderedNeighbourWithSteps(tree, value, 'predecessor');
}

export function successorWithSteps(tree, value) {
  return orderedNeighbourWithSteps(tree, value, 'successor');
}

/** Height convention shared by every tree: empty = -1, leaf = 0. */
export function nodeHeight(node) {
  return node ? (typeof node.height === 'number' ? node.height : treeHeight(node)) : -1;
}

export function validateBinarySearchTree(node, min = -Infinity, max = Infinity, violations = []) {
  if (!node) return violations;
  if (!(node.value > min && node.value < max)) {
    violations.push(`Search-tree ordering is invalid at ${node.value}.`);
  }
  validateBinarySearchTree(node.left, min, node.value, violations);
  validateBinarySearchTree(node.right, node.value, max, violations);
  return violations;
}

export function validateAvlTree(node, violations = []) {
  if (!node) return violations;
  validateAvlTree(node.left, violations);
  validateAvlTree(node.right, violations);
  const left = treeHeight(node.left);
  const right = treeHeight(node.right);
  if (Math.abs(left - right) > 1) {
    violations.push(`Node ${node.value} is unbalanced (balance factor ${left - right}).`);
  }
  if (typeof node.height === 'number' && node.height !== Math.max(left, right) + 1) {
    violations.push(`Node ${node.value} stores height ${node.height} instead of ${Math.max(left, right) + 1}.`);
  }
  return violations;
}

/** Structural Red-Black validation over an immutable snapshot (no parents). */
export function validateRedBlackTree(node) {
  const violations = [];
  if (node && node.color !== BLACK) violations.push('The root must be black.');

  const inspect = (current, min, max) => {
    if (!current) return 1;
    if (current.color !== RED && current.color !== BLACK) {
      violations.push(`Node ${current.value} has an invalid color.`);
    }
    if (!(current.value > min && current.value < max)) {
      violations.push(`Search-tree ordering is invalid at ${current.value}.`);
    }
    const leftChild = current.left;
    const rightChild = current.right;
    if (current.color === RED) {
      if (leftChild && leftChild.color === RED) violations.push(`Red node ${current.value} has a red child.`);
      if (rightChild && rightChild.color === RED) violations.push(`Red node ${current.value} has a red child.`);
    }
    const leftHeight = inspect(leftChild, min, current.value);
    const rightHeight = inspect(rightChild, current.value, max);
    if (leftHeight !== rightHeight) violations.push(`Black height differs below ${current.value}.`);
    return leftHeight + (current.color === BLACK ? 1 : 0);
  };

  inspect(node, -Infinity, Infinity);
  return { valid: violations.length === 0, violations };
}

/** Step-emitting search shared by every binary tree type. */
export function binarySearchWithSteps(tree, value) {
  if (!Number.isFinite(value)) throw new TypeError('Tree values must be finite numbers.');
  const steps = [];
  const emit = (fields) => insertStep(steps, fields, tree.root);
  let current = tree.root;

  emit({
    kind: 'search-start',
    operation: `Search ${value}`,
    explanation: `Search for ${value} using the binary-search-tree ordering.`,
    msgKey: 'trees:steps.searchStart',
    msgParams: { value },
    involved: [value],
    roles: { target: value },
  });

  while (current) {
    const isLeft = value < current.value;
    emit({
      kind: 'compare',
      operation: `Compare with ${current.value}`,
      explanation: `${value} is ${value === current.value ? 'equal to' : isLeft ? 'less' : 'greater'} than ${current.value}.`,
      msgKey: value === current.value
        ? 'trees:steps.compareEqual'
        : isLeft
          ? 'trees:steps.searchCompareLeft'
          : 'trees:steps.searchCompareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value, target: value },
    });
    if (value === current.value) {
      emit({
        kind: 'found',
        operation: `Found ${value}`,
        explanation: `Found ${value} in the tree.`,
        msgKey: 'trees:steps.searchFound',
        msgParams: { value },
        involved: [value],
        roles: { current: value },
      });
      return { found: true, steps };
    }
    current = isLeft ? current.left : current.right;
  }

  emit({
    kind: 'not-found',
    operation: `${value} not found`,
    explanation: `${value} is not in the tree.`,
    msgKey: 'trees:steps.searchNotFound',
    msgParams: { value },
    involved: [value],
    property: 'all',
  });
  return { found: false, steps };
}

export function insertStep(steps, fields, root) {
  const fallback = root === undefined ? null : snapshotNode(root);
  const snapshot = fields.snapshot ?? fallback;
  steps.push({
    involved: [],
    roles: {},
    property: null,
    ...fields,
    msg: fields.msg ?? fields.explanation ?? fields.operation,
    snapshot,
    tree: snapshot,
  });
}
