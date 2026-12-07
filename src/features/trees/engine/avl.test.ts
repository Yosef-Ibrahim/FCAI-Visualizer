import { describe, it, expect } from 'vitest';
import {
  balanceFactor,
  createTree,
  fromArray,
  inOrder,
  insert,
  remove,
  search,
} from './avl';
import { countNodes, treeHeight, validateAvlTree } from './common';
import type { BinaryTree, TreeStep } from './common';

const balanceFactorsOf = (tree: BinaryTree) => inOrder(tree.root).map((value) => balanceFactor(tree, value));

describe('AVL engine', () => {
  it('starts empty', () => {
    const tree = createTree();

    expect(tree.root).toBeNull();
    expect(countNodes(tree.root)).toBe(0);
    expect(inOrder(tree.root)).toEqual([]);
    expect(treeHeight(tree.root)).toBe(-1);
  });

  it('inserts values and keeps them sorted in order', () => {
    const tree = fromArray([50, 30, 70, 20, 40, 60, 80]);

    expect(countNodes(tree.root)).toBe(7);
    expect(inOrder(tree.root)).toEqual([20, 30, 40, 50, 60, 70, 80]);
  });

  it('uses height zero for leaves and does not rotate a balanced first insertion', () => {
    const first = insert(createTree(), 10);
    expect(first.tree.root?.height).toBe(0);

    const second = insert(first.tree, 5);
    expect(second.tree.root?.height).toBe(1);
    expect(second.steps.some((step) => step.kind.startsWith('rotate'))).toBe(false);
    expect(inOrder(second.tree.root)).toEqual([5, 10]);
  });

  it.each([
    { name: 'LL', values: [30, 20, 10], rotations: ['rotate-right'] },
    { name: 'RR', values: [10, 20, 30], rotations: ['rotate-left'] },
    { name: 'LR', values: [30, 10, 20], rotations: ['rotate-left', 'rotate-right'] },
    { name: 'RL', values: [10, 30, 20], rotations: ['rotate-right', 'rotate-left'] },
  ])('performs the required $name rotation for a true imbalance', ({ values, rotations }) => {
    let tree = createTree();
    let steps: TreeStep[] = [];
    values.forEach((value) => {
      const result = insert(tree, value);
      tree = result.tree;
      steps = result.steps;
    });

    expect(tree.root?.value).toBe(20);
    expect(inOrder(tree.root)).toEqual([10, 20, 30]);
    expect(steps.filter((step) => step.kind.startsWith('rotate')).map((step) => step.kind))
      .toEqual(rotations);
    for (const factor of balanceFactorsOf(tree)) {
      expect(Math.abs(factor)).toBeLessThanOrEqual(1);
    }
  });

  it('stays balanced for a sorted insert order', () => {
    let tree = createTree();
    for (let value = 1; value <= 8; value += 1) tree = insert(tree, value).tree;

    expect(countNodes(tree.root)).toBe(8);
    expect(inOrder(tree.root)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(treeHeight(tree.root)).toBeLessThanOrEqual(3);
    for (const factor of balanceFactorsOf(tree)) {
      expect(Math.abs(factor)).toBeLessThanOrEqual(1);
    }
  });

  it('stays balanced for a reversed insert order', () => {
    let tree = createTree();
    for (let value = 8; value >= 1; value -= 1) tree = insert(tree, value).tree;

    expect(inOrder(tree.root)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(treeHeight(tree.root)).toBeLessThanOrEqual(3);
    for (const factor of balanceFactorsOf(tree)) {
      expect(Math.abs(factor)).toBeLessThanOrEqual(1);
    }
  });

  it('stays balanced while values are deleted again', () => {
    let tree = fromArray([10, 20, 30, 40, 50, 25, 5]);
    [50, 10, 40].forEach((value) => {
      tree = remove(tree, value).tree;
    });

    expect(countNodes(tree.root)).toBe(4);
    expect(inOrder(tree.root)).toEqual([5, 20, 25, 30]);
    for (const factor of balanceFactorsOf(tree)) {
      expect(Math.abs(factor)).toBeLessThanOrEqual(1);
    }
    expect(validateAvlTree(tree.root)).toEqual([]);
  });

  it('ignores duplicate values', () => {
    const first = insert(createTree(), 10);
    const second = insert(first.tree, 10);

    expect(second.inserted).toBe(false);
    expect(second.steps.at(-1)?.kind).toBe('duplicate');
    expect(countNodes(second.tree.root)).toBe(1);
  });

  it('finds a stored value and rejects an unknown one', () => {
    const tree = fromArray([50, 30, 70]);

    expect(search(tree, 30)?.value).toBe(30);
    expect(search(tree, 999)).toBeNull();
  });

  it('reports the balance factor of a node', () => {
    const tree = fromArray([10, 20]);

    expect(Math.abs(balanceFactor(tree, 10))).toBeLessThanOrEqual(1);
    expect(balanceFactor(tree, 999)).toBe(0);
  });

  it('does nothing when deleting a value that is not there', () => {
    const result = remove(fromArray([50, 30]), 999);

    expect(result.deleted).toBe(false);
    expect(result.steps.at(-1)?.kind).toBe('not-found');
    expect(countNodes(result.tree.root)).toBe(2);
    expect(inOrder(result.tree.root)).toEqual([30, 50]);
  });

  it('does not mutate the input tree across insert and delete', () => {
    const tree = fromArray([30, 20, 10]);
    const snapshot = JSON.parse(JSON.stringify(tree));

    insert(tree, 40);
    remove(tree, 20);

    expect(tree).toEqual(snapshot);
  });
});
