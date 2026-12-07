// Functional trie engine: children are plain objects keyed by character.
// Tree value: { root, nextId, words }.
import { insertStep } from './common';

function validateWord(word, allowEmpty = false) {
  if (typeof word !== 'string' || (!allowEmpty && word.length === 0) || /\s/u.test(word)) {
    throw new TypeError('Trie words must be non-empty strings without whitespace.');
  }
}

export function createTree() {
  return {
    root: { id: 'root', character: '', prefix: '', terminal: false, children: {} },
    nextId: 1,
    words: [],
  };
}

function cloneNode(node) {
  const children = {};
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

export function cloneTree(tree) {
  return { root: cloneNode(tree.root), nextId: tree.nextId, words: [...tree.words] };
}

function childKeys(node) {
  return Object.keys(node.children).sort((a, b) => a.localeCompare(b));
}

export function getSnapshot(tree) {
  const nodes = [];
  const edges = [];
  const walk = (node, depth) => {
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
  start: (word) => `Start inserting “${word}” from the root.`,
  create: (word, details) => `Create a node for “${details.character}” to extend the prefix “${details.prefix}”.`,
  follow: (word, details) => `The “${details.character}” edge already exists; follow it to “${details.prefix}”.`,
  markEnd: (word) => `Mark “${word}” as a complete word.`,
  duplicate: (word) => `“${word}” is already stored in the trie.`,
  searchStart: (word) => `Start searching for “${word}” from the root.`,
  searchFollow: (word, details) => `Follow “${details.character}” to the prefix “${details.prefix}”.`,
  found: (word) => `“${word}” is stored as a complete word.`,
  notFound: (word) => `“${word}” is not stored as a complete word.`,
  deleteStart: (word) => `Start deleting “${word}” from the root.`,
  unmark: (word) => `Remove the complete-word marker from “${word}”; keep its shared prefix nodes.`,
  prune: (word, details) => `Remove the unused “${details.character}” node; no stored word needs this branch.`,
  deleted: (word) => `“${word}” has been deleted from the trie.`,
};

function emit(steps, tree, kind, word, details: Record<string, unknown> = {}) {
  insertStep(steps, {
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
  }, null);
}

export function insert(tree, word) {
  validateWord(word);
  const work = cloneTree(tree);
  const steps = [];
  const characters = Array.from(word);
  const focusPath = [work.root.id];
  let node = work.root;
  let prefix = '';

  emit(steps, work, 'start', word, { focusPath });
  for (const character of characters) {
    prefix += character;
    let child = node.children[String(character)];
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

export function fromWords(words) {
  return words.reduce((tree, word) => {
    const result = insert(tree, word);
    return result.inserted ? result.tree : tree;
  }, createTree());
}

export function search(tree, word) {
  validateWord(word);
  let node = tree.root;
  for (const character of Array.from(word)) {
    node = node.children[String(character)];
    if (!node) return false;
  }
  return node.terminal;
}

export function searchWithSteps(tree, word) {
  validateWord(word);
  let node = tree.root;
  const steps = [];
  const focusPath = [tree.root.id];
  let prefix = '';

  emit(steps, tree, 'searchStart', word, { operation: 'search', focusPath });
  for (const character of Array.from(word)) {
    prefix += character;
    const child = node.children[String(character)];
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

export function remove(tree, word) {
  validateWord(word);
  const work = cloneTree(tree);
  const steps = [];
  const nodes = [work.root];
  const characters = Array.from(word);
  const focusPath = [work.root.id];
  let node = work.root;
  let prefix = '';

  emit(steps, work, 'deleteStart', word, { operation: 'delete', focusPath });
  for (const character of characters) {
    prefix += character;
    const child = node.children[String(character)];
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

export function startsWith(tree, prefix) {
  validateWord(prefix, true);
  let node = tree.root;
  for (const character of Array.from(prefix)) {
    node = node.children[String(character)];
    if (!node) return false;
  }
  return true;
}

export function words(tree) {
  return [...tree.words];
}
