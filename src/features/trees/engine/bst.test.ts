import { describe, it, expect } from 'vitest';
import {
  createTree,
  fromArray,
  insert,
  inspect,
  inOrder,
  preOrder,
  remove,
  search,
  searchWithSteps,
} from './bst';
import { countNodes, treeHeight, validateBinarySearchTree } from './common';

describe('BST engine', () => {
  it('starts empty', () => {
    const tree = createTree();

    expect(tree.root).toBeNull();
    expect(countNodes(tree.root)).toBe(0);
    expect(inOrder(tree.root)).toEqual([]);
  });

  it('inserts values and keeps them sorted in order', () => {
    const tree = fromArray([50, 30, 70, 20, 40, 60, 80]);

    expect(countNodes(tree.root)).toBe(7);
    expect(inOrder(tree.root)).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(preOrder(tree.root)).toEqual([50, 30, 20, 40, 70, 60, 80]);
  });

  it('keeps the binary search tree ordering property', () => {
    const tree = fromArray([50, 30, 70, 20, 40, 60, 80, 35]);
    expect(validateBinarySearchTree(tree.root)).toEqual([]);
  });

  it('ignores duplicate values without mutating the tree', () => {
    const root = insert(createTree(), 10).tree;
    const result = insert(root, 10);

    expect(result.inserted).toBe(false);
    expect(result.steps.at(-1)?.kind).toBe('duplicate');
    expect(countNodes(result.tree.root)).toBe(1);
    expect(inOrder(result.tree.root)).toEqual([10]);
  });

  it('never mutates the input tree and keeps every step snapshot immutable', () => {
    const first = insert(createTree(), 50);
    const original = JSON.parse(JSON.stringify(first.tree));
    const second = insert(first.tree, 30);

    expect(first.tree).toEqual(original);
    expect(second.tree.root?.left?.value).toBe(30);
    expect(second.steps[1].tree?.left).toBeNull();
    expect(second.steps.at(-1)?.tree?.left?.value).toBe(30);
  });

  it('finds a stored value and rejects an unknown one', () => {
    const tree = fromArray([50, 30, 70]);

    expect(search(tree, 30)?.value).toBe(30);
    expect(search(tree, 999)).toBeNull();
    expect(searchWithSteps(tree, 30).found).toBe(true);
    expect(searchWithSteps(tree, 999).found).toBe(false);
  });

  it('deletes a leaf', () => {
    const result = remove(fromArray([50, 30, 70]), 30);

    expect(result.deleted).toBe(true);
    expect(countNodes(result.tree.root)).toBe(2);
    expect(inOrder(result.tree.root)).toEqual([50, 70]);
  });

  it('deletes a node with one child', () => {
    const result = remove(fromArray([50, 30, 70, 20]), 30);

    expect(result.deleted).toBe(true);
    expect(countNodes(result.tree.root)).toBe(3);
    expect(inOrder(result.tree.root)).toEqual([20, 50, 70]);
  });

  it('deletes a node with two children by promoting its successor', () => {
    const result = remove(fromArray([50, 30, 70, 20, 40, 60, 80]), 50);

    expect(result.deleted).toBe(true);
    expect(countNodes(result.tree.root)).toBe(6);
    expect(inOrder(result.tree.root)).toEqual([20, 30, 40, 60, 70, 80]);
    expect(result.steps.some((step) => step.kind === 'successor')).toBe(true);
  });

  it('empties the tree when the only node is deleted', () => {
    const result = remove(fromArray([10]), 10);

    expect(result.deleted).toBe(true);
    expect(result.tree.root).toBeNull();
    expect(countNodes(result.tree.root)).toBe(0);
  });

  it('does nothing when deleting a value that is not there', () => {
    const result = remove(fromArray([50, 30]), 999);

    expect(result.deleted).toBe(false);
    expect(result.steps.at(-1)?.kind).toBe('not-found');
    expect(countNodes(result.tree.root)).toBe(2);
    expect(inOrder(result.tree.root)).toEqual([30, 50]);
  });

  it('emits narrated steps with stable kinds and message keys', () => {
    const result = insert(createTree(), 10);

    expect(result.steps.map((step) => step.kind)).toEqual(['insert-start', 'insert-root', 'done']);
    expect(result.steps.every((step) => step.msgKey && step.msg)).toBe(true);
    expect(result.steps[0].tree).toBeNull();
    expect(result.steps.at(-1)?.tree?.value).toBe(10);
    expect(treeHeight(result.tree.root)).toBe(0);
  });

  it('reports the inspected structure', () => {
    const report = inspect(fromArray([2, 1, 3]));

    expect(report).toMatchObject({ count: 3, height: 1, inOrder: [1, 2, 3], valid: true });
  });

  it('rejects non-finite values', () => {
    expect(() => insert(createTree(), Number.NaN)).toThrow(/finite numbers/i);
    expect(() => insert(createTree(), Infinity)).toThrow(/finite numbers/i);
  });
});
