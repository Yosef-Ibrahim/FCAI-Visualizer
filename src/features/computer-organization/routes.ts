import type { RouteEntry } from '@/app/routeUtils';
import {
  CO_COURSE_PATH,
  computerOrganizationLessons,
  computerOrganizationVisuals,
} from './topics';

const VISUAL_COUNT = computerOrganizationVisuals.length;

const VISUAL_ROUTES: readonly RouteEntry[] = computerOrganizationVisuals.map(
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

const LESSON_ROUTES: readonly RouteEntry[] = computerOrganizationLessons.map(
  ({ id, icon }, index) => ({
    id: `co-${id}`,
    path: `${CO_COURSE_PATH}/${id}`,
    load: () => import('./ComputerOrganizationLessonPage'),
    props: { lesson: id },
    titleKey: `catalog:topic.${id}.title`,
    nav: {
      group: 'courses',
      course: 'computer-organization',
      topic: id,
      labelKey: `catalog:topic.${id}.title`,
      icon,
      order: 30 + VISUAL_COUNT + index,
    },
  }),
);

export const COMPUTER_ORGANIZATION_ROUTES: readonly RouteEntry[] = [
  ...VISUAL_ROUTES,
  ...LESSON_ROUTES,
];
