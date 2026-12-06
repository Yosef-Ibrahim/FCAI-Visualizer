// Tree engine registry: every visualizer-facing tree is a plain module of
// pure commands. No classes are instantiated anywhere in this folder.
import * as bst from './bst.js';
import * as avl from './avl.js';
import * as redBlack from './redBlack.js';
import * as bTree from './bTree.js';
import * as intervalTree from './intervalTree.js';
import * as trie from './trie.js';
import { breadthFirst, countNodes, inOrder, preOrder, treeHeight } from './common.js';

export { bst, avl, redBlack, bTree, intervalTree, trie };
export { buildHeapSteps } from './heap.js';

export const TREE_ENGINES = {
  bst,
  avl,
  'red-black': redBlack,
  btree: bTree,
  interval: intervalTree,
  trie,
};

export function engineFor(type) {
  const engine = TREE_ENGINES[type];
  if (!engine) throw new Error(`Unknown tree type: ${type}`);
  return engine;
}

/**
 * One Compare-friendly step per inserted value. `tree` is the immutable
 * snapshot after the insertion and stays compatible with the Step contract.
 */
export function buildInsertSteps(type, values, describe) {
  const engine = engineFor(type);
  let tree = type === 'trie'
    ? engine.createTree()
    : type === 'btree'
      ? engine.createTree()
      : { root: null };
  return values.map((value, index) => {
    const result = engine.insert(tree, value);
    tree = result.tree;
    const root = tree.root;
    const isBinary = type !== 'trie' && type !== 'btree';
    const height = isBinary ? treeHeight(root) : type === 'btree' ? bTree.treeHeight(tree) : null;
    const count = isBinary ? countNodes(root) : type === 'btree' ? bTree.countKeys(root) : null;
    const meta = result.inserted
      ? describe(value, height, count)
      : {
          msg: `Insert ${value}: duplicate ignored — the tree is unchanged${height === null ? '' : ` (height ${height})`}.`,
          msgKey: 'steps:tree.insertDuplicate',
          msgParams: { v: value, height },
        };
    return {
      arr: values.slice(0, index + 1),
      tree: root,
      inserted: result.inserted,
      height,
      nodeCount: count,
      inOrder: isBinary ? inOrder(root) : type === 'btree' ? bTree.inOrder(tree) : null,
      preOrder: isBinary ? preOrder(root) : null,
      breadthFirst: isBinary ? breadthFirst(root) : null,
      msg: meta.msg,
      msgKey: meta.msgKey,
      msgParams: meta.msgParams,
      codeLine: 1,
      codeLines: { js: 1, python: 1, cpp: 1, java: 1, csharp: 1 },
    };
  });
}
