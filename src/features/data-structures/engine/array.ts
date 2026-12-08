export interface DsCommandResult<T = { values: Array<number | string>; capacity?: number; [key: string]: unknown }> { state: T; steps: Array<{ msg: string; state: T; [key: string]: unknown }>; error?: { key?: string; params?: Record<string, unknown>; msg?: string }; [key: string]: unknown; }
// @ts-check

import { failure, makeStep, normalizeIndex, normalizeValue, snapshot } from './trace';

/** Ghost cells shown past the last stored value. */
export const ARRAY_CAPACITY = 12;

/** @typedef {{ values: unknown[] }} ArrayState */

/** @returns {ArrayState} */
export function createArrayState(): { values: (string | number)[]; capacity?: number; [key: string]: unknown } {
  return { values: [] };
}

/** Code snippets for the array operations, aligned with the emitted lines. */
export const arrayCode = {
  insert: {
    js: [
      'function insert(arr, idx, value) {',
      '  const n = arr.length;',
      '  arr.length = n + 1;',
      '  for (let i = n; i > idx; i--) arr[i] = arr[i - 1];',
      '  arr[idx] = value;',
      '}',
    ],
    python: [
      'def insert(arr, idx, value):',
      '    n = len(arr)',
      '    arr.append(None)',
      '    for i in range(n, idx, -1): arr[i] = arr[i - 1]',
      '    arr[idx] = value',
      '    return arr',
    ],
    cpp: [
      '#include <vector>',
      'using namespace std;',
      'void insert(vector<int>& arr, int idx, int value) {',
      '  arr.insert(arr.begin() + idx, value);',
      '  // O(n) shifting',
      '}',
    ],
  },
  delete: {
    js: [
      'function removeAt(arr, idx) {',
      '  const n = arr.length;',
      '  for (let i = idx; i < n - 1; i++) arr[i] = arr[i + 1];',
      '  arr.length = n - 1;',
      '  return n - 1;',
      '}',
    ],
    python: [
      'def remove_at(arr, idx):',
      '    n = len(arr)',
      '    for i in range(idx, n - 1): arr[i] = arr[i + 1]',
      '    arr.pop()',
      '    return n - 1',
      '}',
    ],
    cpp: [
      '#include <vector>',
      'using namespace std;',
      'void removeAt(vector<int>& arr, int idx) {',
      '  arr.erase(arr.begin() + idx);',
      '  // O(n) shifting',
      '}',
    ],
  },
  update: {
    js: ['function update(arr, idx, value) {', '  // Direct index access O(1)', '  arr[idx] = value;', '}'],
    python: ['def update(arr, idx, value):', '    # Direct index access O(1)', '    arr[idx] = value', '    return arr'],
    cpp: [
      '#include <vector>',
      'using namespace std;',
      'void update(vector<int>& arr, int idx, int value) {',
      '  arr[idx] = value; // O(1)',
    ],
  },
  search: {
    js: [
      'function search(arr, value) {',
      '  for (let i = 0; i < arr.length; i++) {',
      '    if (arr[i] === value) return i;',
      '  }',
      '  return -1;',
    ],
    python: [
      'def search(arr, value):',
      '    for i, item in enumerate(arr):',
      '        if item == value: return i',
      '    return -1',
    ],
    cpp: [
      '#include <vector>',
      'int search(const vector<int>& arr, int value) {',
      '  for (int i = 0; i < (int)arr.size(); i++)',
      '    if (arr[i] == value) return i;',
      '  return -1;',
    ],
  },
};

/**
 * Inserts a value at an index (default: append).
 *
 * @param {ArrayState} state
 * @param {{ value?: unknown, index?: unknown }} command
 */
export function insert(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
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
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.arrayInsert',
        msgParams: { value, index },
        msg: `Insert ${value} at index ${index}`,
        state: snapshot(state.values),
        operation: 'insert',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.arrayLength',
        msgParams: { count: size },
        msg: `Current length is ${size}`,
        state: snapshot(state.values),
        operation: 'insert',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.arrayShift',
        msgParams: { index },
        msg: `Shift elements right from index ${index}`,
        state: snapshot(state.values),
        compare: index,
        operation: 'insert',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.arrayPlaced',
        msgParams: { value, index },
        msg: `Place ${value} at index ${index}`,
        state: snapshot(next),
        highlight: index,
        operation: 'insert',
      }),
      makeStep({
        line: 5,
        msgKey: 'dataStructures:visualizer.steps.arrayDone',
        msg: 'Insert complete',
        state: snapshot(next),
        highlight: index,
        operation: 'insert',
      }),
    ],
  };
}

/**
 * Removes the value at an index (default: last).
 *
 * @param {ArrayState} state
 * @param {{ index?: unknown }} command
 */
export function remove(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const size = state.values.length;
  if (size === 0) {
    return failure(state, 'dataStructures:visualizer.errors.empty', {}, 'The array is empty');
  }
  const raw = command.index === undefined || command.index === null || String(command.index).trim() === ''
    ? size - 1
    : Number(command.index);
  if (!Number.isInteger(raw) || raw < 0 || raw >= size) {
    return failure(
      state,
      'dataStructures:visualizer.errors.invalidIndex',
      { max: size - 1 },
      `Use an index from 0 to ${size - 1}`,
    );
  }

  const removed = state.values[raw];
  const next = [...state.values];
  next.splice(raw, 1);
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.arrayDelete',
        msgParams: { index: raw },
        msg: `Remove the value at index ${raw}`,
        state: snapshot(state.values),
        highlight: raw,
        operation: 'delete',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.arrayLength',
        msgParams: { count: size },
        msg: `Current length is ${size}`,
        state: snapshot(state.values),
        operation: 'delete',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.arrayShiftLeft',
        msgParams: { index: raw },
        msg: `Shift elements left from index ${raw}`,
        state: snapshot(state.values),
        compare: raw,
        operation: 'delete',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.arrayDeleted',
        msgParams: { value: String(removed), index: raw },
        msg: `Removed ${removed} from index ${raw}`,
        state: snapshot(next),
        highlight: Math.min(raw, next.length - 1),
        operation: 'delete',
      }),
      makeStep({
        line: 5,
        msgKey: 'dataStructures:visualizer.steps.arrayDone',
        msg: 'Delete complete',
        state: snapshot(next),
        operation: 'delete',
      }),
    ],
  };
}

/**
 * Overwrites the value at an existing index.
 *
 * @param {ArrayState} state
 * @param {{ value?: unknown, index?: unknown }} command
 */
export function update(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  const size = state.values.length;
  const index = normalizeIndex(command.index, size);
  if (index === null || index < 0 || index >= size) {
    return failure(
      state,
      'dataStructures:visualizer.errors.invalidIndex',
      { max: size - 1 },
      `Use an index from 0 to ${size - 1}`,
    );
  }
  const next = [...state.values];
  next[index] = value;
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.arrayUpdate',
        msgParams: { value, index },
        msg: `Set index ${index} to ${value}`,
        state: snapshot(state.values),
        highlight: index,
        operation: 'update',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.arrayDirectAccess',
        msgParams: { index },
        msg: `Direct O(1) access to index ${index}`,
        state: snapshot(state.values),
        highlight: index,
        operation: 'update',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.arrayPlaced',
        msgParams: { value, index },
        msg: `arr[${index}] = ${value}`,
        state: snapshot(next),
        highlight: index,
        operation: 'update',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.arrayDone',
        msg: 'Update complete',
        state: snapshot(next),
        highlight: index,
        operation: 'update',
      }),
    ],
  };
}

/**
 * Linear search for a value, emitting one comparison step per cell.
 *
 * @param {ArrayState} state
 * @param {{ value?: unknown }} command
 */
export function search(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  if (state.values.length === 0) {
    return failure(state, 'dataStructures:visualizer.errors.empty', {}, 'The array is empty');
  }

  const steps = state.values.map((item: string | number, index: number) =>
    makeStep({
      line: 2,
      msgKey: 'dataStructures:visualizer.steps.arrayCompare',
      msgParams: { index, value: String(item) },
      msg: `Compare index ${index}: ${item}`,
      state: snapshot(state.values),
      compare: index,
      operation: 'search',
    }),
  );
  const found = state.values.findIndex((item) => String(item) === value);
  steps.push(
    makeStep({
      line: found >= 0 ? 2 : 4,
      msgKey: found >= 0
        ? 'dataStructures:visualizer.steps.arrayFound'
        : 'dataStructures:visualizer.steps.arrayNotFound',
      msgParams: { value, index: found },
      msg: found >= 0 ? `Found ${value} at index ${found}` : `${value} is not present`,
      state: snapshot(state.values),
      highlight: found,
      found,
      operation: 'search',
    }),
  );
  return { state, steps };
}

/**
 * Replaces the contents with random two-digit values.
 *
 * @param {ArrayState} state
 * @param {{ count?: number, random?: () => number }} [command]
 */
export function randomFill(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const count = Math.max(1, Math.min(50, Number(command.count) || 8));
  const random = command.random ?? Math.random;
  const values = Array.from({ length: count }, () => String(Math.floor((random as () => number)() * 90) + 10));
  return {
    state: { values },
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
 * Removes every value.
 */
export function clear(_state?: unknown): DsCommandResult {
  return {
    state: { values: [] },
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

// The UI names the operation `remove`; the snippet keeps the textbook name.
(arrayCode as Record<string, unknown>).remove = arrayCode.delete;

export const arrayCommands = Object.freeze({
  insert,
  remove,
  update,
  search,
  randomFill,
  clear,
});
