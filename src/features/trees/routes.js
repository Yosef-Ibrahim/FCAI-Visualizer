// @ts-check

import { TreePine } from 'lucide-react';

const load = () => import('./TreesPage.jsx');
const course = { group: 'courses', course: 'advanced-data-structure' };

/** @type {Record<string, string>} */
const TYPE_TITLE_KEYS = {
  bst: 'bst',
  avl: 'avl',
  rbt: 'red-black',
  'red-black': 'red-black',
  btree: 'btree',
  trie: 'trie',
  interval: 'interval',
};

/**
 * @param {Record<string, string>} params
 * @returns {string | null}
 */
export function treeTypeTitleKey(params) {
  const key = TYPE_TITLE_KEYS[params.type];
  return key ? `trees:visualizer.type.${key}.title` : null;
}

/**
 * Route table for the tree feature. `props.fixedType` pins a course route to
 * one tree; the bare `/trees/:type` routes read the type from the URL.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const TREE_ROUTES = Object.freeze([
  {
    id: 'trees-bst',
    path: 'courses/advanced-data-structure/trees',
    load,
    props: { fixedType: 'bst' },
    titleKey: 'routes.course-trees',
    nav: {
      ...course,
      topic: 'trees',
      labelKey: 'trees:visualizer.type.bst.title',
      icon: TreePine,
      order: 11,
    },
  },
  {
    id: 'trees-avl',
    path: 'courses/advanced-data-structure/avl-tree',
    load,
    props: { fixedType: 'avl' },
    titleKey: 'routes.course-avl-tree',
    nav: { ...course, topic: 'avl-tree', labelKey: 'routes.course-avl-tree', icon: TreePine, order: 12 },
  },
  {
    id: 'trees-red-black',
    path: 'courses/advanced-data-structure/red-black-tree',
    load,
    props: { fixedType: 'rbt' },
    titleKey: 'routes.course-red-black-tree',
    nav: { ...course, topic: 'red-black-tree', labelKey: 'routes.course-red-black-tree', icon: TreePine, order: 13 },
  },
  {
    id: 'trees-b-tree',
    path: 'courses/advanced-data-structure/b-tree',
    load,
    props: { fixedType: 'btree' },
    titleKey: 'catalog:topic.b-tree.title',
    nav: { ...course, topic: 'b-tree', labelKey: 'catalog:topic.b-tree.title', icon: TreePine, order: 14 },
  },
  {
    id: 'trees-trie',
    path: 'courses/advanced-data-structure/trie',
    load,
    props: { fixedType: 'trie' },
    titleKey: 'catalog:topic.trie.title',
    nav: { ...course, topic: 'trie', labelKey: 'catalog:topic.trie.title', icon: TreePine, order: 15 },
  },
  {
    id: 'trees-interval-tree',
    path: 'courses/advanced-data-structure/interval-tree',
    load,
    props: { fixedType: 'interval' },
    titleKey: 'catalog:topic.interval-tree.title',
    nav: {
      ...course,
      topic: 'interval-tree',
      labelKey: 'catalog:topic.interval-tree.title',
      icon: TreePine,
      order: 19,
    },
  },
  {
    id: 'trees-legacy',
    path: 'trees',
    load,
    titleKey: 'routes.trees',
    legacy: true,
  },
  {
    id: 'trees-legacy-type',
    path: 'trees/:type',
    load,
    titleKey: treeTypeTitleKey,
    legacy: true,
    samples: { type: 'bst' },
    smokePaths: ['/trees/bst', '/trees/avl', '/trees/red-black', '/trees/btree', '/trees/trie', '/trees/interval'],
  },
]);

export default TREE_ROUTES;
