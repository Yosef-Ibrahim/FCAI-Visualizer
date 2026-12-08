// Derived, display-only metrics for the tree stage. Pure functions.
import {
  breadthFirst,
  countNodes,
  inOrder,
  postOrder,
  preOrder,
  treeHeight,
} from '../engine/common';
import type { BinaryTreeNode } from '../engine/common';
import { inOrder as bTreeInOrder, treeHeight as bTreeHeight } from '../engine/bTree';
import type { BTreeNode } from '../engine/bTree';
import * as intervalTreeEngine from '../engine/intervalTree';
import type { Interval, IntervalTreeNode } from '../engine/intervalTree';
import type { DisplayedTree } from './treeLayouts';

export interface TreeStats {
  height: number;
  count: number;
  words?: number;
  alphabetSize?: number;
  maxEnd?: number | null;
  traversalValues: Array<number | string>;
}

function countKeys(node: BTreeNode | null): number {
  if (!node) return 0;
  return node.keys.length + node.children.reduce((total, child) => total + countKeys(child), 0);
}

export function statsFor(
  type: string,
  displayed: DisplayedTree | null | undefined,
  traversal?: string,
): TreeStats {
  if (type === 'trie') {
    const snapshot = displayed && 'nodes' in displayed
      ? displayed
      : { nodes: [], words: [], alphabetSize: 0 };
    const depth = snapshot.nodes.reduce((max, node) => Math.max(max, node.depth ?? 0), 0);
    return {
      height: snapshot.nodes.length ? depth : -1,
      count: snapshot.nodes.length,
      words: snapshot.words.length,
      alphabetSize: snapshot.alphabetSize,
      traversalValues: snapshot.words,
    };
  }

  const rawRoot = displayed && 'root' in displayed ? displayed.root : null;

  if (type === 'btree') {
    const root = rawRoot as BTreeNode | null;
    return {
      height: root ? bTreeHeight({ root }) - 1 : -1,
      count: countKeys(root),
      traversalValues: bTreeInOrder({ root }),
    };
  }

  if (type === 'interval') {
    const root = rawRoot as IntervalTreeNode | null;
    const values: Interval[] = [];
    const visit = (node: IntervalTreeNode | null): void => {
      if (!node) return;
      if (traversal === 'preorder') values.push(node.interval);
      visit(node.left);
      if (traversal === 'inorder') values.push(node.interval);
      visit(node.right);
      if (traversal === 'postorder') values.push(node.interval);
    };
    if (traversal === 'breadth-first') {
      const queue: IntervalTreeNode[] = root ? [root] : [];
      while (queue.length) {
        const node = queue.shift();
        if (!node) continue;
        values.push(node.interval);
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
      }
    } else {
      visit(root);
    }
    return {
      height: intervalTreeEngine.treeHeight(root),
      count: intervalTreeEngine.countNodes(root),
      maxEnd: root?.maxEnd ?? null,
      traversalValues: values.map(intervalTreeEngine.intervalLabel),
    };
  }

  const root = rawRoot as BinaryTreeNode | null;
  const traversalValues = traversal === 'preorder'
    ? preOrder(root)
    : traversal === 'postorder'
      ? postOrder(root)
      : traversal === 'breadth-first'
        ? breadthFirst(root)
        : inOrder(root);
  return {
    height: treeHeight(root),
    count: countNodes(root),
    traversalValues,
  };
}
