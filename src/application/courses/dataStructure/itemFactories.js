// @ts-check

import { createStructureEngine } from '../../../features/data-structures/engine/index.js';
import {
  HASH_STRATEGIES,
  createTable,
  insert,
  remove,
  resize,
  search,
} from '../../../features/hashing/engine/index.js';
import { createCommandBus } from './commandBus.js';

/**
 * @typedef {import('../createCourseFactory.js').CourseItemFactory} CourseItemFactory
 */

/**
 * Builds a linked-list factory for one visual variant.
 *
 * @param {string} variant Engine variant.
 * @param {string} [title]
 * @returns {CourseItemFactory}
 */
function createLinkedListFactory(variant, title = 'Linked List') {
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
 *
 * @type {Record<string, CourseItemFactory>}
 */
export const DS_ITEM_FACTORIES = Object.freeze({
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
      getState: (table) => table,
      commands: {
        insert: (table, params) => insert(table, params.key),
        search: (table, params) => search(table, params.key),
        remove: (table, params) => remove(table, params.key),
        resize: (table) => resize(table),
      },
    }),
    createCommandBus,
  },
});

/**
 * Legacy URL/type aliases mapped to canonical item factory keys.
 *
 * @type {Record<string, string>}
 */
export const DS_TYPE_ALIASES = Object.freeze({
  'linked-list': 'singly-ll',
  linkedlist: 'singly-ll',
});

/**
 * Course topic identifiers mapped to engine-backed item factory keys.
 *
 * @type {Record<string, string>}
 */
export const DS_TOPIC_ITEM_MAP = Object.freeze({
  arrays: 'array',
  stacks: 'stack',
  queues: 'queue',
  'linked-lists': 'singly-ll',
  hashing: 'hashing',
});
