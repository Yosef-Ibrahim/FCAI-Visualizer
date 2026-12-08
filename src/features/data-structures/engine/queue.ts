export interface DsCommandResult<T = { values: Array<number | string>; capacity?: number; [key: string]: unknown }> { state: T; steps: Array<{ msg: string; state: T; [key: string]: unknown }>; error?: { key?: string; params?: Record<string, unknown>; msg?: string }; [key: string]: unknown; }
// @ts-check

import { failure, makeStep, normalizeValue, snapshot } from './trace';

/** Maximum number of items the queue scene draws before reporting overflow. */
export const QUEUE_CAPACITY = 10;

/** @typedef {{ values: unknown[] }} QueueState */

/** @returns {QueueState} */
export function createQueueState(): { values: (string | number)[]; capacity?: number; [key: string]: unknown } {
  return { values: [] };
}

/** Code snippets for the queue operations, aligned with the emitted lines. */
export const queueCode = {
  enqueue: {
    js: ['function enqueue(queue, value) {', '  queue.push(value);', '  return queue.length; // O(1)', '}'],
    python: ['def enqueue(queue, value):', '    queue.append(value)', '    return len(queue)  # O(1)', ''],
    cpp: [
      '#include <queue>',
      'using namespace std;',
      'void enqueue(queue<int>& q, int value) {',
      '  q.push(value); // O(1)',
    ],
  },
  dequeue: {
    js: [
      'function dequeue(queue) {',
      '  if (queue.length === 0) throw new Error("Underflow");',
      '  return queue.shift(); // O(1) with a linked queue',
      '}',
      '',
    ],
    python: [
      'def dequeue(queue):',
      '    if not queue: raise IndexError("Underflow")',
      '    return queue.pop(0)  # O(1) with a linked queue',
      '',
      '',
    ],
    cpp: [
      '#include <queue>',
      '#include <stdexcept>',
      'int dequeue(queue<int>& q) {',
      '  if (q.empty()) throw underflow_error("Queue is empty");',
      '  int value = q.front(); q.pop(); return value;',
    ],
  },
  peek: {
    js: ['function peekFront(queue) {', '  if (queue.length === 0) return null;', '  return queue[0]; // O(1)', '}'],
    python: ['def peek_front(queue):', '    if not queue: return None', '    return queue[0]  # O(1)', ''],
    cpp: [
      '#include <queue>',
      'using namespace std;',
      'int peekFront(const queue<int>& q) {',
      '  return q.empty() ? -1 : q.front(); // O(1)',
    ],
  },
};

/**
 * Appends a value at the rear of the queue.
 *
 * @param {QueueState} state
 * @param {{ value?: unknown }} command
 */
export function enqueue(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  if (state.values.length >= QUEUE_CAPACITY) {
    return failure(
      state,
      'dataStructures:visualizer.errors.full',
      { capacity: QUEUE_CAPACITY },
      `Queue overflow: capacity is ${QUEUE_CAPACITY}`,
    );
  }

  const rear = state.values.length;
  const next = [...state.values, value];
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.queueEnqueue',
        msgParams: { value },
        msg: `Enqueue ${value}`,
        state: snapshot(state.values),
        operation: 'enqueue',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.queuePlaced',
        msgParams: { value, index: rear },
        msg: `Place ${value} at the rear position ${rear}`,
        state: snapshot(next),
        highlight: rear,
        operation: 'enqueue',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.queueRear',
        msgParams: { index: rear + 1 },
        msg: `REAR moves to ${rear + 1}`,
        state: snapshot(next),
        highlight: rear,
        operation: 'enqueue',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.queueDone',
        msg: 'Enqueue complete',
        state: snapshot(next),
        highlight: rear,
        operation: 'enqueue',
      }),
    ],
  };
}

/**
 * Removes and reports the value at the front of the queue.
 *
 * @param {QueueState} state
 */
export function dequeue(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }): DsCommandResult {
  const size = state.values.length;
  if (size === 0) {
    return failure(state, 'dataStructures:visualizer.errors.underflow', {}, 'Queue underflow: the queue is empty');
  }
  const removed = state.values[0];
  const next = state.values.slice(1);
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.queueDequeue',
        msg: 'Dequeue the front value',
        state: snapshot(state.values),
        highlight: 0,
        operation: 'dequeue',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.queueNotEmpty',
        msgParams: { count: size },
        msg: `The queue holds ${size} value(s)`,
        state: snapshot(state.values),
        highlight: 0,
        operation: 'dequeue',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.queueFront',
        msgParams: { value: String(removed) },
        msg: `FRONT holds ${removed}`,
        state: snapshot(state.values),
        highlight: 0,
        operation: 'dequeue',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.queueRemoved',
        msgParams: { value: String(removed) },
        msg: `Remove ${removed} and advance FRONT`,
        state: snapshot(next),
        highlight: 0,
        operation: 'dequeue',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.queueDone',
        msg: 'Dequeue complete',
        state: snapshot(next),
        operation: 'dequeue',
      }),
    ],
  };
}

/**
 * Highlights the front value without changing the queue.
 *
 * @param {QueueState} state
 */
export function peek(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }): DsCommandResult {
  if (state.values.length === 0) {
    return failure(state, 'dataStructures:visualizer.errors.underflow', {}, 'Queue underflow: the queue is empty');
  }
  return {
    state,
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.queuePeek',
        msg: 'Peek at the front value',
        state: snapshot(state.values),
        highlight: 0,
        operation: 'peek',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.queuePeeked',
        msgParams: { value: String(state.values[0]) },
        msg: `FRONT holds ${state.values[0]}`,
        state: snapshot(state.values),
        highlight: 0,
        found: 0,
        operation: 'peek',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.queueDone',
        msg: 'Peek complete',
        state: snapshot(state.values),
        highlight: 0,
        found: 0,
        operation: 'peek',
      }),
    ],
  };
}

/**
 * Replaces the queue with random two-digit values.
 *
 * @param {QueueState} state
 * @param {{ count?: number, random?: () => number }} [command]
 */
export function randomFill(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const count = Math.max(1, Math.min(QUEUE_CAPACITY, Number(command.count) || 5));
  const random = command.random ?? Math.random;
  const values = Array.from({ length: count }, () => String(Math.floor((random as () => number)() * 90) + 10));
  return {
    state: { values },
    steps: [
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.randomFill',
        msgParams: { count },
        msg: `Filled with ${count} random values`,
        state: snapshot(values),
        highlight: count - 1,
        operation: 'randomFill',
      }),
    ],
  };
}

/**
 * Removes every queued value.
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

export const queueCommands = Object.freeze({
  enqueue,
  dequeue,
  peek,
  randomFill,
  clear,
});
