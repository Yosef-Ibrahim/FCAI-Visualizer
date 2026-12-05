import { describe, it, expect } from 'vitest';
import { binaryCodeTrace, helperOptions, legacyTreeType, treeCodeView } from './treeCodeTrace.js';
import { TREE_CODE_LANGUAGES } from '../../../algorithms/trees/treeCode.js';

const STORE_TYPE = 'red-black';
const LEGACY_TYPE = 'rbt';

describe('red-black legacy type mapping', () => {
  it('maps the store type to the legacy code-layer key', () => {
    expect(legacyTreeType(STORE_TYPE)).toBe(LEGACY_TYPE);
    expect(legacyTreeType('bst')).toBe('bst');
    expect(legacyTreeType('avl')).toBe('avl');
  });

  it('traces red-black insert semantics instead of BST ones', () => {
    expect(binaryCodeTrace(STORE_TYPE, 'insert', { kind: 'insert-root' }).semantic).toBe('blackRoot');
    expect(binaryCodeTrace(STORE_TYPE, 'insert', { kind: 'insert' }).semantic).toBe('red');
    expect(binaryCodeTrace(STORE_TYPE, 'insert', { kind: 'balance' }).helper).toBe('fixAfterInsert');
    expect(binaryCodeTrace(STORE_TYPE, 'delete', { kind: 'recolor' }).helper).toBe('fixAfterDelete');
  });

  it('offers the red-black helpers', () => {
    const options = helperOptions(STORE_TYPE);
    expect(options).toEqual(helperOptions(LEGACY_TYPE));
    expect(options).toContain('fixAfterInsert');
    expect(options).toContain('fixAfterDelete');
  });

  it('renders the red-black full implementation in every language', () => {
    for (const lang of TREE_CODE_LANGUAGES) {
      const view = treeCodeView(STORE_TYPE, lang, {
        mode: 'implementation',
        helper: 'insert',
        semantic: 'start',
      });
      expect(view.source.length).toBeGreaterThan(0);
      expect(view.source).toContain('RedBlack');
      expect(view.activeLine).toBeGreaterThanOrEqual(0);
    }
  });

  it('renders the red-black helper listing in visualizer mode', () => {
    const view = treeCodeView(STORE_TYPE, 'js', {
      mode: 'visualizer',
      helper: 'fixAfterInsert',
      semantic: 'balance',
    });
    expect(view.source.length).toBeGreaterThan(0);
    expect(view.activeLine).toBeGreaterThanOrEqual(0);
  });
});
