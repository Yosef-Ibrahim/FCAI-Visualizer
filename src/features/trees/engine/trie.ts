// Functional trie engine: children are plain objects keyed by character.
// Tree value: { root, nextId, words }.
import { insertStep } from './common';
import type { TreeStep } from './common';

export interface TrieNode {
  id: string;
  character: string;
  prefix: string;
  terminal: boolean;
  children: Record<string, TrieNode>;
}

export interface Trie {
  root: TrieNode;
  nextId: number;
  words: string[];
}

export interface TrieSnapshotNode {
  id: string;
  character: string;
  prefix: string;
  terminal: boolean;
  depth: number;
}

export interface TrieSnapshotEdge {
  id: string;
  fromId: string;
  toId: string;
}

export interface TrieSnapshot {
  nodes: TrieSnapshotNode[];
  edges: TrieSnapshotEdge[];
  words: string[];
  alphabet: string[];
  alphabetSize: number;
}

export type TrieStep = TreeStep<TrieSnapshot>;

export interface TrieInsertResult {
  tree: Trie;
  steps: TrieStep[];
  inserted: boolean;
}

export interface TrieSearchResult {
  found: boolean;
  steps: TrieStep[];
}

export interface TrieRemoveResult {
  tree: Trie;
  steps: TrieStep[];
  deleted: boolean;
}

interface TrieStepDetails {
  operation?: string;
  currentNodeId?: string;
  activeEdgeId?: string | null;
  focusPath?: string[];
  character?: string;
  prefix?: string;
}

function validateWord(word: string, allowEmpty = false): void {
  if (typeof word !== 'string' || (!allowEmpty && word.length === 0) || /\s/u.test(word)) {
    throw new TypeError('Trie words must be non-empty strings without whitespace.');
  }
}

export function createTree(): Trie {
  return {
    root: { id: 'root', character: '', prefix: '', terminal: false, children: {} },
    nextId: 1,
    words: [],
  };
}

function cloneNode(node: TrieNode): TrieNode {
  const children: Record<string, TrieNode> = {};
  Object.keys(node.children).forEach((character) => {
    children[character] = cloneNode(node.children[String(character)]);
  });
  return {
    id: node.id,
    character: node.character,
    prefix: node.prefix,
    terminal: node.terminal,
    children,
  };
}

export function cloneTree(tree: Trie): Trie {
  return { root: cloneNode(tree.root), nextId: tree.nextId, words: [...tree.words] };
}

function childKeys(node: TrieNode): string[] {
  return Object.keys(node.children).sort((a, b) => a.localeCompare(b));
}

export function getSnapshot(tree: Trie): TrieSnapshot {
  const nodes: TrieSnapshotNode[] = [];
  const edges: TrieSnapshotEdge[] = [];
  const walk = (node: TrieNode, depth: number): void => {
    nodes.push({
      id: node.id,
      character: node.character,
      prefix: node.prefix,
      terminal: node.terminal,
      depth,
    });
    childKeys(node).forEach((character) => {
      const child = node.children[String(character)];
      edges.push({ id: `${node.id}:${child.id}`, fromId: node.id, toId: child.id });
      walk(child, depth + 1);
    });
  };
  walk(tree.root, 0);
  const alphabet = [...new Set(nodes.map((node) => node.character).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  return {
    nodes,
    edges,
    words: [...tree.words],
    alphabet,
    alphabetSize: alphabet.length,
  };
}

const MESSAGES = {
  start: (word: string, _details: TrieStepDetails) => `Start inserting “${word}” from the root.`,
  create: (_word: string, details: TrieStepDetails) => `Create a node for “${details.character ?? ''}” to extend the prefix “${details.prefix ?? ''}”.`,
  follow: (_word: string, details: TrieStepDetails) => `The “${details.character ?? ''}” edge already exists; follow it to “${details.prefix ?? ''}”.`,
  markEnd: (word: string, _details: TrieStepDetails) => `Mark “${word}” as a complete word.`,
  duplicate: (word: string, _details: TrieStepDetails) => `“${word}” is already stored in the trie.`,
  searchStart: (word: string, _details: TrieStepDetails) => `Start searching for “${word}” from the root.`,
  searchFollow: (_word: string, details: TrieStepDetails) => `Follow “${details.character ?? ''}” to the prefix “${details.prefix ?? ''}”.`,
  found: (word: string, _details: TrieStepDetails) => `“${word}” is stored as a complete word.`,
  notFound: (word: string, _details: TrieStepDetails) => `“${word}” is not stored as a complete word.`,
  deleteStart: (word: string, _details: TrieStepDetails) => `Start deleting “${word}” from the root.`,
  unmark: (word: string, _details: TrieStepDetails) => `Remove the complete-word marker from “${word}”; keep its shared prefix nodes.`,
  prune: (_word: string, details: TrieStepDetails) => `Remove the unused “${details.character ?? ''}” node; no stored word needs this branch.`,
  deleted: (word: string, _details: TrieStepDetails) => `“${word}” has been deleted from the trie.`,
};

export type TrieStepKind = keyof typeof MESSAGES;

function emit(
  steps: TrieStep[],
  tree: Trie,
  kind: TrieStepKind,
  word: string,
  details: TrieStepDetails = {},
): void {
  insertStep<TrieSnapshot>(steps, {
    kind,
    word,
    operation: details.operation ?? 'insert',
    codeTrace: { functionKey: details.operation ?? 'insert', stepId: kind },
    currentNodeId: details.currentNodeId ?? tree.root.id,
    activeEdgeId: details.activeEdgeId ?? null,
    focusPath: details.focusPath ?? [tree.root.id],
    character: details.character,
    prefix: details.prefix ?? '',
    msgKey: `dataStructures:trie.steps.${kind}`,
    msg: MESSAGES[kind](word, details),
    msgParams: {
      word,
      character: details.character,
      prefix: details.prefix,
      operation: details.operation ?? 'insert',
    },
    snapshot: getSnapshot(tree),
  });
}

export function insert(tree: Trie, word: string): TrieInsertResult {
  validateWord(word);
  const work = cloneTree(tree);
  const steps: TrieStep[] = [];
  const characters = Array.from(word);
  const focusPath = [work.root.id];
  let node = work.root;
  let prefix = '';

  emit(steps, work, 'start', word, { focusPath });
  for (const character of characters) {
    prefix += character;
    let child: TrieNode | undefined = node.children[String(character)];
    const created = !child;
    if (!child) {
      child = {
        id: `node-${work.nextId++}`,
        character,
        prefix,
        terminal: false,
        children: {},
      };
      node.children[String(character)] = child;
    }

    focusPath.push(child.id);
    emit(steps, work, created ? 'create' : 'follow', word, {
      currentNodeId: child.id,
      activeEdgeId: `${node.id}:${child.id}`,
      focusPath: [...focusPath],
      character,
      prefix,
    });
    node = child;
  }

  if (node.terminal) {
    emit(steps, work, 'duplicate', word, {
      currentNodeId: node.id,
      focusPath: [...focusPath],
      prefix,
    });
    return { tree, steps, inserted: false };
  }

  node.terminal = true;
  work.words.push(word);
  emit(steps, work, 'markEnd', word, {
    currentNodeId: node.id,
    focusPath: [...focusPath],
    prefix,
  });
  return { tree: work, steps, inserted: true };
}

export function fromWords(words: string[]): Trie {
  return words.reduce<Trie>((tree, word) => {
    const result = insert(tree, word);
    return result.inserted ? result.tree : tree;
  }, createTree());
}

export function search(tree: Trie, word: string): boolean {
  validateWord(word);
  let node: TrieNode | undefined = tree.root;
  for (const character of Array.from(word)) {
    node = node.children[String(character)];
    if (!node) return false;
  }
  return node.terminal;
}

export function searchWithSteps(tree: Trie, word: string): TrieSearchResult {
  validateWord(word);
  let node = tree.root;
  const steps: TrieStep[] = [];
  const focusPath = [tree.root.id];
  let prefix = '';

  emit(steps, tree, 'searchStart', word, { operation: 'search', focusPath });
  for (const character of Array.from(word)) {
    prefix += character;
    const child: TrieNode | undefined = node.children[String(character)];
    if (!child) {
      emit(steps, tree, 'notFound', word, {
        operation: 'search',
        currentNodeId: node.id,
        focusPath: [...focusPath],
        character,
        prefix,
      });
      return { found: false, steps };
    }

    node = child;
    focusPath.push(node.id);
    emit(steps, tree, 'searchFollow', word, {
      operation: 'search',
      currentNodeId: node.id,
      activeEdgeId: `${focusPath.at(-2)}:${node.id}`,
      focusPath: [...focusPath],
      character,
      prefix,
    });
  }

  emit(steps, tree, node.terminal ? 'found' : 'notFound', word, {
    operation: 'search',
    currentNodeId: node.id,
    focusPath,
    prefix,
  });
  return { found: node.terminal, steps };
}

export function remove(tree: Trie, word: string): TrieRemoveResult {
  validateWord(word);
  const work = cloneTree(tree);
  const steps: TrieStep[] = [];
  const nodes: TrieNode[] = [work.root];
  const characters = Array.from(word);
  const focusPath = [work.root.id];
  let node = work.root;
  let prefix = '';

  emit(steps, work, 'deleteStart', word, { operation: 'delete', focusPath });
  for (const character of characters) {
    prefix += character;
    const child: TrieNode | undefined = node.children[String(character)];
    if (!child) {
      emit(steps, work, 'notFound', word, {
        operation: 'delete',
        currentNodeId: node.id,
        focusPath: [...focusPath],
        character,
        prefix,
      });
      return { tree, steps, deleted: false };
    }

    node = child;
    nodes.push(node);
    focusPath.push(node.id);
    emit(steps, work, 'searchFollow', word, {
      operation: 'delete',
      currentNodeId: node.id,
      activeEdgeId: `${focusPath.at(-2)}:${node.id}`,
      focusPath: [...focusPath],
      character,
      prefix,
    });
  }

  if (!node.terminal) {
    emit(steps, work, 'notFound', word, {
      operation: 'delete',
      currentNodeId: node.id,
      focusPath: [...focusPath],
      prefix,
    });
    return { tree, steps, deleted: false };
  }

  node.terminal = false;
  work.words = work.words.filter((stored) => stored !== word);
  emit(steps, work, 'unmark', word, {
    operation: 'delete',
    currentNodeId: node.id,
    focusPath: [...focusPath],
    prefix,
  });

  for (let index = nodes.length - 1; index > 0; index -= 1) {
    const current = nodes[index];
    if (current.terminal || Object.keys(current.children).length > 0) break;

    const parent = nodes[index - 1];
    delete parent.children[current.character];
    emit(steps, work, 'prune', word, {
      operation: 'delete',
      currentNodeId: parent.id,
      activeEdgeId: `${parent.id}:${current.id}`,
      focusPath: nodes.slice(0, index).map((pathNode) => pathNode.id),
      character: current.character,
      prefix: parent.prefix,
    });
  }

  emit(steps, work, 'deleted', word, {
    operation: 'delete',
    currentNodeId: nodes[Math.max(0, nodes.length - 1)].id,
    focusPath: [work.root.id],
    prefix: '',
  });
  return { tree: work, steps, deleted: true };
}

export function startsWith(tree: Trie, prefix: string): boolean {
  validateWord(prefix, true);
  let node: TrieNode | undefined = tree.root;
  for (const character of Array.from(prefix)) {
    node = node.children[String(character)];
    if (!node) return false;
  }
  return true;
}

export function words(tree: Trie): string[] {
  return [...tree.words];
}
