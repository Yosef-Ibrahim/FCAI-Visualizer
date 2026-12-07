// Functional AVL tree engine: immutable tree values, rotation-aware steps.
import {
  cloneTree,
  countNodes,
  insertStep,
  snapshotNode,
  treeHeight,
  validateAvlTree,
} from './common';
import type { BinaryTree, BinaryTreeNode, TreeStep, TreeStepInput } from './common';
import { validateValue } from './bst';

export { breadthFirst, inOrder, postOrder, preOrder } from './common';
export { createTree } from './common';
export { binarySearchWithSteps as searchWithSteps } from './common';
export { predecessorWithSteps, successorWithSteps } from './common';

export interface AvlInsertResult {
  tree: BinaryTree;
  steps: TreeStep[];
  inserted: boolean;
}

export interface AvlRemoveResult {
  tree: BinaryTree;
  steps: TreeStep[];
  deleted: boolean;
}

export interface AvlInspectResult {
  root: BinaryTreeNode | null;
  count: number;
  height: number;
  violations: string[];
}

function copy(tree: BinaryTree): BinaryTreeNode | null {
  return cloneTree(tree).root;
}

function heightOf(node: BinaryTreeNode | null): number {
  return node ? (node.height ?? 0) : -1;
}

function updateHeight(node: BinaryTreeNode): void {
  node.height = Math.max(heightOf(node.left), heightOf(node.right)) + 1;
}

function balanceFactorOf(node: BinaryTreeNode): number {
  return heightOf(node.left) - heightOf(node.right);
}

function rotateLeft(z: BinaryTreeNode): BinaryTreeNode {
  const y = z.right;
  if (!y) return z;
  const t2 = y.left;
  y.left = z;
  z.right = t2;
  updateHeight(z);
  updateHeight(y);
  return y;
}

function rotateRight(z: BinaryTreeNode): BinaryTreeNode {
  const y = z.left;
  if (!y) return z;
  const t3 = y.right;
  y.right = z;
  z.left = t3;
  updateHeight(z);
  updateHeight(y);
  return y;
}

export function fromArray(values: number[]): BinaryTree {
  return values.reduce<BinaryTree>((tree, value) => {
    const result = insert(tree, value);
    return result.inserted ? result.tree : tree;
  }, { root: null });
}

export function balanceFactor(tree: BinaryTree, value: number): number {
  let current = tree.root;
  while (current) {
    if (value === current.value) return balanceFactorOf(current);
    current = value < current.value ? current.left : current.right;
  }
  return 0;
}

export function insert(tree: BinaryTree, value: number): AvlInsertResult {
  validateValue(value);
  const target: BinaryTree = { root: copy(tree) };
  const steps: TreeStep[] = [];
  const emit = (fields: TreeStepInput) => insertStep(steps, fields, target.root);

  emit({
    kind: 'insert-start',
    operation: `Insert ${value}`,
    explanation: `Start inserting ${value} into the AVL Tree. Follow BST order, then restore balance if needed.`,
    msgKey: 'trees:steps.insertStartAvl',
    msgParams: { value },
    involved: [value],
    roles: { target: value },
  });

  if (!target.root) {
    target.root = { value, left: null, right: null, height: 0 };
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
      explanation: 'The AVL balance property is satisfied for all nodes.',
      msgKey: 'trees:steps.insertCompleteAvl',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree: target, steps, inserted: true };
  }

  const path: BinaryTreeNode[] = [];
  let current: BinaryTreeNode | null = target.root;
  while (current) {
    path.push(current);
    if (value === current.value) {
      emit({
        kind: 'duplicate',
        operation: `Duplicate key ${value}`,
        explanation: `Node ${value} already exists in the AVL tree. Duplicates are ignored.`,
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
      explanation: `${value} is ${isLeft ? 'less' : 'greater'} than ${current.value}, continue ${isLeft ? 'left' : 'right'}.`,
      msgKey: isLeft ? 'trees:steps.compareLeft' : 'trees:steps.compareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value, target: value },
    });
    current = isLeft ? current.left : current.right;
  }

  const parent = path[path.length - 1];
  parent[value < parent.value ? 'left' : 'right'] = { value, left: null, right: null, height: 0 };
  emit({
    kind: 'insert',
    operation: `Attach ${value}`,
    explanation: `Attached ${value} as ${value < parent.value ? 'left' : 'right'} child of ${parent.value}.`,
    msgKey: value < parent.value ? 'trees:steps.attachLeft' : 'trees:steps.attachRight',
    msgParams: { value, parent: parent.value },
    involved: [value, parent.value],
    roles: { parent: parent.value, current: value },
  });

  for (let index = path.length - 1; index >= 0; index -= 1) {
    const z = path[index];
    const p = index > 0 ? path[index - 1] : null;
    updateHeight(z);
    const factor = balanceFactorOf(z);

    if (Math.abs(factor) <= 1) {
      emit({
        kind: 'balance',
        operation: `Check balance at ${z.value}`,
        explanation: `Node ${z.value} is balanced (balance factor = ${factor}).`,
        msgKey: 'trees:steps.balanceOk',
        msgParams: { value: z.value, bf: factor },
        involved: [z.value],
        roles: { current: z.value },
        property: 'all',
      });
      continue;
    }

    let subtreeRoot: BinaryTreeNode = z;
    if (factor > 1 && z.left) {
      const leftChild = z.left;
      if (balanceFactorOf(leftChild) >= 0) {
        emit({
          kind: 'imbalance',
          operation: `LL Imbalance at ${z.value}`,
          explanation: `The left subtree of ${z.value} is heavy (bf = ${factor}) and left child ${leftChild.value} is left-heavy. Perform a right rotation.`,
          msgKey: 'trees:steps.llImbalance',
          msgParams: { value: z.value, bf: factor, child: leftChild.value },
          involved: [z.value, leftChild.value],
          roles: { current: z.value, child: leftChild.value },
          property: 1,
        });
        subtreeRoot = rotateRight(z);
        emit({
          kind: 'rotate-right',
          operation: `Rotated Right around ${z.value}`,
          explanation: `Right rotation complete. ${subtreeRoot.value} is now the root of this subtree.`,
          msgKey: 'trees:steps.rotateRight',
          msgParams: { value: z.value, root: subtreeRoot.value },
          involved: [z.value, subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      } else {
        emit({
          kind: 'imbalance',
          operation: `LR Imbalance at ${z.value}`,
          explanation: `Left-Right imbalance at ${z.value} (bf = ${factor}). Rotate left on ${leftChild.value}, then rotate right on ${z.value}.`,
          msgKey: 'trees:steps.lrImbalance',
          msgParams: { value: z.value, bf: factor, child: leftChild.value },
          involved: [z.value, leftChild.value],
          roles: { current: z.value, child: leftChild.value },
          property: 1,
        });
        const oldLeft = leftChild;
        const rotatedLeft = rotateLeft(leftChild);
        z.left = rotatedLeft;
        emit({
          kind: 'rotate-left',
          operation: `Step 1: Rotated Left on ${oldLeft.value}`,
          explanation: `Left rotation on ${oldLeft.value} complete. The imbalance is now a left-left case.`,
          msgKey: 'trees:steps.doubleRotateLeft',
          msgParams: { value: oldLeft.value },
          involved: [z.value, rotatedLeft.value],
          roles: { current: z.value },
        });
        subtreeRoot = rotateRight(z);
        emit({
          kind: 'rotate-right',
          operation: `Step 2: Rotated Right on ${z.value}`,
          explanation: 'The double rotation resolved the imbalance.',
          msgKey: 'trees:steps.doubleRotateRight',
          msgParams: { value: z.value, root: subtreeRoot.value },
          involved: [z.value, subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      }
    } else if (z.right) {
      const rightChild = z.right;
      if (balanceFactorOf(rightChild) <= 0) {
        emit({
          kind: 'imbalance',
          operation: `RR Imbalance at ${z.value}`,
          explanation: `The right subtree of ${z.value} is heavy (bf = ${factor}) and right child ${rightChild.value} is right-heavy. Perform a left rotation.`,
          msgKey: 'trees:steps.rrImbalance',
          msgParams: { value: z.value, bf: factor, child: rightChild.value },
          involved: [z.value, rightChild.value],
          roles: { current: z.value, child: rightChild.value },
          property: 1,
        });
        subtreeRoot = rotateLeft(z);
        emit({
          kind: 'rotate-left',
          operation: `Rotated Left around ${z.value}`,
          explanation: `Left rotation complete. ${subtreeRoot.value} is now the root of this subtree.`,
          msgKey: 'trees:steps.rotateLeft',
          msgParams: { value: z.value, root: subtreeRoot.value },
          involved: [z.value, subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      } else {
        emit({
          kind: 'imbalance',
          operation: `RL Imbalance at ${z.value}`,
          explanation: `Right-Left imbalance at ${z.value} (bf = ${factor}). Rotate right on ${rightChild.value}, then rotate left on ${z.value}.`,
          msgKey: 'trees:steps.rlImbalance',
          msgParams: { value: z.value, bf: factor, child: rightChild.value },
          involved: [z.value, rightChild.value],
          roles: { current: z.value, child: rightChild.value },
          property: 1,
        });
        const oldRight = rightChild;
        const rotatedRight = rotateRight(rightChild);
        z.right = rotatedRight;
        emit({
          kind: 'rotate-right',
          operation: `Step 1: Rotated Right on ${oldRight.value}`,
          explanation: `Right rotation on ${oldRight.value} complete. The imbalance is now a right-right case.`,
          msgKey: 'trees:steps.doubleRotateRightInner',
          msgParams: { value: oldRight.value },
          involved: [z.value, rotatedRight.value],
          roles: { current: z.value },
        });
        subtreeRoot = rotateLeft(z);
        emit({
          kind: 'rotate-left',
          operation: `Step 2: Rotated Left on ${z.value}`,
          explanation: 'The double rotation resolved the imbalance.',
          msgKey: 'trees:steps.doubleRotateLeftInner',
          msgParams: { value: z.value, root: subtreeRoot.value },
          involved: [z.value, subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      }
    }

    if (!p) {
      target.root = subtreeRoot;
    } else if (p.left === z) {
      p.left = subtreeRoot;
    } else {
      p.right = subtreeRoot;
    }
    path[index] = subtreeRoot;
  }

  emit({
    kind: 'done',
    operation: `Insert ${value} complete`,
    explanation: 'The AVL balance property is satisfied for all nodes.',
    msgKey: 'trees:steps.insertCompleteAvl',
    msgParams: { value },
    involved: [value],
    property: 'all',
  });
  return { tree: target, steps, inserted: true };
}

export function remove(tree: BinaryTree, value: number): AvlRemoveResult {
  validateValue(value);
  const target: BinaryTree = { root: copy(tree) };
  const steps: TreeStep[] = [];
  const emit = (fields: TreeStepInput) => insertStep(steps, fields, target.root);

  emit({
    kind: 'delete-start',
    operation: `Delete ${value}`,
    explanation: `Search for node ${value} to delete from the AVL Tree.`,
    msgKey: 'trees:steps.deleteStart',
    msgParams: { value },
    involved: [value],
    roles: { target: value },
  });

  if (!target.root) {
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

  const path: BinaryTreeNode[] = [];
  let current: BinaryTreeNode | null = target.root;
  while (current && current.value !== value) {
    path.push(current);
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
      explanation: `Node ${value} does not exist in the AVL tree. Nothing deleted.`,
      msgKey: 'trees:steps.deleteNotFound',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree, steps, deleted: false };
  }

  const parent = path.length > 0 ? path[path.length - 1] : null;
  emit({
    kind: 'found',
    operation: `Found node ${value}`,
    explanation: `Located node ${value}. Determine the deletion case and rebalance the ancestors.`,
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
      explanation: `Node ${value} is a leaf node. Removed it directly.`,
      msgKey: 'trees:steps.deleteLeaf',
      msgParams: { value },
      involved: [value],
      roles: { parent: parent ? parent.value : null },
    });
  } else if (!current.left || !current.right) {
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
      explanation: `Node ${value} has one child (${child.value}). Linked the parent directly to the child.`,
      msgKey: 'trees:steps.deleteBypass',
      msgParams: { value, child: child.value },
      involved: [value, child.value],
      roles: { successor: child.value, parent: parent ? parent.value : null },
    });
  } else {
    path.push(current);
    let successorParent: BinaryTreeNode = current;
    let successor: BinaryTreeNode = current.right;
    emit({
      kind: 'successor',
      operation: `Find successor of ${value}`,
      explanation: `Node ${value} has two children. Find the in-order successor in the right subtree.`,
      msgKey: 'trees:steps.findSuccessor',
      msgParams: { value },
      involved: [value, successor.value],
      roles: { target: value, current: successor.value },
    });

    const successorPath: BinaryTreeNode[] = [];
    while (successor.left) {
      successorPath.push(successor);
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
      explanation: `In-order successor is ${successor.value}. Replace ${value} with it and remove the successor node.`,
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
    path.push(...successorPath);

    emit({
      kind: 'delete',
      operation: `Replaced with ${successorValue}`,
      explanation: `Node value replaced with ${successorValue}. Verify balance factors along the ancestor path.`,
      msgKey: 'trees:steps.replaceSuccessor',
      msgParams: { value, successor: successorValue },
      involved: [successorValue],
      roles: { current: current.value },
    });
  }

  for (let index = path.length - 1; index >= 0; index -= 1) {
    const z = path[index];
    const p = index > 0 ? path[index - 1] : null;
    updateHeight(z);
    const factor = balanceFactorOf(z);

    if (Math.abs(factor) <= 1) {
      emit({
        kind: 'balance',
        operation: `Check balance at ${z.value}`,
        explanation: `Node ${z.value} is balanced (balance factor = ${factor}).`,
        msgKey: 'trees:steps.balanceOk',
        msgParams: { value: z.value, bf: factor },
        involved: [z.value],
        roles: { current: z.value },
        property: 'all',
      });
      continue;
    }

    let subtreeRoot: BinaryTreeNode = z;
    if (factor > 1 && z.left) {
      const leftChild = z.left;
      if (balanceFactorOf(leftChild) >= 0) {
        emit({
          kind: 'imbalance',
          operation: `LL Imbalance at ${z.value}`,
          explanation: `Imbalance after deletion at ${z.value} (bf = ${factor}). Perform a right rotation.`,
          msgKey: 'trees:steps.llImbalanceDelete',
          msgParams: { value: z.value, bf: factor, child: leftChild.value },
          involved: [z.value, leftChild.value],
          roles: { current: z.value, child: leftChild.value },
          property: 1,
        });
        subtreeRoot = rotateRight(z);
        emit({
          kind: 'rotate-right',
          operation: `Rebalanced at ${subtreeRoot.value}`,
          explanation: `Right rotation complete. The subtree root is now ${subtreeRoot.value}.`,
          msgKey: 'trees:steps.rebalanced',
          msgParams: { root: subtreeRoot.value },
          involved: [subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      } else {
        emit({
          kind: 'imbalance',
          operation: `LR Imbalance at ${z.value}`,
          explanation: `Double rotation needed after deletion at ${z.value}. Left rotate ${leftChild.value}, then right rotate ${z.value}.`,
          msgKey: 'trees:steps.lrImbalanceDelete',
          msgParams: { value: z.value, bf: factor, child: leftChild.value },
          involved: [z.value, leftChild.value],
          roles: { current: z.value, child: leftChild.value },
          property: 1,
        });
        z.left = rotateLeft(leftChild);
        subtreeRoot = rotateRight(z);
        emit({
          kind: 'rotate-right',
          operation: `Rebalanced at ${subtreeRoot.value}`,
          explanation: `Double rotation complete. The subtree root is now ${subtreeRoot.value}.`,
          msgKey: 'trees:steps.rebalanced',
          msgParams: { root: subtreeRoot.value },
          involved: [subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      }
    } else if (z.right) {
      const rightChild = z.right;
      if (balanceFactorOf(rightChild) <= 0) {
        emit({
          kind: 'imbalance',
          operation: `RR Imbalance at ${z.value}`,
          explanation: `Imbalance after deletion at ${z.value} (bf = ${factor}). Perform a left rotation.`,
          msgKey: 'trees:steps.rrImbalanceDelete',
          msgParams: { value: z.value, bf: factor, child: rightChild.value },
          involved: [z.value, rightChild.value],
          roles: { current: z.value, child: rightChild.value },
          property: 1,
        });
        subtreeRoot = rotateLeft(z);
        emit({
          kind: 'rotate-left',
          operation: `Rebalanced at ${subtreeRoot.value}`,
          explanation: `Left rotation complete. The subtree root is now ${subtreeRoot.value}.`,
          msgKey: 'trees:steps.rebalanced',
          msgParams: { root: subtreeRoot.value },
          involved: [subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      } else {
        emit({
          kind: 'imbalance',
          operation: `RL Imbalance at ${z.value}`,
          explanation: `Double rotation needed after deletion at ${z.value}. Right rotate ${rightChild.value}, then left rotate ${z.value}.`,
          msgKey: 'trees:steps.rlImbalanceDelete',
          msgParams: { value: z.value, bf: factor, child: rightChild.value },
          involved: [z.value, rightChild.value],
          roles: { current: z.value, child: rightChild.value },
          property: 1,
        });
        z.right = rotateRight(rightChild);
        subtreeRoot = rotateLeft(z);
        emit({
          kind: 'rotate-left',
          operation: `Rebalanced at ${subtreeRoot.value}`,
          explanation: `Double rotation complete. The subtree root is now ${subtreeRoot.value}.`,
          msgKey: 'trees:steps.rebalanced',
          msgParams: { root: subtreeRoot.value },
          involved: [subtreeRoot.value],
          roles: { current: subtreeRoot.value },
          property: 'all',
        });
      }
    }

    if (!p) {
      target.root = subtreeRoot;
    } else if (p.left === z) {
      p.left = subtreeRoot;
    } else {
      p.right = subtreeRoot;
    }
    path[index] = subtreeRoot;
  }

  emit({
    kind: 'done',
    operation: `Delete ${value} complete`,
    explanation: `Node ${value} deleted and all ancestor nodes are balanced.`,
    msgKey: 'trees:steps.deleteCompleteAvl',
    msgParams: { value },
    involved: [],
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

export function inspect(tree: BinaryTree): AvlInspectResult {
  return {
    root: snapshotNode(tree.root),
    count: countNodes(tree.root),
    height: treeHeight(tree.root),
    violations: validateAvlTree(tree.root),
  };
}
