import type { RouteEntry } from '@/app/routeUtils';
import { CO_COURSE_PATH, computerOrganizationTopics } from './topics';

export const COMPUTER_ORGANIZATION_ROUTES: readonly RouteEntry[] = computerOrganizationTopics.map(
  ({ id, icon }, index) => ({
    id: `co-${id}`,
    path: `${CO_COURSE_PATH}/${id}`,
    load: () => import('./ComputerOrganizationPage'),
    props: { visual: id },
    titleKey: `catalog:topic.${id}.title`,
    nav: {
      group: 'courses',
      course: 'computer-organization',
      topic: id,
      labelKey: `catalog:topic.${id}.title`,
      icon,
      order: 30 + index,
    },
  }),
);
