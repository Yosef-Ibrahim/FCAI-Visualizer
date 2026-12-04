// @ts-check

/**
 * Route table for the data-structure feature. `fixedType` pins the course
 * routes; the legacy `/data-structures/:type` route reads its slug from params.
 *
 * @type {{ path: string, fixedType?: string }[]}
 */
export const DS_ROUTES = Object.freeze([
  { path: 'courses/data-structure/arrays', fixedType: 'array' },
  { path: 'courses/data-structure/stacks', fixedType: 'stack' },
  { path: 'courses/data-structure/queues', fixedType: 'queue' },
  { path: 'courses/data-structure/linked-lists', fixedType: 'singly-ll' },
  { path: 'data-structures' },
  { path: 'data-structures/:type' },
]);

/** Canonical course slug for a structure/variant pair. */
export const DS_TOPIC_SLUGS = Object.freeze({
  array: 'arrays',
  stack: 'stacks',
  queue: 'queues',
  'linked-list': 'linked-lists',
});

export default DS_ROUTES;
