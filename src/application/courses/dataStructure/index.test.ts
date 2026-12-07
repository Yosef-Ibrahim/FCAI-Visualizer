import { describe, expect, it, vi } from 'vitest';
import { dataStructureCourse } from '../../../data/courses';
import { createCourseFactory } from '../createCourseFactory';
import { dataStructureCourseFactory } from './index';
import {
  createCommandBus,
  createTraceCommand,
} from './commandBus';
import { runOperationTemplate } from './operationTemplate';

const CODE = { js: ['line'], python: ['line'], cpp: ['line'] };

describe('Data Structure Abstract Factory', () => {
  it('resolves every Data Structure course topic', () => {
    const topics = dataStructureCourseFactory.listItems();
    expect(topics).toHaveLength(dataStructureCourse.topics.length);
    expect(topics).toHaveLength(8);
    expect(topics.map((topic) => topic.id)).toContain('hashing');

    for (const topic of topics) {
      expect(dataStructureCourseFactory.hasItem(topic.id)).toBe(true);
      expect(dataStructureCourseFactory.createItem(topic.id).id).toBe(topic.id);
    }
  });

  it('creates engine-backed items for arrays, stacks, queues, and linked lists', () => {
    const expectations = [
      ['array', 'array'],
      ['stack', 'stack'],
      ['queue', 'queue'],
      ['linked-list', 'linked-list'],
      ['hashing', 'hashing'],
    ];

    for (const [type, kind] of expectations) {
      const item = dataStructureCourseFactory.createItem(type);
      const engine = item.createEngine() as Record<string, unknown>;
      expect(item.hasEngine).toBe(true);
      expect(engine.kind).toBe(kind);
      expect(Object.keys(engine.commands as Record<string, unknown>).length).toBeGreaterThan(0);
      expect(engine.constructor).toBe(Object);
    }
  });

  it('maps linked-list aliases to the right engine variant', () => {
    expect((dataStructureCourseFactory.createItem('doubly-ll').createEngine() as { variant: string }).variant).toBe('doubly');
    expect((dataStructureCourseFactory.createItem('circular-ll').createEngine() as { variant: string }).variant).toBe('circular');
    expect((dataStructureCourseFactory.createItem('ordered-ll').createEngine() as { variant: string }).variant).toBe('ordered');
    expect((dataStructureCourseFactory.createItem('linkedlist').createEngine() as { variant: string }).variant).toBe('singly');
  });

  it('shares one functional engine family across the four list variants', () => {
    const engines = ['singly-ll', 'doubly-ll', 'circular-ll', 'ordered-ll']
      .map((id) => dataStructureCourseFactory.createItem(id).createEngine()) as Array<{ kind: string; variant: string }>;

    expect(engines.every((engine) => engine.kind === 'linked-list')).toBe(true);
    expect(new Set(engines.map((engine) => engine.variant))).toEqual(new Set(['singly', 'doubly', 'circular', 'ordered']));
  });

  it('exposes hashing as a functional table engine', () => {
    const engine = dataStructureCourseFactory.createItem('hashing').createEngine() as { kind: string; strategies: string[]; createTable: (c: number, s: string) => unknown; commands: { insert: (t: unknown, p: { key: number }) => { ok: boolean; table: { buckets: Array<{ key?: number | null; chain?: number[]; [key: string]: unknown }> }; steps: unknown[] }; search: (t: unknown, p: { key: number }) => { found: boolean }; resize: (t: unknown) => { table: { capacity: number } } } };
    const hashEngine = engine as unknown as { kind: string; strategies: string[]; createTable: (c: number, s: string) => unknown; commands: { insert: (t: unknown, p: { key: number }) => { ok: boolean; table: { buckets: Array<{ key?: number | null; chain?: number[]; [key: string]: unknown }> }; steps: unknown[] }; search: (t: unknown, p: { key: number }) => { found: boolean }; resize: (t: unknown) => { table: { capacity: number } } } };
    expect(hashEngine.kind).toBe('hashing');
    expect(engine.constructor).toBe(Object);
    expect(hashEngine.strategies).toEqual(['chaining', 'linear', 'quadratic', 'double']);

    const empty = hashEngine.createTable(7, 'linear');
    const inserted = hashEngine.commands.insert(empty, { key: 10 });
    expect(inserted.table.buckets[3].key).toBe(10);
    expect(inserted.steps.length).toBeGreaterThan(0);
    expect(hashEngine.commands.search(inserted.table, { key: 10 }).found).toBe(true);
    expect(hashEngine.commands.resize(inserted.table).table.capacity).toBe(17);
  });

  it('returns informational items for topics without engines', () => {
    const sorting = dataStructureCourseFactory.createItem('sorting');
    expect(sorting.hasEngine).toBe(false);
    expect(sorting.family).toBe('topic');
    expect(sorting.createEngine()).toBeNull();
  });

  it('falls back to the default item for unknown identifiers', () => {
    const item = dataStructureCourseFactory.createItem('does-not-exist');
    expect(item.hasEngine).toBe(true);
    expect(item.family).toBe('array');
  });

  it('supports other courses through the same factory shape', () => {
    const factory = createCourseFactory({
      id: 'demo',
      topics: [{ id: 'one', title: 'One' }],
      itemFactories: {
        demo: { family: 'demo', title: 'Demo', createEngine: () => ({ ok: true }) },
      },
      topicItemMap: { one: 'demo' },
      defaultItemId: 'demo',
    });

    expect(factory.listItems()).toEqual([{ id: 'one', title: 'One' }]);
    expect(factory.createItem('one').createEngine()).toEqual({ ok: true });
    expect(factory.resolveItemId('one')).toBe('one');
  });
});

describe('operation template', () => {
  it('runs hooks in the fixed order', () => {
    const calls: string[] = [];
    const result = runOperationTemplate(
      {
        validate: () => { calls.push('validate'); return true; },
        before: () => calls.push('before'),
        execute: () => calls.push('execute'),
        after: () => calls.push('after'),
        finalize: () => calls.push('finalize'),
      },
      {},
    );

    expect(result.ok).toBe(true);
    expect(calls).toEqual(['validate', 'before', 'execute', 'after', 'finalize']);
  });

  it('skips execution when validation fails', () => {
    const execute = vi.fn();
    const result = runOperationTemplate(
      { validate: () => false, execute, finalize: () => {} },
      {},
    );

    expect(result).toMatchObject({ ok: false, skipped: true });
    expect(execute).not.toHaveBeenCalled();
  });

  it('reports errors and still finalizes', () => {
    const onError = vi.fn();
    const finalize = vi.fn();
    const error = new Error('boom');
    const result = runOperationTemplate(
      {
        execute: () => { throw error; },
        onError,
        finalize,
      },
      {},
    );

    expect(result.ok).toBe(false);
    expect(result.error).toBe(error);
    expect(onError).toHaveBeenCalledWith(error, {});
    expect(finalize).toHaveBeenCalledOnce();
  });
});

describe('trace command bus', () => {
  it('creates frozen trace commands', () => {
    const command = createTraceCommand({ code: CODE, steps: [{ line: 0, msg: 'go' }] });
    expect(Object.isFrozen(command)).toBe(true);
    expect(Object.isFrozen(command.steps)).toBe(true);
  });

  it('wraps the tracer and records executed commands', () => {
    const bus = createCommandBus();
    const runSteps = vi.fn();
    const wrapped = bus.wrap(runSteps);

    const result = wrapped(CODE, [{ line: 0, msg: 'go' }], { label: 'insert' });

    expect(result.ok).toBe(true);
    expect(runSteps).toHaveBeenCalledOnce();
    expect(bus.history()).toHaveLength(1);
    expect(bus.history()[0].label).toBe('insert');
  });

  it('skips empty traces without invoking the tracer', () => {
    const bus = createCommandBus();
    const runSteps = vi.fn();

    const result = bus.wrap(runSteps)(CODE, []);

    expect(result).toMatchObject({ ok: false, skipped: true });
    expect(runSteps).not.toHaveBeenCalled();
    expect(bus.history()).toEqual([]);
  });
});
