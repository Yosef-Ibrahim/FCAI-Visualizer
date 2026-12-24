// @ts-check

// ── One route table for the whole app ───────────────────────────────────────
// Feature folders own their routes (page loader, title key, sidebar metadata).
// This module only merges them with the app-level catalog pages and exposes the
// lookups used by App.jsx, the Header title, the Sidebar and the smoke script.

import {
  Compass,
  Cpu,
  FileArchive,
  GitBranch,
  HardDrive,
  Layers,
  Users,
} from 'lucide-react';
import { DS_ROUTES } from '../features/data-structures/routes';
import { SORTING_ROUTES } from '../features/sorting/routes';
import { SEARCHING_ROUTES } from '../features/searching/routes';
import { GRAPH_ROUTES } from '../features/graphs/routes';
import { HASHING_ROUTES } from '../features/hashing/routes';
import { TREE_ROUTES } from '../features/trees/routes';
import { SUFFIX_ROUTES } from '../features/suffix/routes';
import { ADVANCED_STRUCTURE_ROUTES } from '../features/advanced-structures/routes';
import { SEGMENT_TREE_ROUTES } from '../features/segment-tree/routes';
import { VIDEO_ROUTES } from '../features/videos/routes';
import { ALGORITHM_DESIGN_ROUTES } from '../features/algorithm-design/routes';
import { OS_PROCESS_ROUTES } from '../features/os-processes/routes';
import { SCHEDULING_ROUTES } from '../features/scheduling/routes';
import { COMPRESSION_ROUTES } from '../features/compression/routes';
import { COMPUTER_ORGANIZATION_ROUTES } from '../features/computer-organization/routes';
import { FILE_MANAGEMENT_ROUTES } from '../features/file-management/routes';
import { PRACTICE_ROUTES } from '../features/practice/routes';
import { COMPARE_ROUTES } from '../features/compare/routes';
import { CONCURRENCY_ROUTES } from '../features/concurrency/routes';
import { HOME_ROUTES } from '../features/home/routes';
import { COURSES } from '../data/courses';

import type { NavMeta, RouteEntry } from './routeUtils';

const COURSE_HOME_ROUTES: RouteEntry[] = [
  {
    id: 'course-data-structure',
    path: '/courses/data-structure',
    load: () => import('../pages/courses/DataStructure/DataStructureHome'),
    titleKey: 'routes.data-structure',
    nav: {
      group: 'courses',
      course: 'data-structure',
      heading: true,
      labelKey: 'catalog:course.data-structure.title',
      icon: Layers,
      order: 10,
    },
  },
  {
    id: 'course-advanced-data-structure',
    path: '/courses/advanced-data-structure',
    load: () => import('../pages/courses/AdvancedDataStructure/AdvancedHome'),
    titleKey: 'routes.advanced-data-structure',
    nav: {
      group: 'courses',
      course: 'advanced-data-structure',
      heading: true,
      labelKey: 'catalog:course.advanced-data-structure.title',
      icon: GitBranch,
      order: 10,
    },
  },
  {
    id: 'course-algorithms',
    path: '/courses/algorithms',
    load: () => import('../pages/courses/AlgorithmDesign/AlgorithmDesignHome'),
    titleKey: 'catalog:course.algorithms.title',
    nav: {
      group: 'courses',
      course: 'algorithms',
      heading: true,
      labelKey: 'catalog:course.algorithms.title',
      icon: Compass,
      order: 10,
    },
  },
  {
    id: 'course-operating-systems',
    path: '/courses/operating-systems',
    load: () => import('../pages/courses/OperatingSystems/OperatingSystemsHome'),
    titleKey: 'catalog:course.operating-systems.title',
    nav: {
      group: 'courses',
      course: 'operating-systems',
      heading: true,
      labelKey: 'catalog:course.operating-systems.title',
      icon: Cpu,
      order: 10,
    },
  },
  {
    id: 'course-information-theory-compression',
    path: '/courses/information-theory-compression',
    load: () => import('../pages/courses/InformationTheoryCompression/InformationTheoryHome'),
    titleKey: 'catalog:course.information-theory-compression.title',
    nav: {
      group: 'courses',
      course: 'information-theory-compression',
      heading: true,
      labelKey: 'catalog:course.information-theory-compression.title',
      icon: FileArchive,
      order: 10,
    },
  },
  {
    id: 'course-computer-organization',
    path: '/courses/computer-organization',
    load: () => import('../pages/courses/ComputerOrganization/ComputerOrganizationHome'),
    titleKey: 'catalog:course.computer-organization.title',
    nav: {
      group: 'courses',
      course: 'computer-organization',
      heading: true,
      labelKey: 'catalog:course.computer-organization.title',
      icon: Cpu,
      order: 10,
    },
  },
  {
    id: 'course-file-management',
    path: '/courses/file-management',
    load: () => import('../pages/courses/FileManagement/FileManagementHome'),
    titleKey: 'routes.file-management',
    nav: {
      group: 'courses',
      course: 'file-management',
      heading: true,
      labelKey: 'catalog:course.file-management.title',
      icon: HardDrive,
      order: 10,
    },
  },
];

/** @type {RouteEntry[]} */
const ABOUT_ROUTES = [
  {
    id: 'about',
    path: '/about',
    load: () => import('../pages/About'),
    titleKey: 'routes.about',
    nav: {
      group: 'workspace',
      topic: 'about',
      labelKey: 'nav.about',
      icon: Users,
      order: 20,
    },
  },
  {
    id: 'team',
    path: '/team',
    load: () => import('../pages/About'),
    titleKey: 'routes.about',
  },
];

/** @type {RouteEntry[]} */
const FALLBACK_ROUTES = [
  {
    id: 'not-found',
    path: '*',
    load: () => import('../features/home/NotFound'),
    titleKey: 'notFound.title',
  },
];

/**
 * Normalize a feature table path to the absolute form the router and matcher
 * use. Smoke/sample paths are already absolute.
 */
function normalize(route: RouteEntry): RouteEntry {
  if (route.path === '*') return route;
  const path = route.path.startsWith('/') ? route.path : `/${route.path}`;
  return { ...route, path };
}

export const ROUTES: readonly RouteEntry[] = Object.freeze(([
  ...HOME_ROUTES,
  ...COURSE_HOME_ROUTES,
  ...DS_ROUTES,
  ...SORTING_ROUTES,
  ...SEARCHING_ROUTES,
  ...GRAPH_ROUTES,
  ...HASHING_ROUTES,
  ...TREE_ROUTES,
  ...SUFFIX_ROUTES,
  ...ADVANCED_STRUCTURE_ROUTES,
  ...SEGMENT_TREE_ROUTES,
  ...VIDEO_ROUTES,
  ...ALGORITHM_DESIGN_ROUTES,
  ...SCHEDULING_ROUTES,
  ...OS_PROCESS_ROUTES,
  ...COMPRESSION_ROUTES,
  ...COMPUTER_ORGANIZATION_ROUTES,
  ...FILE_MANAGEMENT_ROUTES,
  ...PRACTICE_ROUTES,
  ...COMPARE_ROUTES,
  ...CONCURRENCY_ROUTES,
  ...ABOUT_ROUTES,
  ...FALLBACK_ROUTES,
] as RouteEntry[]).map(normalize));

function matchPattern(pattern: string, pathname: string): Record<string, string> | null {
  const segments = pattern.replace(/\/+$/, '').split('/').filter(Boolean);
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (segments.length !== parts.length) return null;

  const params: Record<string, string> = {};
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    if (segment.startsWith(':')) {
      params[segment.slice(1)] = decodeURIComponent(parts[index]);
    } else if (segment !== parts[index]) {
      return null;
    }
  }
  return params;
}

/**
 * First matching route, in table order (static routes precede dynamic ones and
 * the catch-all is last).
 */
export function matchRoute(pathname: string): { route: RouteEntry; params: Record<string, string> } {
  for (const route of ROUTES) {
    if (route.path === '*') continue;
    const params = matchPattern(route.path, pathname);
    if (params) return { route, params };
  }
  const fallback = ROUTES[ROUTES.length - 1];
  return { route: fallback, params: {} };
}

export function resolveRouteTitleKey(route: RouteEntry, params: Record<string, string>): string | null {
  if (typeof route.titleKey === 'function') return route.titleKey(params);
  return route.titleKey ?? null;
}

/**
 * One URL per route for the layout smoke check; param routes contribute their
 * explicit smoke paths (or one sample).
 */
export function smokeRouteList(): string[] {
  const urls: string[] = [];
  for (const route of ROUTES) {
    if (route.path === '*') continue;
    if (route.smokePaths?.length) {
      urls.push(...route.smokePaths);
      continue;
    }
    if (!route.path.includes(':')) {
      urls.push(route.path);
      continue;
    }
    let path = route.path;
    for (const [key, value] of Object.entries(route.samples ?? {})) {
      path = path.replace(`:${key}`, value);
    }
    urls.push(path);
  }
  return [...new Set(urls)];
}

/** Sidebar entries in display order. */
export function navRoutes(): Array<RouteEntry & { nav: NavMeta }> {
  return ROUTES
    .filter((route): route is RouteEntry & { nav: NavMeta } => Boolean(route.nav))
    .sort((left, right) => (
      left.nav.group === right.nav.group
        ? left.nav.order - right.nav.order
        : 0
    ));
}

export function courseHomeRoute(courseId: string): RouteEntry | undefined {
  return ROUTES.find((route) => route.nav?.course === courseId && route.nav.heading);
}

export function topicRoute(courseId: string, topicId: string): string {
  const route = ROUTES.find((entry) => (
    entry.nav?.course === courseId
    && entry.nav.topic === topicId
    && !entry.nav.heading
  ));
  return route?.path ?? '#';
}

export function courseRoute(courseId: string): string {
  return courseHomeRoute(courseId)?.path ?? '#';
}

export function toolRoute(toolId: string): string {
  const route = ROUTES.find((entry) => entry.nav?.group === 'tools' && entry.nav.topic === toolId);
  return route?.path ?? '#';
}

/** Course ids that have both a catalog entry and a route. */
export const CATALOG_COURSE_IDS = Object.freeze(COURSES.map((course) => course.id));

export default ROUTES;
