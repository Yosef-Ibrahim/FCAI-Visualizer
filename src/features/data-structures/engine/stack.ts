export interface DsCommandResult<T = { values: Array<number | string>; capacity?: number; [key: string]: unknown }> { state: T; steps: Array<{ msg: string; state: T; [key: string]: unknown }>; error?: { key?: string; params?: Record<string, unknown>; msg?: string }; [key: string]: unknown; }
// @ts-check

import { failure, makeStep, normalizeValue, snapshot } from './trace';

/** Maximum number of frames drawn before the visualizer reports overflow. */
export const STACK_CAPACITY = 10;

/** @typedef {{ values: unknown[] }} StackState */

/** @returns {StackState} */
export function createStackState(): { values: (string | number)[]; capacity?: number; [key: string]: unknown } {
  return { values: [] };
}

/** Code snippets for the stack operations, aligned with the emitted lines. */
export const stackCode = {
  push: {
    js: ['function push(stack, value) {', '  stack.push(value);', '  return stack.length; // O(1)', '}'],
    python: ['def push(stack, value):', '    stack.append(value)', '    return len(stack)  # O(1)', ''],
    cpp: [
      '#include <vector>',
      'using namespace std;',
      'void push(vector<int>& stack, int value) {',
      '  stack.push_back(value); // O(1) amortized',
    ],
  },
  pop: {
    js: [
      'function pop(stack) {',
      '  if (stack.length === 0) throw new Error("Underflow");',
      '  return stack.pop(); // O(1)',
      '}',
      '',
    ],
    python: [
      'def pop(stack):',
      '    if not stack: raise IndexError("Underflow")',
      '    return stack.pop()  # O(1)',
      '',
      '',
    ],
    cpp: [
      '#include <vector>',
      '#include <stdexcept>',
      'int pop(vector<int>& stack) {',
      '  if (stack.empty()) throw underflow_error("Stack is empty");',
      '  int value = stack.back(); stack.pop_back(); return value;',
    ],
  },
  peek: {
    js: ['function peek(stack) {', '  if (stack.length === 0) return null;', '  return stack[stack.length - 1]; // O(1)', '}'],
    python: ['def peek(stack):', '    if not stack: return None', '    return stack[-1]  # O(1)', ''],
    cpp: [
      '#include <vector>',
      'using namespace std;',
      'int peek(const vector<int>& stack) {',
      '  return stack.empty() ? -1 : stack.back(); // O(1)',
    ],
  },
};

/**
 * Pushes a value on top of the stack.
 *
 * @param {StackState} state
 * @param {{ value?: unknown }} command
 */
export function push(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const value = normalizeValue(command.value);
  if (value === null) {
    return failure(state, 'dataStructures:visualizer.errors.invalidValue', {}, 'Enter a value first');
  }
  if (state.values.length >= STACK_CAPACITY) {
    return failure(
      state,
      'dataStructures:visualizer.errors.full',
      { capacity: STACK_CAPACITY },
      `Stack overflow: capacity is ${STACK_CAPACITY}`,
    );
  }

  const top = state.values.length;
  const next = [...state.values, value];
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.stackPush',
        msgParams: { value },
        msg: `Push ${value} onto the stack`,
        state: snapshot(state.values),
        operation: 'push',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.stackPlaced',
        msgParams: { value, index: top },
        msg: `Place ${value} at index ${top}`,
        state: snapshot(next),
        highlight: top,
        operation: 'push',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.stackTop',
        msgParams: { index: top },
        msg: `TOP is now index ${top}`,
        state: snapshot(next),
        highlight: top,
        operation: 'push',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.stackDone',
        msg: 'Push complete',
        state: snapshot(next),
        highlight: top,
        operation: 'push',
      }),
    ],
  };
}

/**
 * Removes and reports the top value.
 *
 * @param {StackState} state
 */
export function pop(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }): DsCommandResult {
  const size = state.values.length;
  if (size === 0) {
    return failure(state, 'dataStructures:visualizer.errors.underflow', {}, 'Stack underflow: the stack is empty');
  }
  const top = size - 1;
  const removed = state.values[top];
  const next = state.values.slice(0, top);
  return {
    state: { values: next },
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.stackPop',
        msg: 'Pop the top value',
        state: snapshot(state.values),
        highlight: top,
        operation: 'pop',
      }),
      makeStep({
        line: 1,
        msgKey: 'dataStructures:visualizer.steps.stackNotEmpty',
        msgParams: { count: size },
        msg: `The stack holds ${size} value(s)`,
        state: snapshot(state.values),
        highlight: top,
        operation: 'pop',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.stackPopped',
        msgParams: { value: String(removed) },
        msg: `Return ${removed} from the top`,
        state: snapshot(state.values),
        highlight: top,
        operation: 'pop',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.stackLifted',
        msgParams: { value: String(removed) },
        msg: `Lift ${removed} off the stack`,
        state: snapshot(next),
        highlight: Math.max(0, next.length - 1),
        operation: 'pop',
      }),
      makeStep({
        line: 4,
        msgKey: 'dataStructures:visualizer.steps.stackDone',
        msg: 'Pop complete',
        state: snapshot(next),
        operation: 'pop',
      }),
    ],
  };
}

/**
 * Highlights the top value without changing the stack.
 *
 * @param {StackState} state
 */
export function peek(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }): DsCommandResult {
  const size = state.values.length;
  if (size === 0) {
    return failure(state, 'dataStructures:visualizer.errors.underflow', {}, 'Stack underflow: the stack is empty');
  }
  const top = size - 1;
  return {
    state,
    steps: [
      makeStep({
        line: 0,
        msgKey: 'dataStructures:visualizer.steps.stackPeek',
        msg: 'Peek at the top value',
        state: snapshot(state.values),
        highlight: top,
        operation: 'peek',
      }),
      makeStep({
        line: 2,
        msgKey: 'dataStructures:visualizer.steps.stackPeeked',
        msgParams: { value: String(state.values[top]), index: top },
        msg: `TOP holds ${state.values[top]} at index ${top}`,
        state: snapshot(state.values),
        highlight: top,
        found: top,
        operation: 'peek',
      }),
      makeStep({
        line: 3,
        msgKey: 'dataStructures:visualizer.steps.stackDone',
        msg: 'Peek complete',
        state: snapshot(state.values),
        highlight: top,
        found: top,
        operation: 'peek',
      }),
    ],
  };
}

/**
 * Replaces the stack with random two-digit values.
 *
 * @param {StackState} state
 * @param {{ count?: number, random?: () => number }} [command]
 */
export function randomFill(state: { values: (string | number)[]; capacity?: number; [key: string]: unknown }, command: { value?: unknown; index?: unknown; count?: number; random?: () => number; [key: string]: unknown } = {}): DsCommandResult {
  const count = Math.max(1, Math.min(STACK_CAPACITY, Number(command.count) || 5));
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
 * Removes every frame.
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

export const stackCommands = Object.freeze({
  push,
  pop,
  peek,
  randomFill,
  clear,
});
