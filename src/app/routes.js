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
import { DS_ROUTES } from '../features/data-structures/routes.js';
import { SORTING_ROUTES } from '../features/sorting/routes.js';
import { SEARCHING_ROUTES } from '../features/searching/routes.js';
import { GRAPH_ROUTES } from '../features/graphs/routes.js';
import { HASHING_ROUTES } from '../features/hashing/routes.js';
import { TREE_ROUTES } from '../features/trees/routes.js';
import { SUFFIX_ROUTES } from '../features/suffix/routes.js';
import { ALGORITHM_DESIGN_ROUTES } from '../features/algorithm-design/routes.js';
import { SCHEDULING_ROUTES } from '../features/scheduling/routes.js';
import { COMPRESSION_ROUTES } from '../features/compression/routes.js';
import { FILE_MANAGEMENT_ROUTES } from '../features/file-management/routes.js';
import { PRACTICE_ROUTES } from '../features/practice/routes.js';
import { COMPARE_ROUTES } from '../features/compare/routes.js';
import { HOME_ROUTES } from '../features/home/routes.js';
import { COURSES } from '../data/courses.js';

/** @typedef {import('./routeUtils').RouteEntry} RouteEntry */
/** @typedef {import('./routeUtils').NavMeta} NavMeta */

/** @type {RouteEntry[]} */
const COURSE_HOME_ROUTES = [
  {
    id: 'course-data-structure',
    path: '/courses/data-structure',
    load: () => import('../pages/courses/DataStructure/DataStructureHome.jsx'),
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
    load: () => import('../pages/courses/AdvancedDataStructure/AdvancedHome.jsx'),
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
    load: () => import('../pages/courses/AlgorithmDesign/AlgorithmDesignHome.jsx'),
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
    load: () => import('../pages/courses/OperatingSystems/OperatingSystemsHome.jsx'),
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
    load: () => import('../pages/courses/InformationTheoryCompression/InformationTheoryHome.jsx'),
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
    id: 'course-file-management',
    path: '/courses/file-management',
    load: () => import('../pages/courses/FileManagement/FileManagementHome.jsx'),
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
    load: () => import('../pages/About.jsx'),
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
    load: () => import('../pages/About.jsx'),
    titleKey: 'routes.about',
  },
];

/** @type {RouteEntry[]} */
const FALLBACK_ROUTES = [
  {
    id: 'not-found',
    path: '*',
    load: () => import('../features/home/NotFound.jsx'),
    titleKey: 'notFound.title',
  },
];

/**
 * Normalize a feature table path to the absolute form the router and matcher
 * use. Smoke/sample paths are already absolute.
 * @param {RouteEntry} route
 * @returns {RouteEntry}
 */
function normalize(route) {
  if (route.path === '*') return route;
  const path = route.path.startsWith('/') ? route.path : `/${route.path}`;
  return { ...route, path };
}

/** @type {readonly RouteEntry[]} */
export const ROUTES = Object.freeze([
  ...HOME_ROUTES,
  ...COURSE_HOME_ROUTES,
  ...DS_ROUTES,
  ...SORTING_ROUTES,
  ...SEARCHING_ROUTES,
  ...GRAPH_ROUTES,
  ...HASHING_ROUTES,
  ...TREE_ROUTES,
  ...SUFFIX_ROUTES,
  ...ALGORITHM_DESIGN_ROUTES,
  ...SCHEDULING_ROUTES,
  ...COMPRESSION_ROUTES,
  ...FILE_MANAGEMENT_ROUTES,
  ...PRACTICE_ROUTES,
  ...COMPARE_ROUTES,
  ...ABOUT_ROUTES,
  ...FALLBACK_ROUTES,
].map(normalize));

/**
 * @param {string} pattern
 * @param {string} pathname
 * @returns {Record<string, string> | null}
 */
function matchPattern(pattern, pathname) {
  const segments = pattern.replace(/\/+$/, '').split('/').filter(Boolean);
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (segments.length !== parts.length) return null;

  /** @type {Record<string, string>} */
  const params = {};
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
 * @param {string} pathname
 * @returns {{ route: RouteEntry, params: Record<string, string> }}
 */
export function matchRoute(pathname) {
  for (const route of ROUTES) {
    if (route.path === '*') continue;
    const params = matchPattern(route.path, pathname);
    if (params) return { route, params };
  }
  const fallback = /** @type {RouteEntry} */ (ROUTES[ROUTES.length - 1]);
  return { route: fallback, params: {} };
}

/**
 * @param {RouteEntry} route
 * @param {Record<string, string>} params
 * @returns {string | null}
 */
export function resolveRouteTitleKey(route, params) {
  if (typeof route.titleKey === 'function') return route.titleKey(params);
  return route.titleKey ?? null;
}

/**
 * One URL per route for the layout smoke check; param routes contribute their
 * explicit smoke paths (or one sample).
 * @returns {string[]}
 */
export function smokeRouteList() {
  /** @type {string[]} */
  const urls = [];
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
export function navRoutes() {
  return ROUTES
    .filter((route) => route.nav)
    .sort((left, right) => (
      /** @type {NavMeta} */ (left.nav).group === /** @type {NavMeta} */ (right.nav).group
        ? /** @type {NavMeta} */ (left.nav).order - /** @type {NavMeta} */ (right.nav).order
        : 0
    ));
}

/**
 * @param {string} courseId
 * @returns {RouteEntry | undefined}
 */
export function courseHomeRoute(courseId) {
  return ROUTES.find((route) => route.nav?.course === courseId && route.nav.heading);
}

/**
 * @param {string} courseId
 * @param {string} topicId
 * @returns {string}
 */
export function topicRoute(courseId, topicId) {
  const route = ROUTES.find((entry) => (
    entry.nav?.course === courseId
    && entry.nav.topic === topicId
    && !entry.nav.heading
  ));
  return route?.path ?? '#';
}

/**
 * @param {string} courseId
 * @returns {string}
 */
export function courseRoute(courseId) {
  return courseHomeRoute(courseId)?.path ?? '#';
}

/**
 * @param {string} toolId
 * @returns {string}
 */
export function toolRoute(toolId) {
  const route = ROUTES.find((entry) => entry.nav?.group === 'tools' && entry.nav.topic === toolId);
  return route?.path ?? '#';
}

/** Course ids that have both a catalog entry and a route. */
export const CATALOG_COURSE_IDS = Object.freeze(COURSES.map((course) => course.id));

export default ROUTES;
