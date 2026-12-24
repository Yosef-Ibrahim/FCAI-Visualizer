import { describe, expect, it } from 'vitest';
import { ADVANCED_STRUCTURE_CODE } from './advancedStructureCode';
import type { AdvancedStructureKey } from './advancedStructureCode';
import { getTreeImplementation, TREE_IMPLEMENTATION_LANGUAGES } from './treeImplementations';
import type { TreeType } from './treeImplementations';
import type { ListingLanguage } from './listingFragments';
import { getTreeCode, TREE_CODE_LANGUAGES } from '../algorithms/trees/treeCode';

const LANGUAGES: readonly ListingLanguage[] = ['js', 'python', 'cpp', 'csharp', 'java'];
const TARGETS: readonly AdvancedStructureKey[] = [
  'btree',
  'trie',
  'suffixTrie',
  'suffixTree',
  'suffixArray',
  'interval',
  'rangeTree',
  'kdTree',
  'disjointSets',
  'bloomFilter',
  'segmentTree',
];
const TREE_TARGETS: readonly TreeType[] = ['bst', 'avl', 'rbt'];

interface TreeHelperEntry {
  js: string[];
  python: string[];
  cpp: string[];
  csharp: string[];
  java: string[];
  semantic: Record<string, Record<ListingLanguage, number>>;
}

interface DynamicBTreeNode {
  keys: number[];
  children: DynamicBTreeNode[];
}

interface DynamicBTreeInstance {
  root: DynamicBTreeNode;
  insert(value: number): void;
  delete(value: number): boolean;
  traverse(): number[];
}

type DynamicBTreeCtor = new (order: number) => DynamicBTreeInstance;

describe('advanced structure code bundles', () => {
  it('covers every requested structure with full implementations in five languages', () => {
    for (const structure of TREE_TARGETS) {
      for (const language of TREE_IMPLEMENTATION_LANGUAGES) {
        expect(getTreeImplementation(structure, language).trim().length).toBeGreaterThan(0);
      }
    }
    for (const structure of TARGETS) {
      for (const language of LANGUAGES) {
        expect(ADVANCED_STRUCTURE_CODE[structure].implementations[language].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('covers the React visualizers in all five languages', () => {
    expect(Object.keys(ADVANCED_STRUCTURE_CODE).sort()).toEqual([...TARGETS].sort());
    for (const structure of TARGETS) {
      const bundle = ADVANCED_STRUCTURE_CODE[structure];
      for (const language of LANGUAGES) {
        expect(bundle.implementations[language].trim().length).toBeGreaterThan(0);
      }
      expect(Object.keys(bundle.helpers)).toContain(bundle.defaultHelper);
    }
  });

  it('provides mapped five-language helpers for the three shared tree visualizers', () => {
    expect([...TREE_CODE_LANGUAGES].sort()).toEqual([...LANGUAGES].sort());
    for (const structure of TREE_TARGETS) {
      const helpers = Object.values(getTreeCode(structure)) as TreeHelperEntry[];
      for (const helper of helpers) {
        for (const language of LANGUAGES) {
          expect(helper[language].length).toBeGreaterThan(0);
          for (const mappedLine of Object.values(helper.semantic)) {
            expect(mappedLine[language]).toBeGreaterThanOrEqual(0);
            expect(mappedLine[language]).toBeLessThan(helper[language].length);
          }
        }
      }
    }
  });

  it('maps every supported animation step to a line in each language helper', () => {
    for (const structure of TARGETS) {
      const bundle = ADVANCED_STRUCTURE_CODE[structure];
      for (const helper of Object.values(bundle.helpers)) {
        for (const language of LANGUAGES) {
          expect(helper.codeByLang[language].length).toBeGreaterThan(0);
          const lines = helper.codeByLang[language];
          for (const line of Object.values(helper.lineByStep[language])) {
            expect(line).toBeGreaterThanOrEqual(0);
            expect(line).toBeLessThan(lines.length);
          }
        }
      }
    }
  });

  it('deletes B-Tree keys by predecessor replacement and sibling repair', () => {
    const source = ADVANCED_STRUCTURE_CODE.btree.implementations.js;
    expect(source).toContain('predecessor(node.children[i])');
    expect(source).toContain('fixChild(node, i)');
    expect(source).not.toContain('remaining.forEach');

    const values = [10, 20, 5, 6, 12, 30, 7, 17, 3, 2, 1, 25, 40, 50, 45];
    const BTree = new Function(`${source}; return BTree;`)() as DynamicBTreeCtor;
    for (let order = 3; order <= 10; order++) {
      const tree = new BTree(order);
      const remaining = [...values];
      values.forEach((value) => tree.insert(value));
      for (const value of [10, 6, 1, 20, 45, 2, 5, 12, 7, 3, 17, 25, 30, 40, 50]) {
        expect(tree.delete(value)).toBe(true);
        remaining.splice(remaining.indexOf(value), 1);
        expect(tree.traverse()).toEqual([...remaining].sort((a, b) => a - b));
        const leafDepths = new Set<number>();
        const checkNode = (node: DynamicBTreeNode, depth: number, isRoot = false): void => {
          expect(node.keys.length).toBeLessThanOrEqual(order - 1);
          if (!isRoot) expect(node.keys.length).toBeGreaterThanOrEqual(Math.floor((order - 1) / 2));
          expect(node.keys).toEqual([...node.keys].sort((a, b) => a - b));
          if (!node.children.length) { leafDepths.add(depth); return; }
          expect(node.children).toHaveLength(node.keys.length + 1);
          node.children.forEach((child) => checkNode(child, depth + 1));
        };
        checkNode(tree.root, 0, true);
        expect(leafDepths.size).toBe(1);
      }
      expect(tree.traverse()).toEqual([]);
    }
  });
});
