// Functional B-Tree engine. Tree value: { root, nextId, order }.
import { insertStep } from './common';
import type { TreeStep, TreeStepInput } from './common';

export interface BTreeNode {
  id: number;
  keys: number[];
  children: BTreeNode[];
}

export interface BTree {
  root: BTreeNode | null;
  nextId: number;
  order: number;
}

export interface BTreeLimits {
  order: number;
  maxKeys: number;
  minKeys: number;
}

export type BTreeStep = TreeStep<BTreeNode | null>;

export interface BTreeInsertResult {
  tree: BTree;
  steps: BTreeStep[];
  inserted: boolean;
}

export interface BTreeSearchResult {
  found: boolean;
  steps: BTreeStep[];
}

export interface BTreeRemoveResult {
  tree: BTree;
  steps: BTreeStep[];
  deleted: boolean;
}

export interface BTreeInspectResult {
  root: BTreeNode | null;
  height: number;
  keys: number;
  order: number;
}

export const BTREE_ORDER = 3;
export const BTREE_MAX_KEYS = BTREE_ORDER - 1;
export const BTREE_MIN_KEYS = Math.floor((BTREE_ORDER - 1) / 2);
export const BTREE_MIN_ORDER = 3;
export const BTREE_MAX_ORDER = 10;

export function getBTreeLimits(order: number): BTreeLimits {
  if (!Number.isInteger(order) || order < BTREE_MIN_ORDER || order > BTREE_MAX_ORDER) {
    throw new RangeError(`B-Tree order must be an integer from ${BTREE_MIN_ORDER} to ${BTREE_MAX_ORDER}.`);
  }
  return { order, maxKeys: order - 1, minKeys: Math.floor((order - 1) / 2) };
}

export function createTree(order = BTREE_ORDER): BTree {
  getBTreeLimits(order);
  return { root: null, nextId: 1, order };
}

function validateKey(value: number): void {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError('B-Tree keys must be safe integers.');
  }
}

function cloneNodeNonNull(node: BTreeNode): BTreeNode {
  return { id: node.id, keys: [...node.keys], children: node.children.map(cloneNodeNonNull) };
}

function cloneNode(node: BTreeNode | null): BTreeNode | null {
  return node ? cloneNodeNonNull(node) : null;
}

function newWorkingNode(tree: BTree, keys: number[] = [], children: BTreeNode[] = []): BTreeNode {
  return { id: tree.nextId++, keys, children };
}

export function treeHeight(tree: Pick<BTree, 'root'>): number {
  let height = 0;
  let node = tree.root;
  while (node) {
    height += 1;
    node = node.children[0] ?? null;
  }
  return height;
}

export function countKeys(node: BTreeNode | null): number {
  return node ? node.keys.length + node.children.reduce((sum, child) => sum + countKeys(child), 0) : 0;
}

export function inOrder(tree: Pick<BTree, 'root'>): number[] {
  const out: number[] = [];
  const walk = (node: BTreeNode | null): void => {
    if (!node) return;
    node.keys.forEach((key, index) => {
      if (node.children.length) walk(node.children[index]);
      out.push(key);
    });
    if (node.children.length) walk(node.children[node.keys.length]);
  };
  walk(tree.root);
  return out;
}

export function fromArray(values: number[], order = BTREE_ORDER): BTree {
  return values.reduce<BTree>((tree, value) => {
    const result = insert(tree, value);
    return result.inserted ? result.tree : tree;
  }, createTree(order));
}

interface BTreeSplitResult {
  promotedKey: number;
  right: BTreeNode;
}

interface BTreeInsertRecursiveResult {
  duplicate?: boolean;
  split?: BTreeSplitResult;
}

export function insert(tree: BTree, value: number): BTreeInsertResult {
  validateKey(value);
  const limits = getBTreeLimits(tree.order);
  const work: BTree = { root: cloneNode(tree.root), nextId: tree.nextId, order: tree.order };
  const steps: BTreeStep[] = [];
  const emit = (fields: TreeStepInput<BTreeNode | null>) =>
    insertStep<BTreeNode | null>(steps, { ...fields, snapshot: cloneNode(work.root) });
  const snapshotTree = (): BTree => ({ root: cloneNode(work.root), nextId: work.nextId, order: work.order });

  const split = (node: BTreeNode): BTreeSplitResult => {
    const middleIndex = Math.floor(node.keys.length / 2);
    const promotedKey = node.keys[middleIndex];
    const right = newWorkingNode(
      work,
      node.keys.slice(middleIndex + 1),
      node.children.length ? node.children.slice(middleIndex + 1) : [],
    );
    node.keys = node.keys.slice(0, middleIndex);
    if (node.children.length) node.children = node.children.slice(0, middleIndex + 1);

    emit({
      kind: 'split',
      operation: 'split',
      explanation: `Node [${[...node.keys, promotedKey, ...right.keys].join(', ')}] overflowed. Split it around ${promotedKey}; the middle key moves up.`,
      msgKey: 'catalog:btree.steps.split',
      msgParams: { keys: [...node.keys, promotedKey, ...right.keys].join(', '), key: promotedKey },
      focusIds: [node.id, right.id],
      promotedKey,
      codeTrace: { functionKey: 'insert', stepId: 'split' },
    });
    return { promotedKey, right };
  };

  const insertRecursive = (node: BTreeNode, key: number): BTreeInsertRecursiveResult => {
    let index = 0;
    while (index < node.keys.length && key > node.keys[index]) index += 1;

    emit({
      kind: 'visit',
      operation: 'visit',
      explanation: `Compare ${key} with the keys [${node.keys.join(', ')}] and follow child ${index + 1}.`,
      msgKey: 'catalog:btree.steps.visitInsert',
      msgParams: { value: key, keys: node.keys.join(', '), child: index + 1 },
      focusIds: [node.id],
      childId: node.children[index]?.id,
      codeTrace: { functionKey: 'insert', stepId: 'visit' },
    });

    if (node.keys[index] === key) {
      emit({
        kind: 'duplicate',
        operation: 'duplicate',
        explanation: `${key} is already in the B-Tree. Duplicate keys are ignored.`,
        msgKey: 'catalog:btree.steps.duplicate',
        msgParams: { value: key },
        focusIds: [node.id],
        codeTrace: { functionKey: 'insert', stepId: 'duplicate' },
      });
      return { duplicate: true };
    }

    if (node.children.length === 0) {
      node.keys.splice(index, 0, key);
      emit({
        kind: 'insert',
        operation: 'insert-leaf',
        explanation: `Insert ${key} into this leaf in sorted order.`,
        msgKey: 'catalog:btree.steps.insertLeaf',
        msgParams: { value: key },
        focusIds: [node.id],
        key,
        codeTrace: { functionKey: 'insert', stepId: 'insert-leaf' },
      });
    } else {
      const result = insertRecursive(node.children[index], key);
      if (result.duplicate) return result;
      if (result.split) {
        node.keys.splice(index, 0, result.split.promotedKey);
        node.children.splice(index + 1, 0, result.split.right);
        emit({
          kind: 'promote',
          operation: 'promote',
          explanation: `Promote ${result.split.promotedKey} into its parent between the split children.`,
          msgKey: 'catalog:btree.steps.promote',
          msgParams: { key: result.split.promotedKey },
          focusIds: [node.id, result.split.right.id],
          promotedKey: result.split.promotedKey,
          key: result.split.promotedKey,
          codeTrace: { functionKey: 'insert', stepId: 'promote' },
        });
      }
    }

    if (node.keys.length === limits.order) {
      return { split: split(node) };
    }
    return {};
  };

  if (!work.root) {
    work.root = newWorkingNode(work, [value]);
    emit({
      kind: 'insert',
      operation: 'create-root',
      explanation: `The tree is empty. Create a leaf root containing ${value}.`,
      msgKey: 'catalog:btree.steps.rootCreated',
      msgParams: { value },
      focusIds: [work.root.id],
      codeTrace: { functionKey: 'insert', stepId: 'create-root' },
    });
    return { tree: snapshotTree(), steps, inserted: true };
  }

  const result = insertRecursive(work.root, value);
  if (result.duplicate) return { tree, steps, inserted: false };

  if (result.split) {
    const oldRoot = work.root;
    work.root = newWorkingNode(work, [result.split.promotedKey], [oldRoot, result.split.right]);
    emit({
      kind: 'root-split',
      operation: 'split-root',
      explanation: `The root split. Create a new root with ${result.split.promotedKey}; the tree gains a level.`,
      msgKey: 'catalog:btree.steps.rootSplit',
      msgParams: { key: result.split.promotedKey },
      focusIds: [work.root.id, oldRoot.id, result.split.right.id],
      promotedKey: result.split.promotedKey,
      key: result.split.promotedKey,
      codeTrace: { functionKey: 'insert', stepId: 'split-root' },
    });
  }

  emit({
    kind: 'done',
    operation: 'insert-complete',
    explanation: `Inserted ${value}. Every node is back within the B-Tree key limits.`,
    msgKey: 'catalog:btree.steps.insertComplete',
    msgParams: { value },
    codeTrace: { functionKey: 'insert', stepId: 'insert-complete' },
  });
  return { tree: snapshotTree(), steps, inserted: true };
}

export function search(tree: BTree, value: number): BTreeSearchResult {
  validateKey(value);
  const steps: BTreeStep[] = [];
  let node = tree.root;
  const emit = (fields: TreeStepInput<BTreeNode | null>) =>
    insertStep<BTreeNode | null>(steps, { ...fields, snapshot: cloneNode(tree.root) });

  if (!node) {
    emit({
      kind: 'not-found',
      operation: 'empty',
      explanation: 'The tree is empty, so the key cannot be present.',
      msgKey: 'catalog:btree.steps.notFoundEmpty',
      msgParams: { value },
      codeTrace: { functionKey: 'search', stepId: 'empty' },
    });
    return { found: false, steps };
  }

  while (node) {
    let index = 0;
    while (index < node.keys.length && value > node.keys[index]) index += 1;
    emit({
      kind: 'visit',
      operation: 'visit',
      explanation: `Inspect [${node.keys.join(', ')}] for ${value}.`,
      msgKey: 'catalog:btree.steps.visitSearch',
      msgParams: { value, keys: node.keys.join(', ') },
      focusIds: [node.id],
      codeTrace: { functionKey: 'search', stepId: 'visit' },
    });
    if (node.keys[index] === value) {
      emit({
        kind: 'found',
        operation: 'found',
        explanation: `Found ${value} in this node.`,
        msgKey: 'catalog:btree.steps.found',
        msgParams: { value },
        focusIds: [node.id],
        key: value,
        codeTrace: { functionKey: 'search', stepId: 'found' },
      });
      return { found: true, steps };
    }
    if (node.children.length === 0) break;
    emit({
      kind: 'visit',
      operation: 'child-select',
      explanation: `The key is not in this node. Follow child ${index + 1} to continue the search.`,
      msgKey: 'catalog:btree.steps.childSelected',
      msgParams: { child: index + 1 },
      focusIds: [node.id, node.children[index].id],
      childId: node.children[index].id,
      codeTrace: { functionKey: 'search', stepId: 'child-select' },
    });
    node = node.children[index];
  }

  emit({
    kind: 'not-found',
    operation: 'not-found',
    explanation: `${value} is not in the B-Tree.`,
    msgKey: 'catalog:btree.steps.notFound',
    msgParams: { value },
    codeTrace: { functionKey: 'search', stepId: 'not-found' },
  });
  return { found: false, steps };
}

export function remove(tree: BTree, value: number): BTreeRemoveResult {
  validateKey(value);
  const limits = getBTreeLimits(tree.order);
  const work: BTree = { root: cloneNode(tree.root), nextId: tree.nextId, order: tree.order };
  const steps: BTreeStep[] = [];
  const emit = (fields: TreeStepInput<BTreeNode | null>) =>
    insertStep<BTreeNode | null>(steps, { ...fields, snapshot: cloneNode(work.root) });
  const snapshotTree = (): BTree => ({ root: cloneNode(work.root), nextId: work.nextId, order: work.order });

  if (!work.root) {
    emit({
      kind: 'not-found',
      operation: 'empty',
      explanation: 'The tree is empty, so there is nothing to delete.',
      msgKey: 'catalog:btree.steps.notFoundEmpty',
      msgParams: { value },
      codeTrace: { functionKey: 'delete', stepId: 'empty' },
    });
    return { tree, steps, deleted: false };
  }

  const getPredecessor = (node: BTreeNode): number => {
    let current = node;
    while (current.children.length) current = current.children[current.children.length - 1];
    return current.keys[current.keys.length - 1];
  };

  const borrowFromLeft = (parent: BTreeNode, index: number): void => {
    const child = parent.children[index];
    const left = parent.children[index - 1];
    child.keys.unshift(parent.keys[index - 1]);
    const borrowedKey = left.keys.pop();
    if (borrowedKey !== undefined) parent.keys[index - 1] = borrowedKey;
    if (left.children.length) {
      const borrowedChild = left.children.pop();
      if (borrowedChild) child.children.unshift(borrowedChild);
    }
    emit({
      kind: 'borrow',
      operation: 'borrow-left',
      explanation: `Borrow from the left sibling: rotate the parent key ${parent.keys[index - 1]} down into the underfull node.`,
      msgKey: 'catalog:btree.steps.borrowLeft',
      focusIds: [parent.id, left.id, child.id],
      codeTrace: { functionKey: 'delete', stepId: 'borrow-left' },
    });
  };

  const borrowFromRight = (parent: BTreeNode, index: number): void => {
    const child = parent.children[index];
    const right = parent.children[index + 1];
    child.keys.push(parent.keys[index]);
    const borrowedKey = right.keys.shift();
    if (borrowedKey !== undefined) parent.keys[index] = borrowedKey;
    if (right.children.length) {
      const borrowedChild = right.children.shift();
      if (borrowedChild) child.children.push(borrowedChild);
    }
    emit({
      kind: 'borrow',
      operation: 'borrow-right',
      explanation: `Borrow from the right sibling: rotate the parent key ${parent.keys[index]} down into the underfull node.`,
      msgKey: 'catalog:btree.steps.borrowRight',
      focusIds: [parent.id, child.id, right.id],
      codeTrace: { functionKey: 'delete', stepId: 'borrow-right' },
    });
  };

  const mergeChildren = (parent: BTreeNode, index: number): void => {
    const left = parent.children[index];
    const right = parent.children[index + 1];
    const separator = parent.keys[index];
    left.keys.push(separator, ...right.keys);
    if (right.children.length) left.children.push(...right.children);
    parent.keys.splice(index, 1);
    parent.children.splice(index + 1, 1);
    emit({
      kind: 'merge',
      operation: 'merge',
      explanation: `Merge the siblings with separator ${separator} into one node.`,
      msgKey: 'catalog:btree.steps.merge',
      msgParams: { key: separator },
      focusIds: [parent.id, left.id, right.id],
      codeTrace: { functionKey: 'delete', stepId: 'merge' },
    });
  };

  const fixChild = (parent: BTreeNode, index: number): void => {
    const child = parent.children[index];
    if (!child || child.keys.length >= limits.minKeys) return;

    emit({
      kind: 'underflow',
      operation: 'underflow',
      explanation: `This child has fewer than ${limits.minKeys} key. Check adjacent siblings for a key to borrow.`,
      msgKey: 'catalog:btree.steps.underflow',
      msgParams: { min: limits.minKeys },
      focusIds: [parent.id, child.id],
      codeTrace: { functionKey: 'delete', stepId: 'underflow' },
    });

    if (index > 0 && parent.children[index - 1].keys.length > limits.minKeys) {
      borrowFromLeft(parent, index);
    } else if (
      index < parent.keys.length
      && parent.children[index + 1].keys.length > limits.minKeys
    ) {
      borrowFromRight(parent, index);
    } else if (index > 0) {
      mergeChildren(parent, index - 1);
    } else if (parent.children[index + 1]) {
      mergeChildren(parent, index);
    }
  };

  const deleteRecursive = (node: BTreeNode, key: number): boolean => {
    let index = 0;
    while (index < node.keys.length && node.keys[index] < key) index += 1;
    const found = node.keys[index] === key;
    emit({
      kind: 'visit',
      operation: 'visit',
      explanation: `Search for ${key} in [${node.keys.join(', ')}].`,
      msgKey: 'catalog:btree.steps.visitDelete',
      msgParams: { value: key, keys: node.keys.join(', ') },
      focusIds: [node.id],
      codeTrace: { functionKey: 'delete', stepId: 'visit' },
    });

    if (node.children.length === 0) {
      if (!found) {
        emit({
          kind: 'not-found',
          operation: 'not-found',
          explanation: `${key} is not in the B-Tree; nothing was deleted.`,
          msgKey: 'catalog:btree.steps.notFound',
          msgParams: { value: key },
          codeTrace: { functionKey: 'delete', stepId: 'not-found' },
        });
        return false;
      }
      node.keys.splice(index, 1);
      emit({
        kind: 'delete',
        operation: 'delete-leaf',
        explanation: `Remove ${key} from the leaf.`,
        msgKey: 'catalog:btree.steps.deleteLeaf',
        msgParams: { value: key },
        focusIds: [node.id],
        key,
        codeTrace: { functionKey: 'delete', stepId: 'delete-leaf' },
      });
      return true;
    }

    let deleted: boolean;
    if (found) {
      const predecessor = getPredecessor(node.children[index]);
      emit({
        kind: 'predecessor',
        operation: 'find-predecessor',
        explanation: `${key} is inside an internal node. Find its predecessor, ${predecessor}, in the left subtree.`,
        msgKey: 'catalog:btree.steps.findPredecessor',
        msgParams: { value: key, predecessor },
        focusIds: [node.id, node.children[index].id],
        predecessor,
        codeTrace: { functionKey: 'delete', stepId: 'find-predecessor' },
      });
      node.keys[index] = predecessor;
      emit({
        kind: 'predecessor',
        operation: 'replace-predecessor',
        explanation: `Replace ${key} with its predecessor ${predecessor}, then remove the predecessor from the leaf.`,
        msgKey: 'catalog:btree.steps.replacePredecessor',
        msgParams: { value: key, predecessor },
        focusIds: [node.id],
        predecessor,
        key: predecessor,
        codeTrace: { functionKey: 'delete', stepId: 'replace-predecessor' },
      });
      deleted = deleteRecursive(node.children[index], predecessor);
    } else {
      if (node.children[index]) {
        emit({
          kind: 'visit',
          operation: 'child-select',
          explanation: `The key is not in this node. Continue through child ${index + 1}.`,
          msgKey: 'catalog:btree.steps.childSelected',
          msgParams: { child: index + 1 },
          focusIds: [node.id, node.children[index].id],
          childId: node.children[index].id,
          codeTrace: { functionKey: 'delete', stepId: 'child-select' },
        });
      }
      deleted = deleteRecursive(node.children[index], key);
    }

    fixChild(node, index);
    return deleted;
  };

  const deleted = deleteRecursive(work.root, value);
  if (!deleted) return { tree, steps, deleted: false };

  if (work.root.keys.length === 0) {
    const oldRoot = work.root;
    work.root = oldRoot.children[0] ?? null;
    emit({
      kind: 'root-shrink',
      operation: 'shrink-root',
      explanation: work.root
        ? 'The root became empty. Its only child becomes the new root, reducing the tree height.'
        : 'The last key was deleted. The tree is now empty.',
      msgKey: work.root ? 'catalog:btree.steps.shrinkRoot' : 'catalog:btree.steps.shrinkEmpty',
      focusIds: work.root ? [work.root.id] : [],
      codeTrace: { functionKey: 'delete', stepId: 'shrink-root' },
    });
  }

  emit({
    kind: 'done',
    operation: 'delete-complete',
    explanation: `Deleted ${value}. The B-Tree key limits are restored.`,
    msgKey: 'catalog:btree.steps.deleteComplete',
    msgParams: { value },
    codeTrace: { functionKey: 'delete', stepId: 'delete-complete' },
  });
  return { tree: snapshotTree(), steps, deleted: true };
}

export function snapshot(tree: BTree): BTreeNode | null {
  return cloneNode(tree.root);
}

export function inspect(tree: BTree): BTreeInspectResult {
  return {
    root: cloneNode(tree.root),
    height: treeHeight(tree),
    keys: countKeys(tree.root),
    order: tree.order,
  };
}
