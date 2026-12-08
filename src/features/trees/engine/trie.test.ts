import { describe, expect, it } from 'vitest';
import {
  createTree,
  fromWords,
  getSnapshot,
  insert,
  remove,
  search,
  searchWithSteps,
  startsWith,
  words,
} from './trie';

describe('Trie engine', () => {
  it('shares common prefixes and marks words separately from prefixes', () => {
    const tree = fromWords(['car', 'cart', 'cat']);
    const snapshot = getSnapshot(tree);

    expect(search(tree, 'car')).toBe(true);
    expect(search(tree, 'cart')).toBe(true);
    expect(search(tree, 'cat')).toBe(true);
    expect(search(tree, 'ca')).toBe(false);
    expect(startsWith(tree, 'ca')).toBe(true);
    expect(startsWith(tree, 'dog')).toBe(false);
    expect(snapshot.words).toEqual(['car', 'cart', 'cat']);
    expect(snapshot.alphabet).toEqual(['a', 'c', 'r', 't']);
    expect(snapshot.alphabetSize).toBe(4);

    const characters = snapshot.nodes.map((node) => node.character);
    expect(characters.filter((character) => character === 'c')).toHaveLength(1);
    expect(characters.filter((character) => character === 'a')).toHaveLength(1);
  });

  it('reports whether each insertion reuses or creates nodes and ends a word', () => {
    const first = insert(createTree(), 'to');
    const second = insert(first.tree, 'tea');

    expect(first.steps.map((step) => step.kind)).toEqual(['start', 'create', 'create', 'markEnd']);
    expect(second.steps.map((step) => step.kind)).toEqual(['start', 'follow', 'create', 'create', 'markEnd']);
    expect(second.steps.every((step) => step.codeTrace?.functionKey === 'insert' && step.codeTrace.stepId === step.kind)).toBe(true);
    expect(second.steps[1].focusPath).toHaveLength(2);
    expect(second.steps[1].activeEdgeId).toBe('root:node-1');
  });

  it('does not duplicate a stored word or its terminal marker', () => {
    const tree = fromWords(['hello']);
    const before = getSnapshot(tree);
    const result = insert(tree, 'hello');

    expect(result.inserted).toBe(false);
    expect(result.steps.at(-1)?.kind).toBe('duplicate');
    expect(getSnapshot(result.tree)).toEqual(before);
  });

  it('keeps earlier step snapshots immutable as later characters are added', () => {
    const result = insert(createTree(), 'abc');

    expect(result.steps[1].snapshot.nodes).toHaveLength(2);
    expect(result.steps[2].snapshot.nodes).toHaveLength(3);
    expect(result.steps.at(-1)?.snapshot.nodes).toHaveLength(4);
    expect(result.steps.at(-1)?.snapshot.nodes.at(-1)?.terminal).toBe(true);
  });

  it('treats text as case-sensitive Unicode code points', () => {
    const tree = fromWords(['Cat', 'cat', '猫']);

    expect(search(tree, 'Cat')).toBe(true);
    expect(search(tree, 'cat')).toBe(true);
    expect(search(tree, '猫')).toBe(true);
    expect(search(tree, 'CAT')).toBe(false);
    expect(getSnapshot(tree).alphabetSize).toBe(5);
  });

  it('updates alphabet size only when a new character is added', () => {
    const first = insert(createTree(), 'aba');
    const second = insert(first.tree, 'abb');
    const third = insert(second.tree, 'abc');

    expect(first.steps.at(-1)?.snapshot.alphabetSize).toBe(2);
    expect(second.steps.at(-1)?.snapshot.alphabetSize).toBe(2);
    expect(third.steps.at(-1)?.snapshot.alphabetSize).toBe(3);
    expect(third.steps.at(-1)?.snapshot.alphabet).toEqual(['a', 'b', 'c']);
  });

  it('traces successful searches and distinguishes a prefix from a complete word', () => {
    const tree = fromWords(['cart']);

    const found = searchWithSteps(tree, 'cart');
    const prefix = searchWithSteps(tree, 'car');
    const missing = searchWithSteps(tree, 'cab');

    expect(found.found).toBe(true);
    expect(found.steps.map((step) => step.kind)).toEqual([
      'searchStart',
      'searchFollow',
      'searchFollow',
      'searchFollow',
      'searchFollow',
      'found',
    ]);
    expect(prefix.found).toBe(false);
    expect(prefix.steps.at(-1)?.kind).toBe('notFound');
    expect(missing.found).toBe(false);
    expect(missing.steps.at(-1)?.kind).toBe('notFound');
    expect(search(tree, 'cart')).toBe(true);
  });

  it('deletes only the terminal marker when the word is a prefix of another word', () => {
    const tree = fromWords(['car', 'cart']);
    const result = remove(tree, 'car');

    expect(result.deleted).toBe(true);
    expect(result.steps.map((step) => step.kind)).toEqual([
      'deleteStart',
      'searchFollow',
      'searchFollow',
      'searchFollow',
      'unmark',
      'deleted',
    ]);
    expect(search(result.tree, 'car')).toBe(false);
    expect(search(result.tree, 'cart')).toBe(true);
    expect(startsWith(result.tree, 'car')).toBe(true);
    expect(words(result.tree)).toEqual(['cart']);
  });

  it('prunes unused suffix nodes after deletion but keeps shared prefixes', () => {
    const tree = fromWords(['car', 'cat']);
    const result = remove(tree, 'car');

    expect(result.deleted).toBe(true);
    expect(result.steps.filter((step) => step.kind === 'prune').map((step) => step.character))
      .toEqual(['r']);
    expect(search(result.tree, 'car')).toBe(false);
    expect(search(result.tree, 'cat')).toBe(true);
    expect(startsWith(result.tree, 'ca')).toBe(true);
    expect(getSnapshot(result.tree).alphabet).toEqual(['a', 'c', 't']);
  });

  it('deletes all nodes for the final word and reports absent words without mutation', () => {
    const tree = fromWords(['solo']);
    expect(remove(tree, 'missing').deleted).toBe(false);
    expect(search(tree, 'solo')).toBe(true);

    const result = remove(tree, 'solo');
    expect(result.deleted).toBe(true);
    expect(result.steps.filter((step) => step.kind === 'prune')).toHaveLength(4);
    expect(getSnapshot(result.tree)).toMatchObject({
      nodes: [{ id: 'root', character: '', terminal: false }],
      edges: [],
      words: [],
      alphabet: [],
      alphabetSize: 0,
    });
  });

  it('never mutates the input tree and keeps inserted word order', () => {
    const tree = fromWords(['car']);
    const snapshot = getSnapshot(tree);
    const result = insert(tree, 'cart');

    expect(getSnapshot(tree)).toEqual(snapshot);
    expect(words(result.tree)).toEqual(['car', 'cart']);
    expect(result.steps[0].snapshot.words).toEqual(['car']);
    expect(result.steps.at(-1)?.snapshot.words).toEqual(['car', 'cart']);
  });

  it('rejects empty words and strings containing whitespace', () => {
    const tree = createTree();

    for (const word of ['', 'two words', ' leading', 'trailing ']) {
      expect(() => insert(tree, word)).toThrow(/non-empty strings without whitespace/i);
      expect(() => search(tree, word)).toThrow(/non-empty strings without whitespace/i);
    }
    expect(() => insert(tree, null as unknown as string)).toThrow(/non-empty strings without whitespace/i);
    expect(startsWith(tree, '')).toBe(true);
  });
});
