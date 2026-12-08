// Functional Binary Search Tree engine: pure commands over immutable trees.
import {
  cloneTree,
  countNodes,
  inOrder,
  insertStep,
  snapshotNode,
  treeHeight,
  validateBinarySearchTree,
} from './common';
import type { BinaryTree, BinaryTreeNode, TreeStep, TreeStepInput } from './common';

export { breadthFirst, inOrder, postOrder, preOrder } from './common';
export { createTree } from './common';

export interface BstInsertResult {
  tree: BinaryTree;
  steps: TreeStep[];
  inserted: boolean;
}

export interface BstRemoveResult {
  tree: BinaryTree;
  steps: TreeStep[];
  deleted: boolean;
}

export interface BstInspectResult {
  root: BinaryTreeNode | null;
  count: number;
  height: number;
  inOrder: number[];
  valid: boolean;
}

export function validateValue(value: number): number {
  if (!Number.isFinite(value)) {
    throw new TypeError('Tree values must be finite numbers.');
  }
  return value;
}

function copy(tree: BinaryTree): BinaryTreeNode | null {
  return cloneTree(tree).root;
}

export function fromArray(values: number[]): BinaryTree {
  return values.reduce<BinaryTree>((tree, value) => {
    const result = insert(tree, value);
    return result.inserted ? result.tree : tree;
  }, { root: null });
}

export function insert(tree: BinaryTree, value: number): BstInsertResult {
  validateValue(value);
  const root = copy(tree);
  const steps: TreeStep[] = [];
  const target: BinaryTree = { root };

  insertStep(steps, {
    kind: 'insert-start',
    operation: `Insert ${value}`,
    explanation: `Start inserting ${value} into the Binary Search Tree. Follow the BST ordering property.`,
    msgKey: 'trees:steps.insertStart',
    msgParams: { value },
    involved: [value],
    roles: { target: value },
  }, root);

  const emit = (fields: TreeStepInput) => insertStep(steps, fields, target.root);

  if (!root) {
    target.root = { value, left: null, right: null };
    emit({
      kind: 'insert-root',
      operation: `Set ${value} as root`,
      explanation: `The tree is empty. Set ${value} as the root node.`,
      msgKey: 'trees:steps.insertRoot',
      msgParams: { value },
      involved: [value],
      roles: { current: value },
      property: 'all',
    });
    emit({
      kind: 'done',
      operation: `Insert ${value} complete`,
      explanation: 'The tree satisfies the BST ordering property.',
      msgKey: 'trees:steps.insertComplete',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree: target, steps, inserted: true };
  }

  let parent: BinaryTreeNode = root;
  let current: BinaryTreeNode | null = root;
  while (current) {
    parent = current;
    if (value === current.value) {
      emit({
        kind: 'duplicate',
        operation: `Duplicate key ${value}`,
        explanation: `Node ${value} already exists in the BST. Duplicate values are ignored.`,
        msgKey: 'trees:steps.duplicate',
        msgParams: { value },
        involved: [value],
        roles: { current: current.value },
        property: 'all',
      });
      return { tree, steps, inserted: false };
    }
    const isLeft: boolean = value < current.value;
    emit({
      kind: 'compare',
      operation: `Compare with ${current.value}`,
      explanation: `${value} is ${isLeft ? 'less' : 'greater'} than ${current.value}, so continue ${isLeft ? 'left' : 'right'}.`,
      msgKey: isLeft ? 'trees:steps.compareLeft' : 'trees:steps.compareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value, target: value },
    });
    current = isLeft ? current.left : current.right;
  }

  parent[value < parent.value ? 'left' : 'right'] = { value, left: null, right: null };
  emit({
    kind: 'insert',
    operation: `Attach ${value}`,
    explanation: `Attached ${value} as the ${value < parent.value ? 'left' : 'right'} child of ${parent.value}.`,
    msgKey: value < parent.value ? 'trees:steps.attachLeft' : 'trees:steps.attachRight',
    msgParams: { value, parent: parent.value },
    involved: [value, parent.value],
    roles: { parent: parent.value, current: value },
    property: 'all',
  });

  insertStep(steps, {
    kind: 'done',
    operation: `Insert ${value} complete`,
    explanation: `The tree satisfies the BST ordering property.`,
    msgKey: 'trees:steps.insertComplete',
    msgParams: { value },
    involved: [value],
    property: 'all',
  }, target.root);
  return { tree: target, steps, inserted: true };
}

export function remove(tree: BinaryTree, value: number): BstRemoveResult {
  validateValue(value);
  const root = copy(tree);
  const steps: TreeStep[] = [];
  const target: BinaryTree = { root };
  const emit = (fields: TreeStepInput) => insertStep(steps, fields, target.root);

  emit({
    kind: 'delete-start',
    operation: `Delete ${value}`,
    explanation: `Search for node ${value} to delete from the Binary Search Tree.`,
    msgKey: 'trees:steps.deleteStart',
    msgParams: { value },
    involved: [value],
    roles: { target: value },
  });

  if (!root) {
    emit({
      kind: 'not-found',
      operation: 'Tree is empty',
      explanation: 'The tree is empty. Nothing to delete.',
      msgKey: 'trees:steps.emptyTree',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree, steps, deleted: false };
  }

  let parent: BinaryTreeNode | null = null;
  let current: BinaryTreeNode | null = root;
  while (current && current.value !== value) {
    parent = current;
    const isLeft: boolean = value < current.value;
    emit({
      kind: 'compare',
      operation: `Compare with ${current.value}`,
      explanation: `${value} is ${isLeft ? 'less' : 'greater'} than ${current.value}, so search ${isLeft ? 'left' : 'right'}.`,
      msgKey: isLeft ? 'trees:steps.compareLeft' : 'trees:steps.compareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value, target: value },
    });
    current = isLeft ? current.left : current.right;
  }

  if (!current) {
    emit({
      kind: 'not-found',
      operation: `Node ${value} not found`,
      explanation: `Node ${value} does not exist in the BST. Nothing to delete.`,
      msgKey: 'trees:steps.deleteNotFound',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree, steps, deleted: false };
  }

  emit({
    kind: 'found',
    operation: `Found node ${value}`,
    explanation: `Located node ${value}. Determine which deletion case applies (0, 1, or 2 children).`,
    msgKey: 'trees:steps.deleteFound',
    msgParams: { value },
    involved: [value],
    roles: { target: value, parent: parent ? parent.value : null },
  });

  if (!current.left && !current.right) {
    if (!parent) {
      target.root = null;
    } else if (parent.left === current) {
      parent.left = null;
    } else {
      parent.right = null;
    }
    emit({
      kind: 'delete-leaf',
      operation: `Remove leaf ${value}`,
      explanation: `Node ${value} is a leaf node. Removed it directly by setting the parent pointer to null.`,
      msgKey: 'trees:steps.deleteLeaf',
      msgParams: { value },
      involved: [value],
      roles: { parent: parent ? parent.value : null },
      property: 'all',
    });
    return { tree: target, steps, deleted: true };
  }

  if (!current.left || !current.right) {
    const child = current.left ?? current.right;
    if (!child) return { tree, steps, deleted: false };
    if (!parent) {
      target.root = child;
    } else if (parent.left === current) {
      parent.left = child;
    } else {
      parent.right = child;
    }
    emit({
      kind: 'delete-bypass',
      operation: `Bypass node ${value}`,
      explanation: `Node ${value} has one child (${child.value}). Linked the parent directly to ${child.value}.`,
      msgKey: 'trees:steps.deleteBypass',
      msgParams: { value, child: child.value },
      involved: [value, child.value],
      roles: { successor: child.value, parent: parent ? parent.value : null },
      property: 'all',
    });
    return { tree: target, steps, deleted: true };
  }

  let successorParent: BinaryTreeNode = current;
  let successor: BinaryTreeNode = current.right;
  emit({
    kind: 'successor',
    operation: `Find successor of ${value}`,
    explanation: `Node ${value} has two children. Traverse to the smallest node in the right subtree to find its in-order successor.`,
    msgKey: 'trees:steps.findSuccessor',
    msgParams: { value },
    involved: [value, successor.value],
    roles: { target: value, current: successor.value },
  });

  while (successor.left) {
    successorParent = successor;
    successor = successor.left;
    emit({
      kind: 'successor',
      operation: `Move left to ${successor.value}`,
      explanation: 'Continue left in the right subtree to find the minimum value.',
      msgKey: 'trees:steps.successorMove',
      msgParams: { value, current: successor.value },
      involved: [successor.value],
      roles: { target: value, current: successor.value },
    });
  }

  emit({
    kind: 'successor',
    operation: `Found successor ${successor.value}`,
    explanation: `In-order successor is ${successor.value}. Copy value ${successor.value} into node ${value}, then remove the successor from its original position.`,
    msgKey: 'trees:steps.successorFound',
    msgParams: { value, successor: successor.value },
    involved: [value, successor.value],
    roles: { target: value, successor: successor.value },
  });

  const successorValue = successor.value;
  if (successorParent.left === successor) {
    successorParent.left = successor.right;
  } else {
    successorParent.right = successor.right;
  }
  current.value = successorValue;

  emit({
    kind: 'delete',
    operation: `Replaced with ${successorValue}`,
    explanation: `Node value replaced with ${successorValue} and the successor node spliced out. The BST property is restored.`,
    msgKey: 'trees:steps.replaceSuccessor',
    msgParams: { value, successor: successorValue },
    involved: [successorValue],
    roles: { current: current.value },
    property: 'all',
  });

  return { tree: target, steps, deleted: true };
}

export function search(tree: BinaryTree, value: number): BinaryTreeNode | null {
  validateValue(value);
  let current = tree.root;
  while (current) {
    if (value === current.value) return current;
    current = value < current.value ? current.left : current.right;
  }
  return null;
}

export { binarySearchWithSteps as searchWithSteps } from './common';
export { predecessorWithSteps, successorWithSteps } from './common';

export function inspect(tree: BinaryTree): BstInspectResult {
  return {
    root: snapshotNode(tree.root),
    count: countNodes(tree.root),
    height: treeHeight(tree.root),
    inOrder: inOrder(tree.root),
    valid: validateBinarySearchTree(tree.root).length === 0,
  };
}
