// @ts-check

import { arrayCode, arrayCommands, createArrayState, ARRAY_CAPACITY } from './array';
import { queueCode, queueCommands, createQueueState, QUEUE_CAPACITY } from './queue';
import { stackCode, stackCommands, createStackState, STACK_CAPACITY } from './stack';
import {
  LINKED_LIST_VARIANTS,
  createLinkedListState,
  linkedListCode,
  linkedListCommands,
  normalizeVariant,
} from './linkedList';

/**
 * @typedef {Object} StructureSpec
 * @property {string} id Canonical structure id.
 * @property {string} kind Renderer family.
 * @property {string} algorithmId Registry id used for complexity metadata.
 * @property {(string | null)} variant Linked-list variant, when applicable.
 * @property {number | null} capacity Visual capacity, when bounded.
 * @property {Record<string, Function>} commands Command functions keyed by operation.
 * @property {Record<string, Record<string, string[]>>} code Code snippets per operation and language.
 * @property {(variant?: string) => { values: unknown[] }} createState Builds a fresh empty state.
 */

/** @type {Record<string, StructureSpec>} */
export const STRUCTURES = Object.freeze({
  array: {
    id: 'array',
    kind: 'array',
    algorithmId: 'array-ds',
    variant: null,
    capacity: ARRAY_CAPACITY,
    commands: arrayCommands,
    code: arrayCode,
    createState: createArrayState,
  },
  stack: {
    id: 'stack',
    kind: 'stack',
    algorithmId: 'stack-ds',
    variant: null,
    capacity: STACK_CAPACITY,
    commands: stackCommands,
    code: stackCode,
    createState: createStackState,
  },
  queue: {
    id: 'queue',
    kind: 'queue',
    algorithmId: 'queue-ds',
    variant: null,
    capacity: QUEUE_CAPACITY,
    commands: queueCommands,
    code: queueCode,
    createState: createQueueState,
  },
  'linked-list': {
    id: 'linked-list',
    kind: 'linked-list',
    algorithmId: 'singly-ll',
    variant: 'singly',
    capacity: null,
    commands: linkedListCommands,
    code: linkedListCode,
    createState: (variant = 'singly') => createLinkedListState(normalizeVariant(variant)),
  },
});

/**
 * Resolves URL ids, aliases, and registry ids to a structure and variant.
 *
 * @param {string} [rawId]
 * @returns {{ id: string, variant: string | null }}
 */
export function resolveStructure(rawId = 'array') {
  const map = {
    array: ['array', null],
    'array-ds': ['array', null],
    arrays: ['array', null],
    stack: ['stack', null],
    'stack-ds': ['stack', null],
    stacks: ['stack', null],
    queue: ['queue', null],
    'queue-ds': ['queue', null],
    queues: ['queue', null],
    'linked-list': ['linked-list', 'singly'],
    linkedlist: ['linked-list', 'singly'],
    'linked-lists': ['linked-list', 'singly'],
    'singly-ll': ['linked-list', 'singly'],
    'doubly-ll': ['linked-list', 'doubly'],
    'circular-ll': ['linked-list', 'circular'],
    'ordered-ll': ['linked-list', 'ordered'],
  };
  const [id, variant] = map[rawId as keyof typeof map] ?? ['array', null];
  return { id, variant };
}

/**
 * Returns the spec plus its active variant and registry algorithm id.
 *
 * @param {string} [rawId]
 * @param {string} [variant]
 * @returns {{ spec: StructureSpec, id: string, variant: string | null, algorithmId: string }}
 */
export function getStructureSpec(rawId?: string, variant?: string | null) {
  const resolved = resolveStructure(rawId);
  const spec = STRUCTURES[resolved.id as keyof typeof STRUCTURES] ?? STRUCTURES.array;
  const activeVariant = spec.id === 'linked-list'
    ? normalizeVariant(variant ?? resolved.variant ?? 'singly')
    : null;
  const algorithmId = spec.id === 'linked-list' ? `${activeVariant}-ll` : spec.algorithmId;
  return { spec, id: spec.id, variant: activeVariant, algorithmId };
}

/**
 * Builds the plain functional engine object consumed by the course factory.
 *
 * @param {string} [rawId]
 * @param {string} [variant]
 */
export function createStructureEngine(rawId: string, variant?: string) {
  const { spec, id, variant: activeVariant, algorithmId } = getStructureSpec(rawId, variant);
  return Object.freeze({
    id,
    kind: spec.kind,
    variant: activeVariant,
    algorithmId,
    commands: spec.commands,
    code: spec.code,
    capacity: spec.capacity,
    createState: () => spec.createState(activeVariant ?? undefined),
  });
}

export { LINKED_LIST_VARIANTS };
