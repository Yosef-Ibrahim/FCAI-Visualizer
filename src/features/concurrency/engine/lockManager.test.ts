import { describe, expect, it } from 'vitest';
import {
  canGrant,
  cloneTable,
  covers,
  enqueue,
  grant,
  hasConflict,
  isCompatible,
  queueHeads,
  release,
  releaseItem,
  type LockTable,
} from './lockManager';

describe('lock compatibility', () => {
  it('only allows S with S', () => {
    expect(isCompatible('S', 'S')).toBe(true);
    expect(isCompatible('S', 'X')).toBe(false);
    expect(isCompatible('X', 'S')).toBe(false);
    expect(isCompatible('X', 'X')).toBe(false);
  });

  it('lets an X holder cover a read but not the other way round', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'X');
    expect(covers(table.x, 1, 'S')).toBe(true);
    expect(covers(table.x, 1, 'X')).toBe(true);

    const shared: LockTable = {};
    grant(shared, 'y', 1, 'S');
    expect(covers(shared.y, 1, 'S')).toBe(true);
    expect(covers(shared.y, 1, 'X')).toBe(false);
  });

  it('reports blocking holders and compatibility', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'S');
    expect(hasConflict(table.x, 2, 'S')).toBe(false);
    expect(hasConflict(table.x, 2, 'X')).toBe(true);
    expect(canGrant(table.x, 2, 'S')).toBe(true);
    expect(canGrant(table.x, 2, 'X')).toBe(false);
  });
});

describe('granting and queueing', () => {
  it('upgrades a shared holder in place', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'S');
    grant(table, 'x', 1, 'X');
    expect(table.x).toEqual({ mode: 'X', holders: [1], queue: [] });
  });

  it('keeps the queue FIFO and reports heads in item order', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'X');
    enqueue(table, 'x', 3);
    enqueue(table, 'x', 2);
    enqueue(table, 'y', 4);
    expect(table.x.queue).toEqual([3, 2]);
    expect(queueHeads(table)).toEqual([
      { item: 'x', tx: 3 },
      { item: 'y', tx: 4 },
    ]);
  });

  it('drops a transaction from every holder list and queue on release', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'X');
    enqueue(table, 'x', 2);
    grant(table, 'y', 2, 'S');
    expect(release(table, 2)).toEqual(['y']);
    expect(table.x).toEqual({ mode: 'X', holders: [1], queue: [] });
    expect(table.y).toBeUndefined();
  });

  it('releases a single item and removes empty slots', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'S');
    expect(releaseItem(table, 'x', 1)).toBe(true);
    expect(table.x).toBeUndefined();
    expect(releaseItem(table, 'x', 1)).toBe(false);
  });

  it('clones deeply so snapshots cannot be mutated later', () => {
    const table: LockTable = {};
    grant(table, 'x', 1, 'S');
    const copy = cloneTable(table);
    grant(table, 'x', 2, 'S');
    table.x.queue.push(9);
    expect(copy.x).toEqual({ mode: 'S', holders: [1], queue: [] });
  });
});
