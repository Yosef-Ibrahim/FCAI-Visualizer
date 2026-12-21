import { GitBranch, Hash, Network, Workflow } from 'lucide-react';
import type { RouteEntry } from '../../app/routeUtils';
import type { AdvTopic } from './store/advancedStructuresStore';

const load = () => import('./AdvancedStructuresPage');
const course = { group: 'courses' as const, course: 'advanced-data-structure' };

export const ADVANCED_STRUCTURE_ROUTES: readonly RouteEntry[] = Object.freeze([
  {
    id: 'advanced-range-tree',
    path: 'courses/advanced-data-structure/range-tree',
    load,
    props: { topic: 'range-tree' satisfies AdvTopic },
    titleKey: 'catalog:topic.range-tree.title',
    nav: { ...course, topic: 'range-tree', labelKey: 'catalog:topic.range-tree.title', icon: GitBranch, order: 20 },
  },
  {
    id: 'advanced-kd-tree',
    path: 'courses/advanced-data-structure/kd-tree',
    load,
    props: { topic: 'kd-tree' satisfies AdvTopic },
    titleKey: 'catalog:topic.kd-tree.title',
    nav: { ...course, topic: 'kd-tree', labelKey: 'catalog:topic.kd-tree.title', icon: Network, order: 21 },
  },
  {
    id: 'advanced-disjoint-sets',
    path: 'courses/advanced-data-structure/disjoint-sets',
    load,
    props: { topic: 'disjoint-sets' satisfies AdvTopic },
    titleKey: 'catalog:topic.disjoint-sets.title',
    nav: { ...course, topic: 'disjoint-sets', labelKey: 'catalog:topic.disjoint-sets.title', icon: Workflow, order: 22 },
  },
  {
    id: 'advanced-bloom-filter',
    path: 'courses/advanced-data-structure/bloom-filter',
    load,
    props: { topic: 'bloom-filter' satisfies AdvTopic },
    titleKey: 'catalog:topic.bloom-filter.title',
    nav: { ...course, topic: 'bloom-filter', labelKey: 'catalog:topic.bloom-filter.title', icon: Hash, order: 23 },
  },
]);

export default ADVANCED_STRUCTURE_ROUTES;
