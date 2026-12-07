import { createStructureEngine } from '../../../features/data-structures/engine/index.js';
import {
  HASH_STRATEGIES,
  createTable,
  insert,
  remove,
  resize,
  search,
} from '../../../features/hashing/engine/index.js';
import type { CourseItemFactory } from '../createCourseFactory';
import { createCommandBus } from './commandBus';

interface HashCommandParams {
  key: number | string;
}

/**
 * Builds a linked-list factory for one visual variant.
 */
function createLinkedListFactory(variant: string, title = 'Linked List'): CourseItemFactory {
  return {
    family: 'linked-list',
    title,
    createEngine: () => createStructureEngine('linked-list', variant),
    createCommandBus,
  };
}

/**
 * Engine-backed item factories for the Data Structure course. Engines are plain
 * functional objects shared with the visualizer feature; no class instances.
 */
export const DS_ITEM_FACTORIES: Readonly<Record<string, CourseItemFactory>> = Object.freeze({
  array: {
    family: 'array',
    title: 'Array',
    createEngine: () => createStructureEngine('array'),
    createCommandBus,
  },
  stack: {
    family: 'stack',
    title: 'Stack',
    createEngine: () => createStructureEngine('stack'),
    createCommandBus,
  },
  queue: {
    family: 'queue',
    title: 'Queue',
    createEngine: () => createStructureEngine('queue'),
    createCommandBus,
  },
  'singly-ll': createLinkedListFactory('singly'),
  'doubly-ll': createLinkedListFactory('doubly'),
  'circular-ll': createLinkedListFactory('circular'),
  'ordered-ll': createLinkedListFactory('ordered'),
  hashing: {
    family: 'hashing',
    title: 'Hash Table',
    createEngine: () => ({
      kind: 'hashing',
      strategies: [...HASH_STRATEGIES],
      createTable,
      getState: (table: Parameters<typeof insert>[0]) => table,
      commands: {
        insert: (table: Parameters<typeof insert>[0], params: HashCommandParams) => insert(table, params.key),
        search: (table: Parameters<typeof insert>[0], params: HashCommandParams) => search(table, params.key),
        remove: (table: Parameters<typeof insert>[0], params: HashCommandParams) => remove(table, params.key),
        resize: (table: Parameters<typeof resize>[0]) => resize(table),
      },
    }),
    createCommandBus,
  },
});

/**
 * Legacy URL/type aliases mapped to canonical item factory keys.
 */
export const DS_TYPE_ALIASES: Readonly<Record<string, string>> = Object.freeze({
  'linked-list': 'singly-ll',
  linkedlist: 'singly-ll',
});

/**
 * Course topic identifiers mapped to engine-backed item factory keys.
 */
export const DS_TOPIC_ITEM_MAP: Readonly<Record<string, string>> = Object.freeze({
  arrays: 'array',
  stacks: 'stack',
  queues: 'queue',
  'linked-lists': 'singly-ll',
  hashing: 'hashing',
});
