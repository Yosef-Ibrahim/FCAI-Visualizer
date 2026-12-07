// Maps a binary-tree engine step to the legacy helper/semantic pair used by
// `src/algorithms/trees/treeCode.js`. Kept framework-free so it can be tested.
import { getTreeCode, getTreeCodeLine } from '../../../algorithms/trees/treeCode';
import {
  getTreeImplementation,
  getTreeImplementationLine,
} from '../../../data/treeImplementations';
import { lineRangeEnd, splitLines } from '../../../data/listingFragments';

const ROTATION_HELPERS: Readonly<Record<string, string>> = Object.freeze({
  'rotate-left': 'rotateLeft',
  'rotate-right': 'rotateRight',
});

const FIXUP_KINDS = new Set(['balance', 'imbalance', 'recolor', 'repair']);

// The store/route type is 'red-black'; the legacy code layer is keyed on 'rbt'.
// Map at this boundary instead of renaming the public type.
const LEGACY_TYPES: Readonly<Record<string, string>> = Object.freeze({ 'red-black': 'rbt' });

export interface BinaryCodeTraceResult {
  helper: string;
  semantic: string;
}

export interface TreeCodeViewOptions {
  mode: string;
  helper: string;
  semantic: string;
}

export interface TreeCodeViewResult {
  source: string;
  activeLine: number;
}

interface TreeCodeHelperEntry {
  js: string[];
  python?: string[];
  cpp?: string[];
  java?: string[];
  csharp?: string[];
  semantic?: Record<string, Record<string, number>>;
  [key: string]: unknown;
}

export function legacyTreeType(type: string): string {
  return LEGACY_TYPES[type] ?? type;
}

export function binaryCodeTrace(
  type: string,
  operation: string,
  step: { kind?: string } | null | undefined,
): BinaryCodeTraceResult {
  const legacy = legacyTreeType(type);
  const kind = step?.kind ?? '';
  if (ROTATION_HELPERS[kind]) {
    return { helper: ROTATION_HELPERS[kind], semantic: 'rotate' };
  }
  if (FIXUP_KINDS.has(kind)) {
    const helper = legacy === 'rbt'
      ? (operation === 'delete' ? 'fixAfterDelete' : 'fixAfterInsert')
      : 'insert';
    return { helper, semantic: 'balance' };
  }

  const deleting = operation === 'delete';
  const ordered = operation === 'predecessor' || operation === 'successor';

  if (ordered) {
    if (kind === 'neighbour-start') return { helper: 'search', semantic: 'start' };
    if (kind === 'found' || kind === 'not-found') return { helper: 'search', semantic: 'done' };
    return { helper: 'search', semantic: 'compare' };
  }

  if (kind === 'search-start') return { helper: 'search', semantic: 'start' };
  if (kind === 'found') {
    return { helper: deleting ? 'delete' : 'search', semantic: deleting ? 'successor' : 'done' };
  }
  if (kind === 'not-found' || kind === 'empty') {
    return { helper: deleting ? 'delete' : 'search', semantic: 'done' };
  }

  if (deleting) {
    if (kind === 'successor') return { helper: 'delete', semantic: 'successor' };
    if (kind === 'delete-leaf' || kind === 'delete-bypass' || kind === 'delete') {
      return { helper: 'delete', semantic: 'remove' };
    }
    if (kind === 'done') return { helper: 'delete', semantic: 'done' };
    return { helper: 'delete', semantic: 'compare' };
  }

  if (kind === 'insert-root') {
    return { helper: 'insert', semantic: legacy === 'rbt' ? 'blackRoot' : 'root' };
  }
  if (kind === 'insert') {
    return { helper: 'insert', semantic: legacy === 'rbt' ? 'red' : 'attach' };
  }
  if (kind === 'done' || kind === 'insert-start') {
    return { helper: 'insert', semantic: kind === 'done' ? 'done' : 'start' };
  }
  return { helper: 'insert', semantic: 'compare' };
}

export function treeCodeView(
  type: string,
  lang: string,
  { mode, helper, semantic }: TreeCodeViewOptions,
): TreeCodeViewResult {
  const legacy = legacyTreeType(type);
  const tree = getTreeCode(legacy) as Record<string, TreeCodeHelperEntry | undefined>;
  const selected = tree[helper] ?? tree.insert;
  const offset = getTreeCodeLine(selected, semantic, lang);
  if (mode === 'implementation') {
    const source = getTreeImplementation(legacy, lang);
    const lines = splitLines(source);
    const start = getTreeImplementationLine(legacy, helper, lang);
    if (start < 0 || offset < 0) return { source, activeLine: -1 };
    const end = lineRangeEnd(lines, start, lang);
    return { source, activeLine: Math.min(start + offset, end) };
  }
  const langLines = selected?.[lang];
  const lines = Array.isArray(langLines) ? (langLines as string[]) : (selected?.js ?? []);
  return {
    source: lines.join('\n'),
    activeLine: offset,
  };
}

export function helperOptions(type: string): string[] {
  return Object.keys(getTreeCode(legacyTreeType(type)));
}
