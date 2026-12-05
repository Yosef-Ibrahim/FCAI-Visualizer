import { describe, it, expect } from 'vitest';
import * as bst from '../engine/bst.js';
import { postOrder } from '../engine/common.js';
import { statsFor } from './treeStats.js';

describe('tree stats traversal values', () => {
  const tree = [50, 30, 70, 20, 40, 60, 80]
    .reduce((current, value) => bst.insert(current, value).tree, bst.createTree());

  it('uses left-right-root order for postorder', () => {
    const values = statsFor('bst', tree, 'postorder').traversalValues;
    expect(values).toEqual(postOrder(tree.root));
    expect(values).toEqual([20, 40, 30, 60, 80, 70, 50]);
  });

  it('keeps the other traversal orders intact', () => {
    expect(statsFor('bst', tree, 'inorder').traversalValues).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(statsFor('bst', tree, 'preorder').traversalValues).toEqual([50, 30, 20, 40, 70, 60, 80]);
    expect(statsFor('bst', tree, 'breadth-first').traversalValues).toEqual([50, 30, 70, 20, 40, 60, 80]);
  });
});
