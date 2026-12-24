import { GitBranch } from 'lucide-react';
import type { RouteEntry } from '../../app/routeUtils';

const load = () => import('./SegmentTreePage');
const course = { group: 'courses' as const, course: 'advanced-data-structure' };

export const SEGMENT_TREE_ROUTES: readonly RouteEntry[] = Object.freeze([
  {
    id: 'advanced-segment-tree',
    path: 'courses/advanced-data-structure/segment-tree',
    load,
    titleKey: 'catalog:topic.segment-tree.title',
    nav: {
      ...course,
      topic: 'segment-tree',
      labelKey: 'catalog:topic.segment-tree.title',
      icon: GitBranch,
      order: 24,
    },
  },
]);

export default SEGMENT_TREE_ROUTES;
