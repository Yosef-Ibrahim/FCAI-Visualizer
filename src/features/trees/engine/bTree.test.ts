import { describe, expect, it } from 'vitest';
import {
  BTREE_MAX_KEYS,
  BTREE_MAX_ORDER,
  BTREE_MIN_KEYS,
  BTREE_MIN_ORDER,
  BTREE_ORDER,
  countKeys,
  createTree,
  fromArray,
  getBTreeLimits,
  inOrder,
  insert,
  remove,
  search,
  treeHeight,
} from './bTree';
import type { BTree, BTreeNode } from './bTree';

function getInOrder(node: BTreeNode | null, values: number[] = []): number[] {
  if (!node) return values;
  node.keys.forEach((key, index) => {
    if (node.children.length) getInOrder(node.children[index], values);
    values.push(key);
  });
  if (node.children.length) getInOrder(node.children[node.keys.length], values);
  return values;
}

function expectValidTree(tree: BTree): void {
  if (!tree.root) return;
  const { maxKeys, minKeys } = getBTreeLimits(tree.order);
  let leafDepth: number | null = null;

  function visit(node: BTreeNode, depth: number, min = -Infinity, max = Infinity, isRoot = false): void {
    expect(node.keys.length).toBeLessThanOrEqual(maxKeys);
    if (!isRoot) expect(node.keys.length).toBeGreaterThanOrEqual(minKeys);
    expect(node.keys).toEqual([...node.keys].sort((a: number, b: number) => a - b));
    node.keys.forEach((key) => {
      expect(key).toBeGreaterThan(min);
      expect(key).toBeLessThan(max);
    });

    if (node.children.length === 0) {
      if (leafDepth === null) leafDepth = depth;
      expect(depth).toBe(leafDepth);
      return;
    }

    expect(node.children).toHaveLength(node.keys.length + 1);
    node.children.forEach((child, index) => {
      visit(
        child,
        depth + 1,
        index === 0 ? min : node.keys[index - 1],
        index === node.keys.length ? max : node.keys[index],
      );
    });
  }

  visit(tree.root, 0, -Infinity, Infinity, true);
}

describe('B-Tree engine (Ord = 3)', () => {
  it('uses Ord as maximum child count, with at most two keys per stable node', () => {
    expect(BTREE_ORDER).toBe(3);
    expect(BTREE_MAX_KEYS).toBe(2);
    expect(BTREE_MIN_KEYS).toBe(1);
  });

  it('validates the supported order range and derives limits from the configured order', () => {
    expect(() => createTree(2)).toThrow(/order must be an integer/i);
    expect(() => createTree(BTREE_MAX_ORDER + 1)).toThrow(/order must be an integer/i);

    for (let order = BTREE_MIN_ORDER; order <= BTREE_MAX_ORDER; order += 1) {
      const tree = createTree(order);
      expect(tree.order).toBe(order);
      expect(getBTreeLimits(order).maxKeys).toBe(order - 1);
      expect(getBTreeLimits(order).minKeys).toBe(Math.floor((order - 1) / 2));
    }
  });

  it('inserts into a leaf, searches for present and absent keys, and rejects duplicates', () => {
    let tree = createTree();
    const firstInsert = insert(tree, 8);
    tree = firstInsert.tree;
    expect(firstInsert.inserted).toBe(true);
    expect(firstInsert.steps.every((step) => step.codeTrace?.stepId)).toBe(true);

    tree = insert(tree, 3).tree;
    expect(tree.root?.keys).toEqual([3, 8]);
    expect(search(tree, 3).found).toBe(true);
    expect(search(tree, 7).found).toBe(false);

    const duplicate = insert(tree, 3);
    expect(duplicate.inserted).toBe(false);
    expect(duplicate.steps.at(-1)?.kind).toBe('duplicate');
    expect(getInOrder(tree.root)).toEqual([3, 8]);
  });

  it('validates keys as safe integers', () => {
    const tree = createTree();
    expect(() => insert(tree, 1.5)).toThrow(/safe integers/i);
    expect(() => search(tree, Number.NaN)).toThrow(/safe integers/i);
    expect(() => remove(tree, Number.MAX_SAFE_INTEGER + 1)).toThrow(/safe integers/i);
  });

  it('preserves ordering and invariants for ascending, descending, and negative keys', () => {
    for (const values of [
      [-9, -6, -3, 0, 3, 6, 9],
      [9, 6, 3, 0, -3, -6, -9],
    ]) {
      let tree = createTree();
      values.forEach((value) => {
        const result = insert(tree, value);
        expect(result.inserted).toBe(true);
        tree = result.tree;
        expectValidTree(tree);
      });

      expect(getInOrder(tree.root)).toEqual([...values].sort((a: number, b: number) => a - b));
      values.forEach((value) => expect(search(tree, value).found).toBe(true));
      [...values].forEach((value) => {
        const result = remove(tree, value);
        expect(result.deleted).toBe(true);
        tree = result.tree;
        expectValidTree(tree);
      });
      expect(tree.root).toBeNull();
      expect(treeHeight(tree)).toBe(0);
    }
  });

  it('splits a full leaf and promotes its middle key to a new root', () => {
    let tree = createTree();
    [1, 5].forEach((value) => {
      tree = insert(tree, value).tree;
    });
    const result = insert(tree, 0);
    tree = result.tree;

    expect(tree.root?.keys).toEqual([1]);
    expect(tree.root?.children.map((child) => child.keys)).toEqual([[0], [5]]);
    expect(treeHeight(tree)).toBe(2);
    expect(result.steps.some((step) => step.kind === 'split')).toBe(true);
    expect(result.steps.some((step) => step.kind === 'root-split')).toBe(true);
    expectValidTree(tree);
  });

  it('propagates consecutive splits and splits the root as in the C++ example', () => {
    let tree = createTree();
    [1, 5, 0, 4, 3, 2, 6].forEach((value) => {
      tree = insert(tree, value).tree;
    });
    const result = insert(tree, 7);
    tree = result.tree;

    expect(tree.root?.keys).toEqual([4]);
    expect(tree.root?.children.map((child) => child.keys)).toEqual([[1], [6]]);
    expect(tree.root?.children[0].children.map((child) => child.keys)).toEqual([[0], [2, 3]]);
    expect(tree.root?.children[1].children.map((child) => child.keys)).toEqual([[5], [7]]);
    expect(treeHeight(tree)).toBe(3);
    expect(result.steps.some((step) => step.kind === 'promote')).toBe(true);
    expect(result.steps.some((step) => step.kind === 'root-split')).toBe(true);
    expectValidTree(tree);
  });

  it('replaces an internal key with its predecessor and deletes it from the leaf', () => {
    let tree = fromArray([1, 5, 0, 4, 3, 2]);
    const result = remove(tree, 4);
    tree = result.tree;

    expect(result.deleted).toBe(true);
    expect(result.steps.some((step) => step.kind === 'predecessor')).toBe(true);
    expect(tree.root?.keys).toEqual([1, 3]);
    expect(getInOrder(tree.root)).toEqual([0, 1, 2, 3, 5]);
    expectValidTree(tree);
  });

  it('merges nodes and shrinks the root after cascading underflow', () => {
    let tree = fromArray([1, 5, 0, 4, 3, 2, 6, 7]);
    const result = remove(tree, 7);
    tree = result.tree;

    expect(result.deleted).toBe(true);
    expect(result.steps.filter((step) => step.kind === 'merge')).toHaveLength(2);
    expect(result.steps.some((step) => step.kind === 'root-shrink')).toBe(true);
    expect(tree.root?.keys).toEqual([1, 4]);
    expect(tree.root?.children.map((child) => child.keys)).toEqual([[0], [2, 3], [5, 6]]);
    expect(treeHeight(tree)).toBe(2);
    expectValidTree(tree);
  });

  it('keeps the predecessor in the merged leaf and removes it from the root after deletion', () => {
    let tree = fromArray([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 5);
    const result = remove(tree, 30);
    tree = result.tree;

    expect(result.deleted).toBe(true);
    expect(tree.root?.keys).toEqual([60]);
    expect(tree.root?.children.map((child) => child.keys)).toEqual([
      [10, 20, 40, 50],
      [70, 80, 90, 100],
    ]);
    expect(getInOrder(tree.root)).toEqual([10, 20, 40, 50, 60, 70, 80, 90, 100]);
    expectValidTree(tree);

    const finalSnapshot = result.steps.at(-1)?.snapshot;
    expect(finalSnapshot?.keys).toEqual([60]);
    expect(finalSnapshot?.children[0].keys).toEqual([10, 20, 40, 50]);
    expect(finalSnapshot?.children[0].keys.filter((key) => key === 20)).toHaveLength(1);
  });

  it('borrows from the right sibling and reports missing-key searches and deletes', () => {
    let tree = fromArray([1, 5, 0, 4, 3, 2, 6, 7]);
    tree = remove(tree, 7).tree;
    const result = remove(tree, 0);
    tree = result.tree;

    expect(result.steps.some((step) => step.operation === 'borrow-right')).toBe(true);
    expect(tree.root?.keys).toEqual([2, 4]);
    expect(tree.root?.children.map((child) => child.keys)).toEqual([[1], [3], [5, 6]]);
    expect(search(tree, 99).found).toBe(false);
    expect(remove(tree, 99).deleted).toBe(false);
    expectValidTree(tree);
  });

  it('borrows from the left sibling when the right sibling cannot lend', () => {
    let tree = fromArray([6, 2, 7, 1]);
    const result = remove(tree, 7);
    tree = result.tree;

    expect(result.steps.some((step) => step.operation === 'borrow-left')).toBe(true);
    expectValidTree(tree);
    expect(getInOrder(tree.root)).toEqual([1, 2, 6]);
  });

  it('deletes the last key and supports an empty tree', () => {
    let tree = createTree();
    expect(search(tree, 1).steps.at(-1)?.kind).toBe('not-found');
    expect(remove(tree, 1).deleted).toBe(false);

    tree = insert(tree, 1).tree;
    const result = remove(tree, 1);
    expect(result.deleted).toBe(true);
    expect(result.tree.root).toBeNull();
    expect(result.steps.some((step) => step.kind === 'root-shrink')).toBe(true);
  });

  it('preserves B-Tree invariants through deterministic mixed operations', () => {
    let tree = createTree();
    const expected = new Set<number>();
    let seed = 0x51f15e;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };

    for (let operation = 0; operation < 500; operation += 1) {
      const value = random() % 80;
      if (random() % 3 === 0) {
        const result = remove(tree, value);
        expect(result.deleted).toBe(expected.delete(value));
        tree = result.tree;
      } else {
        const existed = expected.has(value);
        const result = insert(tree, value);
        expect(result.inserted).toBe(!existed);
        expected.add(value);
        tree = result.tree;
      }

      expectValidTree(tree);
      expect(getInOrder(tree.root)).toEqual([...expected].sort((a: number, b: number) => a - b));
      const searched = random() % 80;
      expect(search(tree, searched).found).toBe(expected.has(searched));
      expect(countKeys(tree.root)).toBe(expected.size);
    }
  });

  it('preserves B-Tree invariants across every supported order', () => {
    for (let order = BTREE_MIN_ORDER; order <= BTREE_MAX_ORDER; order += 1) {
      let tree = createTree(order);
      const values = Array.from({ length: 90 }, (_, index) => (index * 37) % 97);
      values.forEach((value) => {
        tree = insert(tree, value).tree;
        expectValidTree(tree);
      });
      values.filter((_, index) => index % 2 === 0).forEach((value) => {
        tree = remove(tree, value).tree;
        expectValidTree(tree);
      });
      expect(inOrder(tree)).not.toEqual([]);
    }
  });
});
