import { describe, it, expect } from 'vitest';
import {
  breadthFirst,
  createTree,
  fromArray,
  inOrder,
  insert,
  remove,
  validateProperties,
} from './redBlack';
import { countNodes } from './common';
import type { BinaryTree, TreeStep } from './common';

function expectValid(tree: BinaryTree): void {
  const result = validateProperties(tree);
  expect(result.violations, `Red-Black violations:\n${result.violations.join('\n')}`).toEqual([]);
}

function permutations(values: number[]): number[][] {
  if (values.length < 2) return [values];
  return values.flatMap((value, index) => permutations(values.filter((_, i) => i !== index))
    .map((rest) => [value, ...rest]));
}

function shuffled(values: number[], random: () => number): number[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

describe('Red-Black engine', () => {
  it('handles root, recoloring, and all rotation orientations', () => {
    const rotationCases = [
      [30, 20, 10],
      [10, 20, 30],
      [30, 10, 20],
      [10, 30, 20],
    ];

    for (const values of rotationCases) {
      let tree = createTree();
      let steps: TreeStep[] = [];
      values.forEach((value) => {
        const result = insert(tree, value);
        tree = result.tree;
        steps = result.steps;
        expectValid(tree);
      });
      expect(tree.root?.color).toBe('black');
      expect(steps.some((step) => step.kind === 'rotate-left' || step.kind === 'rotate-right')).toBe(true);
    }

    let recolorTree = createTree();
    let recolorSteps: TreeStep[] = [];
    [10, 5, 15, 1].forEach((value) => {
      const result = insert(recolorTree, value);
      recolorTree = result.tree;
      recolorSteps = result.steps;
    });
    expectValid(recolorTree);
    expect(recolorSteps.some((step) => step.operation === 'Recolor parent and uncle')).toBe(true);
  });

  it('deletion preserves Red-Black properties through all small insertion and deletion orders', () => {
    const orders = permutations([1, 2, 3, 4, 5]);
    for (const insertionOrder of orders) {
      for (const deletionOrder of orders) {
        let tree = fromArray(insertionOrder);
        expectValid(tree);
        deletionOrder.forEach((value) => {
          tree = remove(tree, value).tree;
          expectValid(tree);
        });
        expect(tree.root).toBeNull();
        expect(countNodes(tree.root)).toBe(0);
      }
    }
  }, 120000);

  it('deletion handles missing values, duplicates, empty tree, and two-child successors', () => {
    expectValid(remove(createTree(), 99).tree);

    let tree = fromArray([20, 10, 30, 25, 40, 22]);
    const duplicate = insert(tree, 20);
    expect(duplicate.inserted).toBe(false);
    tree = duplicate.tree;
    expect(countNodes(tree.root)).toBe(6);

    const result = remove(tree, 20);
    expectValid(result.tree);
    expect(result.steps.some((step) => step.operation?.startsWith('Use successor'))).toBe(true);
    expect(inOrder(result.tree.root)).toEqual([10, 22, 25, 30, 40]);
  });

  it('operation snapshots do not change after later mutations', () => {
    const first = insert(createTree(), 10);
    const recordedRoot = first.steps.at(-1)?.tree;
    const second = insert(first.tree, 5);

    expect(recordedRoot?.value).toBe(10);
    expect(recordedRoot?.left).toBeNull();
    expect(second.steps.at(-1)?.tree?.left?.value).toBe(5);
    expect(first.tree.root?.left).toBeNull();
    expectValid(second.tree);
  });

  it('deletion history covers every mirrored sibling and child-color case', () => {
    let seed = 481516;
    const random = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    const observedCases = new Set();

    for (let run = 0; run < 300; run += 1) {
      const values = shuffled(Array.from({ length: 25 }, (_, index) => index - 12), random);
      let tree = fromArray(values);
      expectValid(tree);
      for (const value of shuffled(values, random)) {
        const result = remove(tree, value);
        tree = result.tree;
        result.steps.forEach((step) => {
          if (step.operation?.startsWith('Deletion fix:')) observedCases.add(step.operation);
        });
        expectValid(tree);
      }
    }

    [
      'Deletion fix: red sibling',
      'Deletion fix: red sibling (mirror)',
      'Deletion fix: black sibling with black children',
      'Deletion fix: black sibling with black children (mirror)',
      'Deletion fix: red near child',
      'Deletion fix: red near child (mirror)',
      'Deletion fix: red far child',
      'Deletion fix: red far child (mirror)',
    ].forEach((caseName) => expect(observedCases.has(caseName), `Missing case: ${caseName}`).toBe(true));
  }, 120000);

  it('keeps search-tree ordering and traversals after mixed insertions', () => {
    let tree = createTree();
    [7, 3, 18, 10, 22, 8, 11, 26, 2, 6, 13].forEach((value) => {
      tree = insert(tree, value).tree;
    });

    expect(inOrder(tree.root)).toEqual([2, 3, 6, 7, 8, 10, 11, 13, 18, 22, 26]);
    expect(breadthFirst(tree.root)[0]).toBe(tree.root?.value);
    expectValid(tree);
  });
});
