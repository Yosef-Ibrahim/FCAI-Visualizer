// @ts-check

/** @typedef {'workspace' | 'courses' | 'tools'} NavGroup */

/**
 * @typedef {Object} NavMeta
 * @property {NavGroup} group
 * @property {string} [course] Course id from `src/data/courses.js`.
 * @property {string} [topic] Topic id from `src/data/courses.js`.
 * @property {boolean} [heading] Marks the course overview link.
 * @property {string} labelKey
 * @property {any} icon Lucide icon component.
 * @property {number} order
 */

/**
 * @typedef {Object} RouteEntry
 * @property {string} id Stable unique id.
 * @property {string} path Route path, with or without a leading slash.
 * @property {() => Promise<any>} [load] Lazy component loader.
 * @property {{ [key: string]: string }} [props] Props passed to the page.
 * @property {string | ((params: Record<string, string>) => string | null)} [titleKey]
 *   Header i18n key, or a function that maps matched params to a key.
 * @property {NavMeta} [nav] Sidebar placement.
 * @property {boolean} [legacy] Legacy alias kept for deep links.
 * @property {Record<string, string>} [samples] Values for `:params` in the smoke list.
 * @property {string[]} [smokePaths] Explicit extra smoke URLs for param routes.
 */

/**
 * Build a title resolver that only accepts known algorithm slugs, so an
 * unknown slug keeps the 404 title (matching the pre-route-table Header).
 * @param {string[]} slugs
 * @returns {(params: Record<string, string>) => string | null}
 */
export function algorithmTitleKey(slugs) {
  const known = new Set(slugs);
  return (params) => {
    const slug = params.algo;
    return slug && known.has(slug) ? `algorithms:${slug}.name` : null;
  };
}

export {};
