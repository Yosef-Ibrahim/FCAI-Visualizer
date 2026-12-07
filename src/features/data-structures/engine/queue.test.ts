import { describe, it, expect } from 'vitest';
import { createQueueState, queueCode, queueCommands, QUEUE_CAPACITY } from './queue';

const valuesOf = (state: { values: (string | number)[] }) => state.values;

describe('queue engine', () => {
  it('provides C++ code for every operation', () => {
    for (const operation of ['enqueue', 'dequeue', 'peek']) {
      expect((queueCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp).toBeDefined();
      expect((queueCode as Record<string, { js: string[]; python: string[]; cpp: string[] }>)[operation].cpp.join('\n')).toMatch(/\b(void|int|#include)\b/);
    }
  });

  it('starts empty', () => {
    expect(valuesOf(createQueueState())).toEqual([]);
  });

  it('appends values at the back', () => {
    let state = createQueueState();
    state = queueCommands.enqueue(state, { value: 1 }).state;
    state = queueCommands.enqueue(state, { value: 2 }).state;
    expect(valuesOf(state)).toEqual([1, 2]);
  });

  it('removes the first value first (FIFO)', () => {
    let state = createQueueState();
    for (const value of [1, 2, 3]) state = queueCommands.enqueue(state, { value }).state;

    expect(valuesOf(queueCommands.dequeue(state).state)).toEqual([2, 3]);
  });

  it('reports underflow when dequeuing an empty queue', () => {
    expect(queueCommands.dequeue(createQueueState()).error).toBeDefined();
  });

  it('reports overflow at capacity', () => {
    let state = createQueueState();
    for (let i = 0; i < QUEUE_CAPACITY; i++) state = queueCommands.enqueue(state, { value: i }).state;
    expect(queueCommands.enqueue(state, { value: 99 }).error).toBeDefined();
  });

  it('peeks at the front', () => {
    let state = createQueueState();
    for (const value of [1, 2]) state = queueCommands.enqueue(state, { value }).state;
    expect(queueCommands.peek(state).steps.at(-1)?.found).toBe(0);
  });

  it('clears every value', () => {
    const state = queueCommands.enqueue(createQueueState(), { value: 1 }).state;
    expect(valuesOf(queueCommands.clear(state).state)).toEqual([]);
  });
});
