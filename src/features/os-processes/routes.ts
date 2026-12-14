import type { RouteEntry } from '@/app/routeUtils';
import { OS_COURSE_PATH, osProcessTopics } from './topics';

export const OS_PROCESS_ROUTES: readonly RouteEntry[] = osProcessTopics.map(({ id, icon }, index) => ({
  id: `os-${id}`,
  path: `${OS_COURSE_PATH}/${id}`,
  load: () => import('./OsProcessPage'),
  props: { lesson: id },
  titleKey: `catalog:topic.${id}.title`,
  nav: {
    group: 'courses',
    course: 'operating-systems',
    topic: id,
    labelKey: `catalog:topic.${id}.title`,
    icon,
    order: 12 + index,
  },
}));
