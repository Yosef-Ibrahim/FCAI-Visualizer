// @ts-check

import { describe, expect, it } from 'vitest';
import {
  graphNodes,
  graphSummary,
  operationSummary,
  parseGraph,
  parseOperations,
  parseTarget,
  parseValues,
  randomDistinctValues,
} from './parsing';

describe('parseGraph', () => {
  it('parses edges, defaults weights and keeps the requested start', () => {
    const graph = parseGraph('A-B:4, B-C', 'C');
    expect(graph.nodes).toEqual(['A', 'B', 'C']);
    expect(graph.edges).toEqual([['A', 'B', 4], ['B', 'C', 1]]);
    expect(graph.start).toBe('C');
  });

  it('falls back to the first node when the start is unknown', () => {
    expect(parseGraph('A-B', 'Z').start).toBe('A');
  });

  it('rejects an empty graph, bad items and self loops', () => {
    expect(() => parseGraph('', 'A')).toThrow(/graphEmpty/);
    expect(() => parseGraph('A=>B', 'A')).toThrow(/graphItem/);
    expect(() => parseGraph('A-A', 'A')).toThrow(/selfLoop/);
  });

  it('rejects out-of-range weights and mirrored duplicates', () => {
    expect(() => parseGraph('A-B:0', 'A')).toThrow(/weightRange/);
    expect(() => parseGraph('A-B:1000', 'A')).toThrow(/weightRange/);
    expect(() => parseGraph('A-B, B-A', 'A')).toThrow(/duplicateEdge/);
  });

  it('enforces the node and edge limits', () => {
    const nodes = Array.from({ length: 13 }, (_, index) => String.fromCharCode(65 + index));
    const chain = nodes.slice(1).map((node, index) => `${nodes[index]}-${node}`).join(', ');
    expect(() => parseGraph(chain, 'A')).toThrow(/tooManyNodes/);
    const many: string[] = [];
    for (let from = 0; from < 7 && many.length < 25; from += 1) {
      for (let to = from + 1; to < 8 && many.length < 25; to += 1) many.push(`N${from}-N${to}`);
    }
    expect(() => parseGraph(many.join(', '), 'N0')).toThrow(/tooManyEdges/);
  });

  it('lists graph nodes from any edge text and summarises a graph', () => {
    expect(graphNodes('A-B:4, B-C, broken')).toEqual(['A', 'B', 'C']);
    expect(graphSummary({ nodes: ['A', 'B'], edges: [['A', 'B', 1]], start: 'A' }))
      .toBe('2 nodes · 1 edges · start A');
  });
});

describe('parseOperations', () => {
  it('maps insert/push/enqueue and delete/pop/dequeue', () => {
    expect(parseOperations('insert 5, push 6, enqueue 7, delete, pop, dequeue')).toEqual([
      { op: 'insert', value: 5 },
      { op: 'insert', value: 6 },
      { op: 'insert', value: 7 },
      { op: 'delete' },
      { op: 'delete' },
      { op: 'delete' },
    ]);
  });

  it('rejects unknown items and missing insert operations', () => {
    expect(() => parseOperations('')).toThrow(/opEmpty/);
    expect(() => parseOperations('append 4')).toThrow(/opItem/);
    expect(() => parseOperations('insert')).toThrow(/opValue/);
    expect(() => parseOperations('delete 4')).toThrow(/opNoValue/);
    expect(() => parseOperations('delete, delete')).toThrow(/needsInsert/);
  });

  it('enforces value bounds and the operation cap', () => {
    expect(() => parseOperations('insert 1000')).toThrow(/opRange/);
    const many = Array.from({ length: 25 }, () => 'insert 1').join(', ');
    expect(() => parseOperations(many)).toThrow(/tooManyOps/);
  });

  it('summarises operations', () => {
    expect(operationSummary([{ op: 'insert', value: 1 }, { op: 'delete' }])).toBe('insert 1 → delete');
  });
});

describe('values and targets', () => {
  it('parses a numeric list and enforces the caps', () => {
    expect(parseValues('1, 2,3', { max: 3, errorKey: 'errors.arrayRange' })).toEqual([1, 2, 3]);
    expect(() => parseValues('1,,2', { max: 5, errorKey: 'errors.arrayRange' })).toThrow(/arrayRange/);
    expect(() => parseValues('1,2,3', { max: 2, errorKey: 'errors.arrayRange' })).toThrow(/arrayRange/);
    expect(() => parseValues('100', { max: 2, errorKey: 'errors.arrayRange', maxValue: 99, valueKey: 'errors.arrayValues' }))
      .toThrow(/arrayValues/);
  });

  it('parses targets within range', () => {
    expect(parseTarget(' 35 ')).toBe(35);
    expect(() => parseTarget('x')).toThrow(/target/);
    expect(() => parseTarget('100')).toThrow(/target/);
  });

  it('generates the requested number of distinct values', () => {
    const values = randomDistinctValues(7).split(', ');
    expect(values).toHaveLength(7);
    expect(new Set(values).size).toBe(7);
  });
});
