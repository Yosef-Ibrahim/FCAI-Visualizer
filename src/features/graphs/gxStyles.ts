// Class strings for the graph visualizer (replaces the `gx-*` CSS block).
// Shell-level classes shared with data structures and hashing live in
// `src/shared/styles/vizShell.js`.
//
// Every value is a complete literal because Tailwind scans the source text.
// SVG state variants are whole-element strings so an element never receives two
// declarations for the same property.

const MONO = '[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]';

/* ── Header ─────────────────────────────────────────────────────────────── */

export const GX_HEADER_COPY_CLASS = 'min-w-[220px] flex-[1_1_320px]';

export const GX_HEADER_META_CLASS = 'flex min-w-0 flex-col items-start gap-2.5';

export const GX_TABS_LIST_CLASS = 'flex-wrap';

export const GX_CHIP_CLASS = '[&_code]:text-[11px] [&_code]:text-accent';

/* ── Setup rail ─────────────────────────────────────────────────────────── */

export const GX_SECTION_CLASS = 'flex flex-col gap-2';

export const GX_LABEL_CLASS =
  'text-[10px] font-bold uppercase tracking-[0.12em] text-text-subtle';

export const GX_ROW_CLASS = 'flex flex-wrap items-center gap-2';

/** The inline field shares the rail field skin but runs in a row. */
export const GX_FIELD_INLINE_CLASS = [
  'flex flex-row items-center gap-2',
  'text-[11px] font-semibold uppercase tracking-[0.06em] text-text-subtle',
].join(' ');

export const GX_SELECT_CLASS = [
  'min-w-16 rounded-[8px] border border-border bg-surface-2 px-2 py-1.5',
  'dark:border-input dark:bg-input-background',
  '[font-family:inherit] text-[12px] text-foreground',
].join(' ');

export const GX_TOGGLE_CLASS = 'flex-wrap';

export const GX_HINT_CLASS = 'm-0 text-[11.5px] leading-[1.5] text-text-subtle';

export const GX_RUN_CLASS = 'w-full';

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const GX_SCENE_CLASS = [
  'h-[clamp(320px,52vh,560px)] min-h-[300px]',
  'max-[639px]:h-[300px]',
].join(' ');

export const GX_STRIPS_CLASS = 'flex flex-wrap gap-2.5';

export const GX_STRIP_CLASS = [
  'flex min-w-0 flex-wrap items-center gap-2',
  'rounded-[10px] border border-border bg-surface-2 px-2.5 py-2',
].join(' ');

export const GX_STRIP_LABEL_CLASS =
  'text-[10px] font-bold uppercase tracking-[0.1em] text-text-subtle';

export const GX_STRIP_LIST_CLASS = 'm-0 flex list-none flex-wrap gap-1.5 p-0';

export const GX_STRIP_CHIP_CLASS = [
  'inline-flex items-center gap-1.5 rounded-[999px] border border-border bg-surface px-2 py-[3px]',
  '[font-family:ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] text-foreground',
].join(' ');

export const GX_STRIP_EMPTY_CLASS = 'text-[11px] text-text-subtle';

export const GX_DISTANCE_NODE_CLASS = 'font-bold text-text-subtle';

export const GX_DISTANCE_VALUE_CLASS = 'font-bold text-accent';

export const GX_PATH_CLASS = [
  'm-0 flex flex-wrap items-center gap-2 text-[11.5px] text-text-subtle',
  '[&_code]:text-[11.5px] [&_code]:text-foreground',
].join(' ');

/* ── Scene primitives ───────────────────────────────────────────────────── */

const EDGE_MOTION =
  'transition-[stroke,stroke-width] duration-[160ms] ease-[ease] motion-reduce:transition-none';

export const GX_EDGE_LINE_CLASS =
  `[stroke:var(--text-subtle)] [stroke-width:1.6] [stroke-opacity:0.65] ${EDGE_MOTION}`;

/** Minimum spanning tree and Dijkstra path share one style. */
export const GX_EDGE_PATH_LINE_CLASS =
  `[stroke:var(--accent3)] [stroke-width:3] [stroke-opacity:1] ${EDGE_MOTION}`;

export const GX_EDGE_TREE_LINE_CLASS =
  `[stroke:var(--accent)] [stroke-width:2.6] [stroke-opacity:1] ${EDGE_MOTION}`;

export const GX_EDGE_BACK_LINE_CLASS =
  `[stroke:var(--accent2)] [stroke-width:2.6] [stroke-opacity:1] ${EDGE_MOTION}`;

export const GX_EDGE_CLASSIFIED_LINE_CLASS =
  `[stroke:var(--chart-5)] [stroke-width:2.2] [stroke-opacity:1] ${EDGE_MOTION}`;

export const GX_EDGE_ARROW_CLASS = '[fill:var(--text-subtle)]';

export const GX_EDGE_LABEL_BG_CLASS =
  '[fill:var(--surface)] [stroke:var(--border)] [stroke-width:1]';

export const GX_EDGE_LABEL_CLASS = `[fill:var(--text)] ${MONO} [font-size:10px] font-bold`;

export const GX_NODE_CLASS = 'cursor-pointer [outline:none]';

const CIRCLE_MOTION = [
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
  'group-focus-visible:[stroke:var(--accent)] group-focus-visible:[stroke-width:3]',
].join(' ');

export const GX_NODE_CIRCLE_CLASS =
  `[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1.8] ${CIRCLE_MOTION}`;

export const GX_NODE_CIRCLE_VISITED_CLASS = [
  '[fill:color-mix(in_srgb,var(--chart-2)_20%,var(--surface2))]',
  '[stroke:var(--chart-2)] [stroke-width:2.4]',
  CIRCLE_MOTION,
].join(' ');

export const GX_NODE_CIRCLE_MST_CLASS = [
  '[fill:color-mix(in_srgb,var(--accent3)_18%,var(--surface2))]',
  '[stroke:var(--accent3)] [stroke-width:2.4]',
  CIRCLE_MOTION,
].join(' ');

export const GX_NODE_CIRCLE_PENDING_CLASS = [
  '[fill:color-mix(in_srgb,var(--chart-4)_22%,var(--surface2))]',
  '[stroke:var(--chart-4)] [stroke-width:2.6]',
  CIRCLE_MOTION,
].join(' ');

export const GX_NODE_CIRCLE_CURRENT_CLASS = [
  '[fill:color-mix(in_srgb,var(--accent)_24%,var(--surface2))]',
  '[stroke:var(--accent)] [stroke-width:3]',
  CIRCLE_MOTION,
].join(' ');

export const GX_NODE_LABEL_CLASS =
  `pointer-events-none [fill:var(--text)] ${MONO} [font-size:13px] font-bold`;

export const GX_BADGE_RECT_CLASS =
  '[fill:var(--surface)] [stroke:var(--border)] [stroke-width:1]';

export const GX_BADGE_TEXT_CLASS = `[fill:var(--accent)] ${MONO} [font-size:10px] font-bold`;

/* ── Legend ─────────────────────────────────────────────────────────────── */

export const GX_LEGEND_CLASS = 'flex flex-wrap gap-x-3.5 gap-y-1.5';

export const GX_LEGEND_ITEM_CLASS =
  'inline-flex items-center gap-1.5 text-[11px] text-text-subtle';

export const GX_SWATCH_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-border bg-surface-2';

export const GX_SWATCH_VISITED_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--chart-2)_30%,var(--surface2))] [border-color:var(--chart-2)]',
].join(' ');

export const GX_SWATCH_CURRENT_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--accent)_30%,var(--surface2))] [border-color:var(--accent)]',
].join(' ');

export const GX_SWATCH_TREE_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-[var(--accent)] bg-[var(--accent)]';

export const GX_SWATCH_BACK_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-[var(--accent2)] bg-[var(--accent2)]';

export const GX_SWATCH_CLASSIFIED_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-[var(--chart-5)] bg-[var(--chart-5)]';

export const GX_SWATCH_PATH_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-[var(--accent3)] bg-[var(--accent3)]';

/* ── Code drawer ────────────────────────────────────────────────────────── */

/** The app shell sidebar sits at z-index 100; the drawer must clear it. */
export const GX_CODE_DRAWER_EXTRA_CLASS = 'z-[110]';

/* ── State pickers ──────────────────────────────────────────────────────── */

/**
 * The legend keeps one swatch style per key; `empty` falls back to the base
 * swatch.
 *
 * @param {string} key
 * @returns {string}
 */
export function swatchClass(key: string) {
  if (key === 'visited') return GX_SWATCH_VISITED_CLASS;
  if (key === 'current') return GX_SWATCH_CURRENT_CLASS;
  if (key === 'tree') return GX_SWATCH_TREE_CLASS;
  if (key === 'back') return GX_SWATCH_BACK_CLASS;
  if (key === 'forward' || key === 'cross') return GX_SWATCH_CLASSIFIED_CLASS;
  if (key === 'path' || key === 'mst') return GX_SWATCH_PATH_CLASS;
  return GX_SWATCH_CLASS;
}

/**
 * Edges carry at most one classification; the caller resolves the precedence.
 *
 * @param {string} modifier one of '', 'mst', 'path', 'tree', 'back', 'forward', 'cross'
 * @returns {string}
 */
export function edgeLineClass(modifier: string) {
  if (modifier === 'mst' || modifier === 'path') return GX_EDGE_PATH_LINE_CLASS;
  if (modifier === 'tree') return GX_EDGE_TREE_LINE_CLASS;
  if (modifier === 'back') return GX_EDGE_BACK_LINE_CLASS;
  if (modifier === 'forward' || modifier === 'cross') return GX_EDGE_CLASSIFIED_LINE_CLASS;
  return GX_EDGE_LINE_CLASS;
}

/**
 * Node skins are ordered the way the stylesheet applied them: visited, then
 * mst, then pending, then current.
 *
 * @param {{ visited: boolean, mst: boolean, pending: boolean, current: boolean }} flags
 * @returns {string}
 */
export function nodeCircleClass(flags: Record<string, boolean | undefined>) {
  if (flags.current) return GX_NODE_CIRCLE_CURRENT_CLASS;
  if (flags.pending) return GX_NODE_CIRCLE_PENDING_CLASS;
  if (flags.mst) return GX_NODE_CIRCLE_MST_CLASS;
  if (flags.visited) return GX_NODE_CIRCLE_VISITED_CLASS;
  return GX_NODE_CIRCLE_CLASS;
}
