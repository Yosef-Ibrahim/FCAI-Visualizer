// Alignment tests: every semantic line a tree step can ask for must point
// inside both the helper listing and the full implementation listing.
import { describe, it, expect } from 'vitest';
import * as bst from './bst';
import * as avl from './avl';
import * as redBlack from './redBlack';
import * as bTree from './bTree';
import * as trie from './trie';
import * as intervalTree from './intervalTree';
import type { BinaryTree, TreeStep } from './common';
import type { BTreeStep } from './bTree';
import type { TrieStep } from './trie';
import { binaryCodeTrace, treeCodeView } from '../utils/treeCodeTrace';
import { getTreeCode, getTreeCodeLine, TREE_CODE_LANGUAGES } from '../../../algorithms/trees/treeCode';
import {
  getTreeImplementation,
  getTreeImplementationLine,
} from '../../../data/treeImplementations';
import { ADVANCED_STRUCTURE_CODE } from '../../../data/advancedStructureCode';

interface BinaryEngineLike {
  createTree: () => BinaryTree;
  insert: (tree: BinaryTree, value: number) => { tree: BinaryTree };
}

interface HelperListing {
  js: string[];
  python: string[];
  cpp: string[];
  java: string[];
  csharp: string[];
  semantic?: Record<string, Record<string, number>>;
}

interface StandaloneIntervalTreeInstance {
  insert: (start: number, end: number) => boolean;
  searchOverlaps: (start: number, end: number) => Array<{ start: number; end: number }>;
  remove: (start: number, end: number) => boolean;
}

const BINARY: ReadonlyArray<readonly [string, BinaryEngineLike]> = [
  ['bst', bst],
  ['avl', avl],
  ['rbt', redBlack],
];

function buildBinary(engine: BinaryEngineLike, values: number[]): BinaryTree {
  return values.reduce((tree, value) => engine.insert(tree, value).tree, engine.createTree());
}

function linesOf(source: string): string[] {
  return source.split('\n');
}

describe('tree code alignment', () => {
  it('keeps every mapped helper line inside its listing', () => {
    for (const [type, engine] of BINARY) {
      const tree = buildBinary(engine, [50, 30, 70, 20, 40, 60, 80]);
      const traces: Array<readonly [string, TreeStep]> = [
        ...bst.insert(tree, 55).steps.map((step) => ['insert', step] as const),
        ...bst.searchWithSteps(tree, 40).steps.map((step) => ['search', step] as const),
        ...bst.remove(tree, 30).steps.map((step) => ['delete', step] as const),
      ];
      for (const [operation, step] of traces) {
        const trace = binaryCodeTrace(type, operation, step);
        const codeMap = getTreeCode(type) as Record<string, HelperListing | undefined>;
        const helper = codeMap[trace.helper];
        expect(helper, `${type}/${operation}: helper ${trace.helper}`).toBeTruthy();
        if (!helper) continue;
        for (const lang of TREE_CODE_LANGUAGES) {
          const line = getTreeCodeLine(helper, trace.semantic, lang);
          expect(line, `${type}/${operation}/${lang}: ${trace.helper}.${trace.semantic}`)
            .toBeGreaterThanOrEqual(0);
          expect(line).toBeLessThan(helper[lang].length);
        }
      }
    }
  });

  it('keeps the implementation line of every trace inside the full source', () => {
    for (const [type, engine] of BINARY) {
      const tree = buildBinary(engine, [50, 30, 70, 20, 40, 60, 80]);
      const traces: Array<readonly [string, TreeStep]> = [
        ...bst.insert(tree, 55).steps.map((step) => ['insert', step] as const),
        ...bst.searchWithSteps(tree, 40).steps.map((step) => ['search', step] as const),
        ...bst.remove(tree, 30).steps.map((step) => ['delete', step] as const),
      ];
      for (const [operation, step] of traces) {
        const trace = binaryCodeTrace(type, operation, step);
        for (const lang of TREE_CODE_LANGUAGES) {
          const view = treeCodeView(type, lang, { mode: 'implementation', ...trace });
          expect(view.activeLine, `${type}/${operation}/${lang}: ${trace.helper}.${trace.semantic}`)
            .toBeGreaterThanOrEqual(0);
          expect(view.activeLine).toBeLessThan(linesOf(view.source).length);
        }
      }
    }
  });

  it('resolves the implementation start of every helper it offers', () => {
    for (const [type] of BINARY) {
      for (const helper of Object.keys(getTreeCode(type))) {
        for (const lang of TREE_CODE_LANGUAGES) {
          const source = getTreeImplementation(type, lang);
          const start = getTreeImplementationLine(type, helper, lang);
          expect(start, `${type}/${helper}/${lang}`).toBeGreaterThanOrEqual(0);
          expect(start).toBeLessThan(linesOf(source).length);
        }
      }
    }
  });

  it('maps every B-Tree and Trie trace onto a line inside its listing', () => {
    const bTreeInitial = bTree.createTree(3);
    const trieInitial = trie.createTree();
    const cases: Array<{ key: 'btree' | 'trie'; steps: Array<readonly [string, BTreeStep | TrieStep]> }> = [
      {
        key: 'btree',
        steps: [
          ...bTree.insert(bTreeInitial, 10).steps.map((step) => ['insert', step] as const),
          ...bTree.insert(bTree.insert(bTreeInitial, 10).tree, 20).steps.map((step) => ['insert', step] as const),
        ],
      },
      {
        key: 'trie',
        steps: [
          ...trie.insert(trieInitial, 'car').steps.map((step) => ['insert', step] as const),
        ],
      },
    ];

    for (const { key, steps } of cases) {
      const bundle = ADVANCED_STRUCTURE_CODE[key];
      for (const [, step] of steps) {
        const functionKey = step.codeTrace?.functionKey;
        const stepId = step.codeTrace?.stepId;
        expect(functionKey).toBeTruthy();
        expect(stepId).toBeTruthy();
        if (!functionKey || !stepId) continue;
        const helper = bundle.helpers[functionKey];
        expect(helper, `${key}/${stepId}: helper ${functionKey}`).toBeTruthy();
        for (const lang of TREE_CODE_LANGUAGES) {
          const line = helper.lineByStep[lang][stepId];
          expect(line, `${key}/${stepId}/${lang}`).toBeGreaterThanOrEqual(0);
          expect(line).toBeLessThan(helper.codeByLang[lang].length);
          const start = bundle.implementationLineMap[lang][functionKey];
          expect(start, `${key}/${functionKey}/${lang}`).toBeGreaterThanOrEqual(0);
          expect(start).toBeLessThan(linesOf(bundle.implementations[lang]).length);
        }
      }
    }
  });

  it('maps Interval Tree playback and all language listings to valid lines', () => {
    const bundle = ADVANCED_STRUCTURE_CODE.interval;
    for (const language of TREE_CODE_LANGUAGES) {
      const source = bundle.implementations[language];
      expect(source).toContain('IntervalTree');
      for (const helper of Object.keys(bundle.helpers)) {
        const start = bundle.implementationLineMap[language][helper];
        expect(start, `${helper}/${language}`).toBeGreaterThanOrEqual(0);
        expect(start).toBeLessThan(linesOf(source).length);
        expect(bundle.helpers[helper].codeByLang[language].length).toBeGreaterThan(1);
      }
    }

    for (const strategy of ['avl', 'red-black'] as const) {
      const tree = intervalTree.fromArray([
        [40, 50], [20, 30], [60, 70], [10, 15], [25, 45], [5, 8],
      ], strategy);
      const steps = [
        ...intervalTree.insert(tree, [1, 4], strategy).steps,
        ...intervalTree.remove(tree, [20, 30], strategy).steps,
        ...intervalTree.searchOverlaps(tree, [14, 26], 'all').steps,
      ];

      for (const step of steps) {
        expect(step.codeTrace).toBeDefined();
        if (!step.codeTrace) continue;
        const { functionKey, stepId } = step.codeTrace;
        const helper = bundle.helpers[functionKey];
        expect(helper, `${strategy}/${stepId}: ${functionKey}`).toBeTruthy();
        for (const language of TREE_CODE_LANGUAGES) {
          const line = helper.lineByStep[language][stepId];
          expect(line, `${strategy}/${stepId}/${language}`).toBeGreaterThanOrEqual(0);
          expect(line).toBeLessThan(helper.codeByLang[language].length);
        }
      }
    }
  });

  it('executes the standalone JavaScript Interval Tree implementation', () => {
    const IntervalTree = (new Function(
      `${ADVANCED_STRUCTURE_CODE.interval.implementations.js}\nreturn IntervalTree;`,
    ) as () => new () => StandaloneIntervalTreeInstance)();
    const tree = new IntervalTree();

    expect(tree.insert(10, 20)).toBe(true);
    expect(tree.insert(10, 20)).toBe(false);
    expect(tree.insert(18, 30)).toBe(true);
    expect(tree.searchOverlaps(20, 20)).toEqual([
      { start: 10, end: 20 },
      { start: 18, end: 30 },
    ]);
    expect(tree.remove(10, 20)).toBe(true);
    expect(tree.searchOverlaps(20, 20)).toEqual([{ start: 18, end: 30 }]);
  });
});
