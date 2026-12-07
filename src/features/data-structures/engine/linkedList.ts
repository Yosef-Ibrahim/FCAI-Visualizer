export interface DsCommandResult<T = { values: Array<number | string>; variant: string; [key: string]: unknown }> { state: T; steps: Array<import('./trace').DsStep>; error?: import('./trace').DsError; [key: string]: unknown; }
// @ts-check

import { failure, makeStep, normalizeIndex, normalizeValue, snapshot } from './trace';

/** @typedef {'singly' | 'doubly' | 'circular' | 'ordered'} LinkedListVariant */
/** @typedef {{ values: unknown[], variant: LinkedListVariant }} LinkedListState */

/** @type {readonly LinkedListVariant[]} */
export const LINKED_LIST_VARIANTS = Object.freeze(['singly', 'doubly', 'circular', 'ordered']);

/**
 * @param {LinkedListVariant} [variant]
 * @returns {LinkedListState}
 */
export function createLinkedListState(variant = 'singly'): { values: (string | number)[]; variant: string; [key: string]: unknown } {
  return { values: [], variant: LINKED_LIST_VARIANTS.includes(variant) ? variant : 'singly' };
}

/**
 * Normalises a variant name.
 *
 * @param {unknown} variant
 * @returns {LinkedListVariant}
 */
export function normalizeVariant(variant?: string | null): string {
  return variant && LINKED_LIST_VARIANTS.includes(variant) ? variant : 'singly';
}

/** Code snippets shared by every linked-list variant. */
export const linkedListCode = {
  insertHead: {
    js: [
      'function insertHead(list, value) {',
      '  const node = new Node(value);',
      '  node.next = list.head;',
      '  list.head = node; // O(1)',
      '}',
    ],
    python: [
      'def insert_head(lst, value):',
      '    node = Node(value)',
      '    node.next = lst.head',
      '    lst.head = node  # O(1)',
      '',
    ],
    cpp: [
      '#include <cstddef>',
      'void insertHead(Node*& head, int value) {',
      '  Node* node = new Node{value, head};',
      '  head = node; // O(1)',
      '}',
    ],
  },
  insertTail: {
    js: [
      'function insertTail(list, value) {',
      '  const node = new Node(value);',
      '  if (!list.head) { list.head = node; return; }',
      '  let curr = list.head;',
      '  while (curr.next) curr = curr.next;',
      '  curr.next = node;',
      '}',
    ],
    python: [
      'def insert_tail(lst, value):',
      '    node = Node(value)',
      '    if not lst.head: lst.head = node; return',
      '    curr = lst.head',
      '    while curr.next: curr = curr.next',
      '    curr.next = node',
      '    # O(n)',
    ],
    cpp: [
      '#include <cstddef>',
      'void insertTail(Node*& head, int value) {',
      '  Node* node = new Node{value, nullptr};',
      '  if (!head) { head = node; return; }',
      '  Node* current = head;',
      '  while (current->next) current = current->next;',
      '  current->next = node;',
    ],
  },
  insertAt: {
    js: [
      'function insertAt(list, index, value) {',
      '  if (index === 0) return insertHead(list, value);',
      '  let curr = list.head;',
      '  for (let i = 0; i < index - 1; i++) curr = curr.next;',
      '  const node = new Node(value);',
      '  node.next = curr.next;',
      '  curr.next = node;',
      '}',
    ],
    python: [
      'def insert_at(lst, index, value):',
      '    if index == 0: return insert_head(lst, value)',
      '    curr = lst.head',
      '    for _ in range(index - 1): curr = curr.next',
      '    node = Node(value)',
      '    node.next = curr.next',
      '    curr.next = node',
      '    # O(n)',
    ],
    cpp: [
      '#include <cstddef>',
      'void insertAt(Node*& head, int index, int value) {',
      '  if (index == 0) { insertHead(head, value); return; }',
      '  Node* current = head;',
      '  for (int i = 0; i < index - 1; ++i) current = current->next;',
      '  Node* node = new Node{value, current->next};',
      '  current->next = node;',
      '}',
    ],
  },
  deleteAt: {
    js: [
      'function deleteAt(list, index) {',
      '  if (index === 0) { list.head = list.head.next; return; }',
      '  let curr = list.head;',
      '  for (let i = 0; i < index - 1; i++) curr = curr.next;',
      '  curr.next = curr.next.next;',
      '  // O(n) to reach the node',
      '}',
    ],
    python: [
      'def delete_at(lst, index):',
      '    if index == 0: lst.head = lst.head.next; return',
      '    curr = lst.head',
      '    for _ in range(index - 1): curr = curr.next',
      '    curr.next = curr.next.next',
      '    # O(n) to reach the node',
      '    ',
    ],
    cpp: [
      '#include <cstddef>',
      'void deleteAt(Node*& head, int index) {',
      '  if (index == 0) { head = head->next; return; }',
      '  Node* current = head;',
      '  for (int i = 0; i < index - 1; ++i) current = current->next;',
      '  current->next = current->next->next;',
      '}',
    ],
  },
  deleteByValue: {
    js: [
      'function deleteByValue(list, value) {',
      '  if (!list.head) return false;',
      '  if (list.head.val === value) { list.head = list.head.next; return true; }',
      '  let curr = list.head;',
      '  while (curr.next && curr.next.val !== value) curr = curr.next;',
      '  if (!curr.next) return false;',
      '  curr.next = curr.next.next;',
      '  return true;',
    ],
    python: [
      'def delete_by_value(lst, value):',
      '    if not lst.head: return False',
      '    if lst.head.val == value: lst.head = lst.head.next; return True',
      '    curr = lst.head',
      '    while curr.next and curr.next.val != value: curr = curr.next',
      '    if not curr.next: return False',
      '    curr.next = curr.next.next',
      '    return True',
    ],
    cpp: [
      '#include <cstddef>',
      'bool deleteByValue(Node*& head, int value) {',
      '  if (!head) return false;',
      '  Node* current = head;',
      '  while (current->next && current->next->value != value) current = current->next;',
      '  if (!current->next) return false;',
      '  current->next = current->next->next;',
      '  return true;',
    ],
  },
  insertOrdered: {
    js: [
      'function insertOrdered(list, value) {',
      '  const node = new Node(value);',
      '  if (!list.head || value <= list.head.val) {',
      '    node.next = list.head; list.head = node; return;',
      '  }',
      '  let curr = list.head;',
      '  while (curr.next && curr.next.val < value) curr = curr.next;',
      '  node.next = curr.next; curr.next = node;',
    ],
    python: [
      'def insert_ordered(lst, value):',
      '    node = Node(value)',
      '    if not lst.head or value <= lst.head.val:',
      '        node.next = lst.head; lst.head = node; return',
      '    curr = lst.head',
      '    while curr.next and curr.next.val < value: curr = curr.next',
      '    node.next = curr.next; curr.next = node',
      '    # O(n) scan',
    ],
    cpp: [
      '#include <cstddef>',
      'void insertOrdered(Node*& head, int value) {',
      '  Node* node = new Node{value, nullptr};',
      '  if (!head || value <= head->value) { node->next = head; head = node; return; }',
      '  Node* current = head;',
      '  while (current->next && current->next->value < value) current = current->next;',
      '  node->next = current->next; current->next = node;',
      '}',
    ],
  },
  search: {
    js: [
      'function search(list, value) {',
      '  let curr = list.head;',
      '  while (curr) {',
      '    if (curr.val === value) return curr;',
      '    curr = curr.next;',
      '  }',
      '  return null;',
    ],
    python: [
      'def search(lst, value):',
      '    curr = lst.head',
      '    while curr:',
      '        if curr.val == value: return curr',
      '        curr = curr.next',
      '    return None',
      '    ',
    ],
    cpp: [
      '#include <cstddef>',
      'Node* search(Node* head, int value) {',
      '  for (Node* current = head; current; current = current->next) {',
      '    if (current->value == value) return current;',
      '  }',
      '  return nullptr;',
      '}',
    ],
  },
  reverse: {
    js: [
      'function reverse(list) {',
      '  let prev = null;',
      '  let curr = list.head;',
      '  while (curr) {',
      '    const next = curr.next; curr.next = prev; prev = curr; curr = next;',
      '  }',
      '  list.head = prev;',
    ],
    python: [
      'def reverse(lst):',
      '    prev, curr = None, lst.head',
      '    while curr:',
      '        curr.next, prev, curr = prev, curr, curr.next',
      '    lst.head = prev',
      '    # O(n)',
      '    ',
    ],
    cpp: [
      '#include <cstddef>',
      'void reverse(Node*& head) {',
      '  Node* prev = nullptr;',
      '  while (head) {',
      '    Node* next = head->next; head->next = prev; prev = head; head = next;',
      '  }',
      '  head = prev;',
    ],
  },
};

/**
 * Emits one traversal step per visited node.
 *
 * @param {LinkedListState} state
 * @param {string} operation
 * @param {number} upto
 */
function traversalSteps(state: { values: (string | number)[]; variant: string }, operation: string, upto: number) {
  return state.values.slice(0, Math.max(0, upto)).map((item: string | number, index: number) =>
    makeStep({
      line: 3,
      msgKey: 'dataStructures:visualizer.steps.listScan',
      msgParams: { index, value: String(item) },
      msg: `Visit node ${index} holding ${item}`,
      state: snapshot(state.values),
      compare: index,
      operation,
    }),
  );
}

/**
 * Inserts at the head.
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown }} command
 */
export function insertHead(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const next = [value, ...state.values];
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listInsertHead',
        msgParams: { value },
        msg: `Insert ${value} at the head`,
        state: snapshot(state.values),
        operation: 'insertHead',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.listLink',
        msgParams: { value },
        msg: `Point the new node at the current head`,
        state: snapshot(state.values),
        operation: 'insertHead',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.listInserted',
        msgParams: { value, index: 0 },
        msg: `HEAD is now ${value}`,
        state: snapshot(next),
        highlight: 0,
        operation: 'insertHead',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.listDone',
        msg: 'Insert at head complete',
        state: snapshot(next),
        highlight: 0,
        operation: 'insertHead',
      }),
    ],
  };
}

/**
 * Appends at the tail.
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown }} command
 */
export function insertTail(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const size = state.values.length;
  const next = [...state.values, value];
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listInsertTail',
        msgParams: { value },
        msg: `Insert ${value} at the tail`,
        state: snapshot(state.values),
        operation: 'insertTail',
      }),
      ...traversalSteps(state, 'insertTail', size),
      makeStep({
        line: 5,
        msgKey: 'dataStructures:visualizer.steps.listInserted',
        msgParams: { value, index: size },
        msg: `Link the last node to ${value}`,
        state: snapshot(next),
        highlight: size,
        operation: 'insertTail',
      }),
      makeStep({
        line: 6,
        msgKey: 'dataStructures:visualizer.steps.listDone',
        msg: 'Insert at tail complete',
        state: snapshot(next),
        highlight: size,
        operation: 'insertTail',
      }),
    ],
  };
}

/**
 * Inserts at a position (default: tail).
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown, index?: unknown }} command
 */
export function insertAt(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const size = state.values.length;
  const index = normalizeIndex(command.index, size);
  if (index === null || index < 0 || index > size) {
    return failure(
      state,
      'dataStructures:visualizer.errors.invalidIndex',
      { max: size },
      `Use an index from 0 to ${size}`,
    );
  }
  const next = [...state.values];
  next.splice(index, 0, value);
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listInsertAt',
        msgParams: { value, index },
        msg: `Insert ${value} at position ${index}`,
        state: snapshot(state.values),
        operation: 'insertAt',
      }),
      ...traversalSteps(state, 'insertAt', index),
      makeStep({
        line: 6,
        msgKey: 'dataStructures:visualizer.steps.listInserted',
        msgParams: { value, index },
        msg: `Relink node ${index - 1} to ${value}`,
        state: snapshot(next),
        highlight: index,
        operation: 'insertAt',
      }),
      makeStep({
        line: 7,
        msgKey: 'dataStructures:visualizer.steps.listDone',
        msg: 'Insert complete',
        state: snapshot(next),
        highlight: index,
        operation: 'insertAt',
      }),
    ],
  };
}

/**
 * Inserts at the sorted position (ordered variant).
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown }} command
 */
export function insertOrdered(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}) {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const numeric = Number(value);
  let index = state.values.length;
  const scan = [];
  for (let i = 0; i < state.values.length; i++) {
    const current = Number(state.values[i]);
    scan.push(i);
    if (Number.isFinite(numeric) && Number.isFinite(current) && numeric <= current) {
      index = i;
      break;
    }
  }
  if (!Number.isFinite(numeric)) index = state.values.length;

  const next = [...state.values];
  next.splice(index, 0, value);
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listOrderedInsert',
        msgParams: { value },
        msg: `Insert ${value} in sorted order`,
        state: snapshot(state.values),
        operation: 'insertOrdered',
      }),
      ...scan.map((position) =>
        makeStep({
          line: 5,
          msgKey: 'dataStructures:visualizer.steps.listOrderedScan',
          msgParams: { index: position, value: String(state.values[position]) },
          msg: `Scan node ${position}: ${state.values[position]}`,
          state: snapshot(state.values),
          compare: position,
          operation: 'insertOrdered',
        }),
      ),
      makeStep({
        line: 7,
        msgKey: 'dataStructures:visualizer.steps.listInserted',
        msgParams: { value, index },
        msg: `Insert ${value} at sorted position ${index}`,
        state: snapshot(next),
        highlight: index,
        operation: 'insertOrdered',
      }),
    ],
  };
}

/**
 * Removes the node at an index (default: last).
 *
 * @param {LinkedListState} state
 * @param {{ index?: unknown }} command
 */
export function deleteAt(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const size = state.values.length;
  if (size === 0) {
    return failure(state, 'dataStructures:visualizer.errors.empty', {}, 'The list is empty');
  }
  const index = normalizeIndex(command.index, size - 1);
  if (index === null || index < 0 || index >= size) {
    return failure(
      state,
      'dataStructures:visualizer.errors.invalidIndex',
      { max: size - 1 },
      `Use an index from 0 to ${size - 1}`,
    );
  }
  const removed = state.values[index];
  const next = [...state.values];
  next.splice(index, 1);
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listDeleteAt',
        msgParams: { index },
        msg: `Delete the node at position ${index}`,
        state: snapshot(state.values),
        highlight: index,
        operation: 'deleteAt',
      }),
      ...traversalSteps(state, 'deleteAt', index),
      makeStep({
        line: 5,
        msgKey: 'dataStructures:visualizer.steps.listDeleted',
        msgParams: { value: String(removed), index },
        msg: `Unlink ${removed} from position ${index}`,
        state: snapshot(next),
        highlight: Math.min(index, next.length - 1),
        operation: 'deleteAt',
      }),
      makeStep({
        line: 6,
        msgKey: 'dataStructures:visualizer.steps.listDone',
        msg: 'Delete complete',
        state: snapshot(next),
        operation: 'deleteAt',
      }),
    ],
  };
}

/**
 * Removes the first node holding a value.
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown }} command
 */
export function deleteByValue(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const index = state.values.findIndex((item) => String(item) === value);
  if (index < 0) {
    return failure(
      state,
      'dataStructures:visualizer.steps.listNotFound',
      { value },
      `${value} is not in the list`,
    );
  }
  const next = [...state.values];
  next.splice(index, 1);
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listDeleteByValue',
        msgParams: { value },
        msg: `Delete the node holding ${value}`,
        state: snapshot(state.values),
        operation: 'deleteByValue',
      }),
      ...traversalSteps(state, 'deleteByValue', index + 1),
      makeStep({
        line: 6,
        msgKey: 'dataStructures:visualizer.steps.listDeleted',
        msgParams: { value, index },
        msg: `Unlink ${value} from position ${index}`,
        state: snapshot(next),
        highlight: Math.min(index, next.length - 1),
        operation: 'deleteByValue',
      }),
      makeStep({
        line: 7,
        msgKey: 'dataStructures:visualizer.steps.listDone',
        msg: 'Delete complete',
        state: snapshot(next),
        operation: 'deleteByValue',
      }),
    ],
  };
}

/**
 * Searches for a value node by node.
 *
 * @param {LinkedListState} state
 * @param {{ value?: unknown }} command
 */
export function search(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  if (state.values.length === 0) {
    return failure(state, 'dataStructures:visualizer.errors.empty', {}, 'The list is empty');
  }
  const found = state.values.findIndex((item) => String(item) === value);
  const steps = state.values.map((item: string | number, index: number) =>
    makeStep({
      line: 3,
      msgKey: 'dataStructures:visualizer.steps.listCompare',
      msgParams: { index, value: String(item) },
      msg: `Compare ${item} at node ${index}`,
      state: snapshot(state.values),
      compare: index,
      operation: 'search',
    }),
  );
  steps.push(
    makeStep({
      line: found >= 0 ? 3 : 6,
      msgKey: found >= 0
        ? 'dataStructures:visualizer.steps.listFound'
        : 'dataStructures:visualizer.steps.listNotFound',
      msgParams: { value, index: found },
      msg: found >= 0 ? `Found ${value} at position ${found}` : `${value} is not in the list`,
      state: snapshot(state.values),
      highlight: found,
      found,
      operation: 'search',
    }),
  );
  return { state, steps };
}

/**
 * Reverses the list's links.
 *
 * @param {LinkedListState} state
 */
export function reverse(state: { values: (string | number)[]; variant: string; [key: string]: unknown }): DsCommandResult {
  if (state.values.length === 0) {
    return failure(state, 'dataStructures:visualizer.errors.empty', {}, 'The list is empty');
  }
  const next = [...state.values].reverse();
  return {
    state: { ...state, values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.listReverse',
        msg: 'Reverse the next pointers',
        state: snapshot(state.values),
        operation: 'reverse',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.listReversePointers',
        msg: 'Walk the list flipping each pointer',
        state: snapshot(state.values),
        compare: 0,
        operation: 'reverse',
      }),
      makeStep({
        line: 6,
        msgKey: 'dataStructures:visualizer.steps.listReversed',
        msg: 'HEAD now points at the former tail',
        state: snapshot(next),
        highlight: 0,
        operation: 'reverse',
      }),
    ],
  };
}

/**
 * Replaces the list with random two-digit values (sorted when ordered).
 *
 * @param {LinkedListState} state
 * @param {{ count?: number, random?: () => number }} [command]
 */
export function randomFill(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const count = Math.max(1, Math.min(15, Number(command.count) || 5));
  const random = command.random ?? Math.random;
  const values = Array.from({ length: count }, () => String(Math.floor((random as () => number)() * 90) + 10));
  if (state.variant === 'ordered') {
    values.sort((a, b) => Number(a) - Number(b));
  }
  return {
    state: { ...state, values },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.randomFill',
        msgParams: { count },
        msg: `Filled with ${count} random values`,
        state: snapshot(values),
        operation: 'randomFill',
      }),
    ],
  };
}

/**
 * Removes every node.
 *
 * @param {LinkedListState} state
 */
export function clear(state: { values: (string | number)[]; variant: string; [key: string]: unknown }): DsCommandResult {
  return {
    state: { ...state, values: [] },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.cleared',
        msg: 'Cleared the structure',
        state: snapshot([]),
        operation: 'clear',
      }),
    ],
  };
}

/**
 * Switches the linked-list variant without touching its values.
 *
 * @param {LinkedListState} state
 * @param {{ variant?: unknown }} command
 */
export function setVariant(state: { values: (string | number)[]; variant: string; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}) {
  return {
    state: { ...state, variant: normalizeVariant(typeof command.variant === 'string' ? command.variant : null) },
    steps: [],
  };
}

export const linkedListCommands = Object.freeze({
  insertHead,
  insertTail,
  insertAt,
  insertOrdered,
  deleteAt,
  deleteByValue,
  search,
  reverse,
  randomFill,
  clear,
  setVariant,
});
