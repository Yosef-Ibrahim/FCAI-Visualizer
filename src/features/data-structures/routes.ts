// @ts-check

import { Binary, GitBranch, Layers, Workflow } from 'lucide-react';

const load = () => import('./DataStructuresPage');
const course = { group: 'courses', course: 'data-structure' };

/** @type {Record<string, string>} */
const TYPE_TITLE_KEYS = {
  array: 'types.array.label',
  stack: 'types.stack.label',
  queue: 'types.queue.label',
  'singly-ll': 'types.singly.label',
  'doubly-ll': 'types.doubly.label',
  'circular-ll': 'types.circular.label',
  'ordered-ll': 'types.ordered.label',
};

/**
 * @param {Record<string, string>} params
 * @returns {string | null}
 */
export function dataStructureTypeTitleKey(params: Record<string, string>): string | null {
  const key = TYPE_TITLE_KEYS[params.type as keyof typeof TYPE_TITLE_KEYS];
  return key ? `dataStructures:${key}` : null;
}

/**
 * Route table for the data-structure feature. `props.fixedType` pins the
 * course routes; the legacy `/data-structures/:type` route reads its slug.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const DS_ROUTES = Object.freeze([
  {
    id: 'ds-arrays',
    path: 'courses/data-structure/arrays',
    load,
    props: { fixedType: 'array' },
    titleKey: 'catalog:topic.arrays.title',
    nav: { ...course, topic: 'arrays', labelKey: 'catalog:topic.arrays.title', icon: Binary, order: 11 },
  },
  {
    id: 'ds-stacks',
    path: 'courses/data-structure/stacks',
    load,
    props: { fixedType: 'stack' },
    titleKey: 'catalog:topic.stacks.title',
    nav: { ...course, topic: 'stacks', labelKey: 'catalog:topic.stacks.title', icon: Layers, order: 12 },
  },
  {
    id: 'ds-queues',
    path: 'courses/data-structure/queues',
    load,
    props: { fixedType: 'queue' },
    titleKey: 'catalog:topic.queues.title',
    nav: { ...course, topic: 'queues', labelKey: 'catalog:topic.queues.title', icon: Workflow, order: 13 },
  },
  {
    id: 'ds-linked-lists',
    path: 'courses/data-structure/linked-lists',
    load,
    props: { fixedType: 'singly-ll' },
    titleKey: 'catalog:topic.linked-lists.title',
    nav: { ...course, topic: 'linked-lists', labelKey: 'catalog:topic.linked-lists.title', icon: GitBranch, order: 14 },
  },
  {
    id: 'ds-legacy',
    path: 'data-structures',
    load,
    titleKey: 'routes.data-structures',
    legacy: true,
  },
  {
    id: 'ds-legacy-type',
    path: 'data-structures/:type',
    load,
    titleKey: dataStructureTypeTitleKey,
    legacy: true,
    samples: { type: 'array' },
  },
]);

/** Canonical course slug for a structure/variant pair. */
export const DS_TOPIC_SLUGS = Object.freeze({
  array: 'arrays',
  stack: 'stacks',
  queue: 'queues',
  'linked-list': 'linked-lists',
});

export default DS_ROUTES;
