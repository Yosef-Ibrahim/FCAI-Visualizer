// @ts-check

import { Cpu } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils';
import type { RouteEntry } from '../../app/routeUtils';

const load = () => import('./SchedulingPage');
export const SCHEDULING_ROUTE = '/courses/operating-systems/cpu-scheduling';

const SCHEDULER_IDS = ['fcfs', 'sjf', 'srtf', 'priority', 'round-robin', 'mlq', 'mlfq'];
const algoTitle = algorithmTitleKey(SCHEDULER_IDS);

/**
 * Route table for the CPU-scheduling feature: one page, algorithm in the URL.
 */
export const SCHEDULING_ROUTES: readonly RouteEntry[] = Object.freeze([
  {
    id: 'scheduling',
    path: SCHEDULING_ROUTE,
    load,
    titleKey: 'catalog:topic.cpu-scheduling.title',
    nav: {
      group: 'courses',
      course: 'operating-systems',
      topic: 'cpu-scheduling',
      labelKey: 'catalog:topic.cpu-scheduling.title',
      icon: Cpu,
      order: 11,
    },
  },
  {
    id: 'scheduling-algo',
    path: `${SCHEDULING_ROUTE}/:algo`,
    load,
    titleKey: algoTitle,
    samples: { algo: 'fcfs' },
  },
]);

export default SCHEDULING_ROUTES;
