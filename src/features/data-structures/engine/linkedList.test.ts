import { describe, it, expect } from 'vitest';
import {
  LINKED_LIST_VARIANTS,
  createLinkedListState,
  linkedListCommands,
  linkedListCode,
} from './linkedList';

const valuesOf = (state: { values: (string | number)[] }) => state.values;

describe('linked list engine', () => {
  it('provides C++ code for every operation', () => {
    for (const operation of [
      'insertHead', 'insertTail', 'insertAt', 'deleteAt',
      'deleteByValue', 'insertOrdered', 'search', 'reverse',
    ]) {
      expect((linkedListCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp).toBeDefined();
      expect((linkedListCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp.join('\n')).toMatch(/\b(void|bool|Node|#include)\b/);
    }
  });

  it('starts empty for every variant', () => {
    for (const variant of LINKED_LIST_VARIANTS) {
      expect(valuesOf(createLinkedListState(variant))).toEqual([]);
    }
  });

  it('inserts values in order', () => {
    let state = createLinkedListState();
    for (const [value, index] of [[1, 0], [2, 1], [3, 2]]) {
      state = linkedListCommands.insertAt(state, { value, index }).state;
    }
    expect(valuesOf(state)).toEqual([1, 2, 3]);
  });

  it('inserts in the middle', () => {
    let state = createLinkedListState();
    for (const [value, index] of [[1, 0], [3, 1], [2, 1]]) {
      state = linkedListCommands.insertAt(state, { value, index }).state;
    }
    expect(valuesOf(state)).toEqual([1, 2, 3]);
  });

  it('inserts at head and tail', () => {
    let state = linkedListCommands.insertHead(createLinkedListState(), { value: 2 }).state;
    state = linkedListCommands.insertHead(state, { value: 1 }).state;
    state = linkedListCommands.insertTail(state, { value: 3 }).state;
    expect(valuesOf(state)).toEqual([1, 2, 3]);
  });

  it('deletes a node at an index', () => {
    let state = createLinkedListState();
    for (const value of [1, 2, 3]) state = linkedListCommands.insertTail(state, { value }).state;

    expect(valuesOf(linkedListCommands.deleteAt(state, { index: 1 }).state)).toEqual([1, 3]);
  });

  it('reports an error when deleting an index that does not exist', () => {
    const state = linkedListCommands.insertTail(createLinkedListState(), { value: 1 }).state;
    expect(linkedListCommands.deleteAt(state, { index: 9 }).error).toBeDefined();
  });

  it('deletes by value', () => {
    let state = createLinkedListState();
    for (const value of [1, 2, 3]) state = linkedListCommands.insertTail(state, { value }).state;

    expect(valuesOf(linkedListCommands.deleteByValue(state, { value: '2' }).state)).toEqual([1, 3]);
    expect(linkedListCommands.deleteByValue(state, { value: '9' }).error).toBeDefined();
  });

  it('keeps the ordered variant sorted', () => {
    let state = createLinkedListState('ordered');
    for (const value of [5, 1, 3]) {
      state = linkedListCommands.insertOrdered(state, { value }).state;
    }
    expect(valuesOf(state).map(String)).toEqual(['1', '3', '5']);
  });

  it('searches nodes and reports the position', () => {
    let state = createLinkedListState('circular');
    for (const value of ['a', 'b', 'c']) state = linkedListCommands.insertTail(state, { value }).state;

    expect(linkedListCommands.search(state, { value: 'c' }).steps.at(-1)?.found).toBe(2);
    expect(linkedListCommands.search(state, { value: 'z' }).steps.at(-1)?.found).toBe(-1);
  });

  it('reverses the list for every variant', () => {
    for (const variant of LINKED_LIST_VARIANTS) {
      let state = createLinkedListState(variant);
      for (const value of [1, 2, 3]) state = linkedListCommands.insertTail(state, { value }).state;
      expect(valuesOf(linkedListCommands.reverse(state).state)).toEqual([3, 2, 1]);
    }
  });

  it('generates sorted random values for the ordered variant', () => {
    const result = linkedListCommands.randomFill(createLinkedListState('ordered'), {
      count: 6,
      random: () => 0.5,
    });
    const numbers = valuesOf(result.state).map(Number);
    expect([...numbers].sort((a, b) => a - b)).toEqual(numbers);
  });

  it('clears every value and keeps the variant', () => {
    let state = createLinkedListState('doubly');
    state = linkedListCommands.insertTail(state, { value: 1 }).state;
    state = linkedListCommands.clear(state).state;
    expect(valuesOf(state)).toEqual([]);
    expect(state.variant).toBe('doubly');
  });
});
