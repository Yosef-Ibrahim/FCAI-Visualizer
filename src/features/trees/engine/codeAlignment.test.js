// Alignment tests: every semantic line a tree step can ask for must point
// inside both the helper listing and the full implementation listing.
import { describe, it, expect } from 'vitest';
import * as bst from './bst.js';
import * as avl from './avl.js';
import * as redBlack from './redBlack.js';
import * as bTree from './bTree.js';
import * as trie from './trie.js';
import { binaryCodeTrace, treeCodeView } from '../utils/treeCodeTrace.js';
import { getTreeCode, getTreeCodeLine, TREE_CODE_LANGUAGES } from '../../../algorithms/trees/treeCode.js';
import {
  getTreeImplementation,
  getTreeImplementationLine,
} from '../../../data/treeImplementations.js';
import { ADVANCED_STRUCTURE_CODE } from '../../../data/advancedStructureCode.js';

const BINARY = [
  ['bst', bst],
  ['avl', avl],
  ['rbt', redBlack],
];

function buildBinary(engine, values) {
  return values.reduce((tree, value) => engine.insert(tree, value).tree, engine.createTree());
}

function linesOf(source) {
  return source.split('\n');
}

describe('tree code alignment', () => {
  it('keeps every mapped helper line inside its listing', () => {
    for (const [type, engine] of BINARY) {
      const tree = buildBinary(engine, [50, 30, 70, 20, 40, 60, 80]);
      const traces = [
        ...bst.insert(tree, 55).steps.map((step) => ['insert', step]),
        ...bst.searchWithSteps(tree, 40).steps.map((step) => ['search', step]),
        ...bst.remove(tree, 30).steps.map((step) => ['delete', step]),
      ];
      for (const [operation, step] of traces) {
        const trace = binaryCodeTrace(type, operation, step);
        const helper = getTreeCode(type)[trace.helper];
        expect(helper, `${type}/${operation}: helper ${trace.helper}`).toBeTruthy();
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
      const traces = [
        ...bst.insert(tree, 55).steps.map((step) => ['insert', step]),
        ...bst.searchWithSteps(tree, 40).steps.map((step) => ['search', step]),
        ...bst.remove(tree, 30).steps.map((step) => ['delete', step]),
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
    const engines = {
      btree: {
        key: 'btree',
        tree: bTree.createTree(3),
        steps: (tree) => [
          ...bTree.insert(tree, 10).steps.map((step) => ['insert', step]),
          ...bTree.insert(bTree.insert(tree, 10).tree, 20).steps.map((step) => ['insert', step]),
        ],
      },
      trie: {
        key: 'trie',
        tree: trie.createTree(),
        steps: (tree) => [
          ...trie.insert(tree, 'car').steps.map((step) => ['insert', step]),
        ],
      },
    };

    for (const { key, tree, steps } of Object.values(engines)) {
      const bundle = ADVANCED_STRUCTURE_CODE[key];
      for (const [, step] of steps(tree)) {
        const functionKey = step.codeTrace?.functionKey;
        const stepId = step.codeTrace?.stepId;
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
});
