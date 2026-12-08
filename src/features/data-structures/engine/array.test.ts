import { describe, it, expect } from 'vitest';
import { arrayCode, arrayCommands, createArrayState } from './array';

const valuesOf = (state: { values: (string | number)[] }) => state.values;

describe('array engine', () => {
  it('provides C++ code for every operation', () => {
    for (const operation of ['insert', 'delete', 'update', 'search']) {
      expect((arrayCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp).toBeDefined();
      expect((arrayCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp.join('\n')).toMatch(/\b(void|int|#include)\b/);
    }
  });

  it('starts empty', () => {
    const state = createArrayState();
    expect(valuesOf(state)).toEqual([]);
  });

  it('inserts a value at an index', () => {
    let state = createArrayState();
    state = arrayCommands.insert(state, { value: 42, index: 0 }).state;
    state = arrayCommands.insert(state, { value: 7, index: 1 }).state;

    expect(valuesOf(state)).toEqual([42, 7]);
  });

  it('rejects indexes beyond the current length instead of silently appending', () => {
    let state = createArrayState();
    for (const value of [10, 20, 30]) state = arrayCommands.insert(state, { value }).state;

    expect(arrayCommands.insert(state, { value: 99, index: 7 }).error).toBeDefined();
    expect(arrayCommands.insert(state, { value: 99, index: -1 }).error).toBeDefined();
    expect(arrayCommands.insert(state, { value: 99, index: 1.5 }).error).toBeDefined();
    expect(valuesOf(state)).toEqual([10, 20, 30]);
  });

  it('allows insertion exactly at the current length', () => {
    let state = createArrayState();
    state = arrayCommands.insert(state, { value: 10 }).state;
    state = arrayCommands.insert(state, { value: 20 }).state;
    const result = arrayCommands.insert(state, { value: 30, index: 2 });

    expect(result.error).toBeUndefined();
    expect(valuesOf(result.state)).toEqual([10, 20, 30]);
  });

  it('does not insert an empty value', () => {
    const state = createArrayState();
    expect(arrayCommands.insert(state, { value: '' }).error).toBeDefined();
    expect(arrayCommands.insert(state, { value: null }).error).toBeDefined();
    expect(valuesOf(state)).toEqual([]);
  });

  it('inserts in the middle', () => {
    let state = createArrayState();
    for (const [value, index] of [[1, 0], [3, 1], [2, 1]]) {
      state = arrayCommands.insert(state, { value, index }).state;
    }
    expect(valuesOf(state)).toEqual([1, 2, 3]);
  });

  it('overwrites a value at an index', () => {
    let state = arrayCommands.insert(createArrayState(), { value: 1 }).state;
    state = arrayCommands.update(state, { index: 0, value: 99 }).state;
    expect(valuesOf(state)).toEqual([99]);
  });

  it('ignores a write to an index that does not exist', () => {
    const state = arrayCommands.insert(createArrayState(), { value: 1 }).state;
    expect(arrayCommands.update(state, { index: 5, value: 99 }).error).toBeDefined();
    expect(valuesOf(state)).toEqual([1]);
  });

  it('deletes a value and reports it', () => {
    let state = createArrayState();
    state = arrayCommands.insert(state, { value: 1 }).state;
    state = arrayCommands.insert(state, { value: 2 }).state;

    const result = arrayCommands.remove(state, { index: 0 });
    expect(valuesOf(result.state)).toEqual([2]);
    expect(result.steps.some((step) => step.msg.includes('1'))).toBe(true);
  });

  it('reports an error when deleting an index that does not exist', () => {
    const state = arrayCommands.insert(createArrayState(), { value: 1 }).state;
    expect(arrayCommands.remove(state, { index: 9 }).error).toBeDefined();
    expect(valuesOf(state)).toEqual([1]);
  });

  it('clears every value', () => {
    let state = createArrayState();
    state = arrayCommands.insert(state, { value: 1 }).state;
    state = arrayCommands.insert(state, { value: 2 }).state;
    state = arrayCommands.clear(state).state;
    expect(valuesOf(state)).toEqual([]);
  });

  it('searches and reports the found index', () => {
    let state = createArrayState();
    for (const value of [4, 8, 15]) state = arrayCommands.insert(state, { value }).state;

    const hit = arrayCommands.search(state, { value: '15' });
    expect(hit.steps.at(-1)?.found).toBe(2);

    const miss = arrayCommands.search(state, { value: '99' });
    expect(miss.steps.at(-1)?.found).toBe(-1);
  });

  it('gives every step a snapshot and narration', () => {
    const result = arrayCommands.insert(createArrayState(), { value: 5 });
    for (const step of result.steps) {
      expect(Array.isArray(step.state.values)).toBe(true);
      expect(step.msgKey || step.msg).toBeTruthy();
    }
  });
});
