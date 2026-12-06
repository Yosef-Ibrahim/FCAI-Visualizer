import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ROUTES,
  courseRoute,
  matchRoute,
  navRoutes,
  resolveRouteTitleKey,
  smokeRouteList,
  toolRoute,
  topicRoute,
} from './routes.js';
import { COURSES } from '../data/courses.js';

const NAMESPACES = ['common', 'catalog', 'trees', 'algorithms', 'dataStructures', 'home', 'about'];

/** @type {Record<string, unknown>} */
const EN = Object.fromEntries(NAMESPACES.map((ns) => [
  ns,
  JSON.parse(readFileSync(new URL(`../i18n/locales/en/${ns}.json`, import.meta.url), 'utf8')),
]));

/** @param {string} key */
function hasEnglishKey(key) {
  const separator = key.indexOf(':');
  const namespace = separator === -1 ? 'common' : key.slice(0, separator);
  const path = separator === -1 ? key : key.slice(separator + 1);
  let node = EN[namespace];
  for (const part of path.split('.')) {
    if (!node || typeof node !== 'object' || !(part in node)) return false;
    node = /** @type {Record<string, unknown>} */ (node)[part];
  }
  return true;
}

const titleOf = (pathname) => {
  const { route, params } = matchRoute(pathname);
  return resolveRouteTitleKey(route, params);
};

describe('route table', () => {
  it('has unique ids and paths', () => {
    expect(new Set(ROUTES.map((route) => route.id)).size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((route) => route.path)).size).toBe(ROUTES.length);
  });

  it('resolves every static title key in the English locale', () => {
    for (const route of ROUTES) {
      if (typeof route.titleKey !== 'string') continue;
      expect(hasEnglishKey(route.titleKey), `${route.id}: ${route.titleKey}`).toBe(true);
    }
  });

  it('resolves every parameterized title key from its samples', () => {
    for (const route of ROUTES) {
      if (typeof route.titleKey !== 'function') continue;
      const key = route.titleKey(route.samples ?? {});
      if (key !== null) {
        expect(hasEnglishKey(key), `${route.id}: ${key}`).toBe(true);
      }
    }
  });

  it('keeps every sidebar label key in the English locale', () => {
    for (const route of navRoutes()) {
      expect(hasEnglishKey(route.nav.labelKey), `${route.id}: ${route.nav.labelKey}`).toBe(true);
      expect(route.nav.icon).toBeTruthy();
    }
  });

  it('produces one smoke URL per route with no unresolved params', () => {
    const urls = smokeRouteList();
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((url) => !url.includes('/:'))).toBe(true);

    for (const route of ROUTES) {
      if (route.path === '*') continue;
      const covered = urls.some((url) => matchRoute(url).route.id === route.id);
      expect(covered, `missing smoke URL for ${route.path}`).toBe(true);
    }
  });

  it('matches static routes before their parameterized siblings', () => {
    expect(matchRoute('/data-structures').route.path).toBe('/data-structures');
    expect(matchRoute('/data-structures/array').route.path).toBe('/data-structures/:type');
    expect(matchRoute('/sorting').route.id).toBe('sorting-legacy');
    expect(matchRoute('/sorting/bubble').route.id).toBe('sorting-legacy-algo');
  });

  it('reproduces the legacy header titles', () => {
    expect(titleOf('/')).toBe('routes.home');
    expect(titleOf('/courses/data-structure')).toBe('routes.data-structure');
    expect(titleOf('/categories/unknown')).toBe('notFound.title');
    expect(titleOf('/team')).toBe('routes.about');
    expect(titleOf('/sorting/bubble')).toBe('algorithms:bubble.name');
    expect(titleOf('/searching/binary-search')).toBe('algorithms:binary-search.name');
    expect(titleOf('/graphs/dfs')).toBe('algorithms:dfs.name');
    expect(titleOf('/trees/red-black')).toBe('trees:visualizer.type.red-black.title');
    expect(titleOf('/data-structures/singly-ll')).toBe('dataStructures:types.singly.label');
    expect(titleOf('/practice')).toBe('routes.practice');
    expect(titleOf('/compare')).toBe('routes.compare');
    expect(titleOf('/courses/file-management')).toBe('routes.file-management');
    expect(titleOf('/courses/file-management/workbench')).toBe('catalog:topic.workbench.title');
  });

  it('joins every catalog course and topic to a route', () => {
    for (const course of COURSES) {
      expect(courseRoute(course.id), course.id).not.toBe('#');
      for (const topic of course.topics) {
        expect(topicRoute(course.id, topic.id), `${course.id}/${topic.id}`).not.toBe('#');
      }
    }
    expect(toolRoute('practice')).toBe('/practice');
    expect(toolRoute('compare')).toBe('/compare');
  });
});
