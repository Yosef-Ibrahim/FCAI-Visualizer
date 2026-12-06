// Derived, display-only metrics for the tree stage. Pure functions.
import {
  breadthFirst,
  countNodes,
  inOrder,
  postOrder,
  preOrder,
  treeHeight,
} from '../engine/common.js';
import { inOrder as bTreeInOrder, treeHeight as bTreeHeight } from '../engine/bTree.js';
import * as intervalTreeEngine from '../engine/intervalTree.js';

function countKeys(node) {
  if (!node) return 0;
  return node.keys.length + node.children.reduce((total, child) => total + countKeys(child), 0);
}

export function statsFor(type, displayed, traversal) {
  if (type === 'trie') {
    const snapshot = displayed ?? { nodes: [], words: [], alphabetSize: 0 };
    const depth = snapshot.nodes.reduce((max, node) => Math.max(max, node.depth ?? 0), 0);
    return {
      height: snapshot.nodes.length ? depth : -1,
      count: snapshot.nodes.length,
      words: snapshot.words.length,
      alphabetSize: snapshot.alphabetSize,
      traversalValues: snapshot.words,
    };
  }

  if (type === 'btree') {
    return {
      height: displayed?.root ? bTreeHeight(displayed) - 1 : -1,
      count: countKeys(displayed?.root ?? null),
      traversalValues: bTreeInOrder(displayed ?? { root: null }),
    };
  }

  if (type === 'interval') {
    const root = displayed?.root ?? null;
    const values = [];
    const visit = (node) => {
      if (!node) return;
      if (traversal === 'preorder') values.push(node.interval);
      visit(node.left);
      if (traversal === 'inorder') values.push(node.interval);
      visit(node.right);
      if (traversal === 'postorder') values.push(node.interval);
    };
    if (traversal === 'breadth-first') {
      const queue = root ? [root] : [];
      while (queue.length) {
        const node = queue.shift();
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

  const root = displayed?.root ?? null;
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
