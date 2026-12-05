// @ts-check

import { GitBranch, Table2 } from 'lucide-react';

const load = () => import('./SuffixPage.jsx');
const course = { group: 'courses', course: 'advanced-data-structure' };

/**
 * Route table for the suffix suite. Each route pins one structure; the
 * `?text=` search param is handled by `useSuffix`.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const SUFFIX_ROUTES = Object.freeze([
  {
    id: 'suffix-trie',
    path: 'courses/advanced-data-structure/suffix-trie',
    load,
    props: { structure: 'suffix-trie' },
    titleKey: 'catalog:topic.suffix-trie.title',
    nav: { ...course, topic: 'suffix-trie', labelKey: 'catalog:topic.suffix-trie.title', icon: GitBranch, order: 16 },
  },
  {
    id: 'suffix-tree',
    path: 'courses/advanced-data-structure/suffix-tree',
    load,
    props: { structure: 'suffix-tree' },
    titleKey: 'catalog:topic.suffix-tree.title',
    nav: { ...course, topic: 'suffix-tree', labelKey: 'catalog:topic.suffix-tree.title', icon: GitBranch, order: 17 },
  },
  {
    id: 'suffix-array',
    path: 'courses/advanced-data-structure/suffix-array',
    load,
    props: { structure: 'suffix-array' },
    titleKey: 'catalog:topic.suffix-array.title',
    nav: { ...course, topic: 'suffix-array', labelKey: 'catalog:topic.suffix-array.title', icon: Table2, order: 18 },
  },
]);

export default SUFFIX_ROUTES;
