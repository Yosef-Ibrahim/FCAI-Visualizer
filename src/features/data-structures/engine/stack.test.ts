import { describe, it, expect } from 'vitest';
import { createStackState, stackCode, stackCommands, STACK_CAPACITY } from './stack';

const valuesOf = (state: { values: (string | number)[] }) => state.values;

describe('stack engine', () => {
  it('provides C++ code for every operation', () => {
    for (const operation of ['push', 'pop', 'peek']) {
      expect((stackCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp).toBeDefined();
      expect((stackCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp.join('\n')).toMatch(/\b(void|int|#include)\b/);
    }
  });

  it('starts empty', () => {
    expect(valuesOf(createStackState())).toEqual([]);
  });

  it('pushes values onto the top', () => {
    let state = createStackState();
    state = stackCommands.push(state, { value: 1 }).state;
    state = stackCommands.push(state, { value: 2 }).state;
    expect(valuesOf(state)).toEqual([1, 2]);
  });

  it('pops the last pushed value first (LIFO)', () => {
    let state = createStackState();
    for (const value of [1, 2, 3]) state = stackCommands.push(state, { value }).state;

    expect(valuesOf(stackCommands.pop(state).state)).toEqual([1, 2]);
    expect(valuesOf(stackCommands.pop(stackCommands.pop(state).state).state)).toEqual([1]);
  });

  it('reports underflow when popping an empty stack', () => {
    expect(stackCommands.pop(createStackState()).error).toBeDefined();
  });

  it('reports overflow at capacity', () => {
    let state = createStackState();
    for (let i = 0; i < STACK_CAPACITY; i++) state = stackCommands.push(state, { value: i }).state;
    expect(stackCommands.push(state, { value: 99 }).error).toBeDefined();
  });

  it('peeks at the top without changing the stack', () => {
    let state = createStackState();
    for (const value of [1, 2]) state = stackCommands.push(state, { value }).state;
    const result = stackCommands.peek(state);
    expect(result.steps.at(-1)?.found).toBe(1);
    expect(valuesOf(result.state)).toEqual([1, 2]);
  });

  it('clears every value', () => {
    let state = createStackState();
    state = stackCommands.push(state, { value: 1 }).state;
    expect(valuesOf(stackCommands.clear(state).state)).toEqual([]);
  });
});
