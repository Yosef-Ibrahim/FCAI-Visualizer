// @ts-check

import { ArrayDS } from '../../../algorithms/dataStructures/ArrayDS.js';
import { StackDS } from '../../../algorithms/dataStructures/StackDS.js';
import { QueueDS } from '../../../algorithms/dataStructures/QueueDS.js';
import { LinkedListDS } from '../../../algorithms/dataStructures/LinkedListDS.js';
import { createCommandBus } from './commandBus.js';

/**
 * @typedef {import('../createCourseFactory.js').CourseItemFactory} CourseItemFactory
 */

/**
 * Builds a linked-list factory for one visual variant.
 *
 * @param {string} variant Engine `type` value.
 * @param {string} [title]
 * @returns {CourseItemFactory}
 */
function createLinkedListFactory(variant, title = 'Linked List') {
  return {
    family: 'linked-list',
    title,
    createEngine: () => {
      const engine = new LinkedListDS();
      engine.type = variant;
      return engine;
    },
    createCommandBus,
  };
}

/**
 * Engine-backed item factories for the Data Structure course.
 * Only arrays, stacks, queues, and linked lists have canvas engines today;
 * the remaining course topics are represented by the factory as information
 * items so every topic resolves through the same interface.
 *
 * @type {Record<string, CourseItemFactory>}
 */
export const DS_ITEM_FACTORIES = Object.freeze({
  array: {
    family: 'array',
    title: 'Array',
    createEngine: () => new ArrayDS(),
    createCommandBus,
  },
  stack: {
    family: 'stack',
    title: 'Stack',
    createEngine: () => new StackDS(),
    createCommandBus,
  },
  queue: {
    family: 'queue',
    title: 'Queue',
    createEngine: () => new QueueDS(),
    createCommandBus,
  },
  'singly-ll': createLinkedListFactory('singly'),
  'doubly-ll': createLinkedListFactory('doubly'),
  'circular-ll': createLinkedListFactory('circular'),
  'ordered-ll': createLinkedListFactory('ordered'),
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
});
