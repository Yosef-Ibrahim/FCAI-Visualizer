import type { ComponentType } from 'react';

export type NavGroup = 'workspace' | 'courses' | 'tools';

export interface NavMeta {
  group: NavGroup;
  /** Course id from `src/data/courses.ts`. */
  course?: string;
  /** Topic id from `src/data/courses.ts`. */
  topic?: string;
  /** Marks the course overview link. */
  heading?: boolean;
  labelKey: string;
  /** Lucide icon component. */
  icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  order: number;
}

export interface RouteEntry {
  /** Stable unique id. */
  id: string;
  /** Route path, with or without a leading slash. */
  path: string;
  /** Whether this entry is the index route. */
  index?: boolean;
  /** Lazy component loader. */
  load?: () => Promise<{ default: ComponentType<never> }>;
  /** Props passed to the page. */
  props?: Record<string, string>;
  /** Header i18n key, or a function that maps matched params to a key. */
  titleKey?: string | ((params: Record<string, string>) => string | null);
  /** Sidebar placement. */
  nav?: NavMeta;
  /** Legacy alias kept for deep links. */
  legacy?: boolean;
  /** Values for `:params` in the smoke list. */
  samples?: Record<string, string>;
  /** Explicit extra smoke URLs for param routes. */
  smokePaths?: string[];
}

/**
 * Build a title resolver that only accepts known algorithm slugs, so an
 * unknown slug keeps the 404 title (matching the pre-route-table Header).
 */
export function algorithmTitleKey(slugs: string[]): (params: Record<string, string>) => string | null {
  const known = new Set(slugs);
  return (params: Record<string, string>) => {
    const slug = params.algo;
    return slug && known.has(slug) ? `algorithms:${slug}.name` : null;
  };
}
