import { describe, it, expect } from 'vitest';
import * as bst from './bst';
import * as avl from './avl';
import * as redBlack from './redBlack';
import type { BinaryTree } from './common';

const VALUES = [50, 30, 70, 20, 40, 60, 80];

interface BinaryEngineLike {
  createTree: () => BinaryTree;
  insert: (tree: BinaryTree, value: number) => { tree: BinaryTree };
}

function build(engine: BinaryEngineLike): BinaryTree {
  return VALUES.reduce((tree, value) => engine.insert(tree, value).tree, engine.createTree());
}

describe('ordered neighbour searches', () => {
  const tree = build(bst);

  it('returns the in-order predecessor and successor', () => {
    expect(bst.predecessorWithSteps(tree, 40)).toMatchObject({ found: true, value: 30, reason: null });
    expect(bst.successorWithSteps(tree, 40)).toMatchObject({ found: true, value: 50, reason: null });
    expect(bst.predecessorWithSteps(tree, 70).value).toBe(60);
    expect(bst.successorWithSteps(tree, 70).value).toBe(80);
  });

  it('reports the ends of the sequence without failing', () => {
    expect(bst.predecessorWithSteps(tree, 20)).toMatchObject({ found: false, value: null, reason: 'none' });
    expect(bst.successorWithSteps(tree, 80)).toMatchObject({ found: false, value: null, reason: 'none' });
    expect(bst.predecessorWithSteps(tree, 20).steps.at(-1)?.msgKey).toBe('trees:steps.predecessorNone');
    expect(bst.successorWithSteps(tree, 80).steps.at(-1)?.msgKey).toBe('trees:steps.successorNone');
  });

  it('treats a value that is not in the tree as not found', () => {
    const result = bst.predecessorWithSteps(tree, 35);
    expect(result).toMatchObject({ found: false, value: null, reason: 'absent' });
    expect(result.steps.at(-1)?.msgKey).toBe('trees:steps.searchNotFound');
    expect(bst.successorWithSteps(tree, 35).reason).toBe('absent');
  });

  it('highlights the search path and the result node', () => {
    const result = bst.successorWithSteps(tree, 40);
    expect(result.steps.every((step) => typeof step.msgKey === 'string')).toBe(true);
    expect(result.steps.at(-2)?.roles.path).toEqual([50, 30, 40]);
    expect(result.steps.at(-1)?.roles).toMatchObject({ current: 50, target: 40, path: [50, 30, 40] });
  });

  it('never mutates the input tree', () => {
    const before = JSON.stringify(tree);
    bst.predecessorWithSteps(tree, 40);
    bst.successorWithSteps(tree, 999);
    expect(JSON.stringify(tree)).toBe(before);
  });

  it('is available on every binary engine', () => {
    for (const engine of [bst, avl, redBlack]) {
      const engineTree = build(engine);
      expect(engine.predecessorWithSteps(engineTree, 40).value).toBe(30);
      expect(engine.successorWithSteps(engineTree, 40).value).toBe(50);
    }
  });

  it('handles an empty tree', () => {
    const result = bst.successorWithSteps(bst.createTree(), 10);
    expect(result).toMatchObject({ found: false, reason: 'absent' });
    expect(result.steps.length).toBe(2);
  });
});
