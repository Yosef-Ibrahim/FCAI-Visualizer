// Tree engine registry: every visualizer-facing tree is a plain module of
// pure commands. No classes are instantiated anywhere in this folder.
import * as bst from './bst';
import * as avl from './avl';
import * as redBlack from './redBlack';
import * as bTree from './bTree';
import * as intervalTree from './intervalTree';
import * as trie from './trie';
import { breadthFirst, countNodes, inOrder, preOrder, treeHeight } from './common';
import type { BinaryTree, BinaryTreeNode } from './common';
import type { BTree, BTreeNode } from './bTree';
import type { Trie, TrieNode } from './trie';

export { bst, avl, redBlack, bTree, intervalTree, trie };
export { buildHeapSteps } from './heap';

export const TREE_ENGINES = {
  bst,
  avl,
  'red-black': redBlack,
  btree: bTree,
  interval: intervalTree,
  trie,
};

export type TreeEngineType = keyof typeof TREE_ENGINES;
export type BinaryEngineType = 'bst' | 'avl' | 'red-black';

export interface InsertStepDescription {
  msg: string;
  msgKey: string;
  msgParams: Record<string, unknown>;
}

export type DescribeInsertStep = (
  value: number | string,
  height: number | null,
  count: number | null,
) => InsertStepDescription;

export interface CompareTreeStep {
  arr: Array<number | string>;
  tree: BinaryTreeNode | BTreeNode | TrieNode | null;
  inserted: boolean;
  height: number | null;
  nodeCount: number | null;
  inOrder: number[] | null;
  preOrder: number[] | null;
  breadthFirst: number[] | null;
  msg: string;
  msgKey: string;
  msgParams: Record<string, unknown>;
  codeLine: number;
  codeLines: { js: number; python: number; cpp: number; java: number; csharp: number };
}

export function engineFor<T extends TreeEngineType>(type: T): (typeof TREE_ENGINES)[T] {
  const engine = TREE_ENGINES[type];
  if (!engine) throw new Error(`Unknown tree type: ${String(type)}`);
  return engine;
}

const BINARY_ENGINES = {
  bst,
  avl,
  'red-black': redBlack,
};

function makeDuplicateMeta(value: number | string, height: number | null): InsertStepDescription {
  return {
    msg: `Insert ${value}: duplicate ignored — the tree is unchanged${height === null ? '' : ` (height ${height})`}.`,
    msgKey: 'steps:tree.insertDuplicate',
    msgParams: { v: value, height },
  };
}

/**
 * One Compare-friendly step per inserted value. `tree` is the immutable
 * snapshot after the insertion and stays compatible with the Step contract.
 */
export function buildInsertSteps(
  type: BinaryEngineType | 'btree' | 'trie',
  values: Array<number | string>,
  describe: DescribeInsertStep,
): CompareTreeStep[] {
  if (type === 'trie') {
    let tree: Trie = trie.createTree();
    return values.map((value, index) => {
      const result = trie.insert(tree, String(value));
      tree = result.tree;
      const meta = result.inserted ? describe(value, null, null) : makeDuplicateMeta(value, null);
      return {
        arr: values.slice(0, index + 1),
        tree: tree.root,
        inserted: result.inserted,
        height: null,
        nodeCount: null,
        inOrder: null,
        preOrder: null,
        breadthFirst: null,
        msg: meta.msg,
        msgKey: meta.msgKey,
        msgParams: meta.msgParams,
        codeLine: 1,
        codeLines: { js: 1, python: 1, cpp: 1, java: 1, csharp: 1 },
      };
    });
  }

  if (type === 'btree') {
    let tree: BTree = bTree.createTree();
    return values.map((value, index) => {
      const numValue = Number(value);
      const result = bTree.insert(tree, numValue);
      tree = result.tree;
      const root = tree.root;
      const height = bTree.treeHeight(tree);
      const count = bTree.countKeys(root);
      const meta = result.inserted ? describe(numValue, height, count) : makeDuplicateMeta(numValue, height);
      return {
        arr: values.slice(0, index + 1),
        tree: root,
        inserted: result.inserted,
        height,
        nodeCount: count,
        inOrder: bTree.inOrder(tree),
        preOrder: null,
        breadthFirst: null,
        msg: meta.msg,
        msgKey: meta.msgKey,
        msgParams: meta.msgParams,
        codeLine: 1,
        codeLines: { js: 1, python: 1, cpp: 1, java: 1, csharp: 1 },
      };
    });
  }

  const engine = BINARY_ENGINES[type];
  if (!engine) throw new Error(`Unknown tree type: ${String(type)}`);
  let tree: BinaryTree = { root: null };
  return values.map((value, index) => {
    const numValue = Number(value);
    const result = engine.insert(tree, numValue);
    tree = result.tree;
    const root = tree.root;
    const height = treeHeight(root);
    const count = countNodes(root);
    const meta = result.inserted ? describe(numValue, height, count) : makeDuplicateMeta(numValue, height);
    return {
      arr: values.slice(0, index + 1),
      tree: root,
      inserted: result.inserted,
      height,
      nodeCount: count,
      inOrder: inOrder(root),
      preOrder: preOrder(root),
      breadthFirst: breadthFirst(root),
      msg: meta.msg,
      msgKey: meta.msgKey,
      msgParams: meta.msgParams,
      codeLine: 1,
      codeLines: { js: 1, python: 1, cpp: 1, java: 1, csharp: 1 },
    };
  });
}
