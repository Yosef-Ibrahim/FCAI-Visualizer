// Class strings for the data-structure visualizer (replaces the `dsx-*` CSS
// block). Shell-level classes shared with graphs and hashing live in
// `src/shared/styles/vizShell.js`; everything below is data-structure only.
//
// Every value is a complete literal because Tailwind scans the source text.
// SVG state variants are whole-element strings: an element never receives two
// class strings that declare the same property, so emit order cannot flip a
// value.

const MONO = '[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]';

/* ── Header ─────────────────────────────────────────────────────────────── */

export const DS_HEADER_COPY_CLASS = 'min-w-[220px] flex-[1_1_320px]';

export const DS_HEADER_META_CLASS = 'flex flex-col items-start gap-2.5';

export const DS_VARIANTS_CLASS = 'flex flex-wrap items-center gap-2';

export const DS_VARIANTS_GROUP_CLASS = 'flex-wrap';

export const DS_META_LABEL_CLASS =
  'text-[11px] font-semibold uppercase tracking-[0.08em] text-text-subtle';

/** Complexity chip: the nested `code` carries the accent value. */
export const DS_CHIP_CLASS = '[&_code]:text-[11px] [&_code]:text-accent';

/* ── Rail ───────────────────────────────────────────────────────────────── */

export const DS_TABS_LIST_CLASS =
  'w-full flex-wrap items-stretch gap-1 group-data-horizontal/tabs:h-auto';

/** The rail keeps exactly one accent-filled operation, which replaces the
 * former unlayered `html[data-theme] .dsx-page .dsx-tabs__trigger[...]` rule. */
export const DS_TABS_TRIGGER_CLASS = [
  'h-auto min-h-9 min-w-16 max-w-full flex-auto whitespace-normal wrap-anywhere text-center',
  'aria-selected:border-accent aria-selected:bg-accent aria-selected:text-accent-ink',
  'aria-selected:hover:border-accent aria-selected:hover:text-accent-ink',
  'aria-selected:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export const DS_RUN_CLASS = 'w-full';

export const DS_SECONDARY_ACTIONS_CLASS = 'flex flex-wrap items-center gap-2';

export const DS_CONFIRM_CLASS = 'flex gap-1.5';

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const DS_SCENE_CLASS = [
  'h-[clamp(320px,52vh,560px)] min-h-[300px]',
  'max-[639px]:h-[300px]',
].join(' ');

/* ── SVG primitives ─────────────────────────────────────────────────────── */

const CELL_SKIN = [
  '[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1.5]',
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
].join(' ');

export const DS_CELL_CLASS = CELL_SKIN;

export const DS_CELL_GHOST_CLASS = [
  '[fill:transparent] [stroke:var(--border)] [stroke-width:1.5] [stroke-dasharray:4_5] opacity-[0.55]',
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
].join(' ');

export const DS_CELL_COMPARE_CLASS = [
  '[fill:var(--surface2)] [stroke:var(--info)] [stroke-width:2.5]',
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
].join(' ');

export const DS_CELL_ACTIVE_CLASS = [
  '[fill:color-mix(in_srgb,var(--accent)_16%,var(--surface2))]',
  '[stroke:var(--accent)] [stroke-width:2.5]',
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
].join(' ');

export const DS_CELL_FOUND_CLASS = [
  '[fill:color-mix(in_srgb,var(--accent3)_18%,var(--surface2))]',
  '[stroke:var(--accent3)] [stroke-width:2.5]',
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none',
].join(' ');

export const DS_VALUE_CLASS = `[fill:var(--text)] ${MONO} [font-size:15px] font-bold`;

export const DS_INDEX_CLASS = `[fill:var(--text-subtle)] ${MONO} [font-size:10px] font-semibold`;

export const DS_TAG_CLASS = '[fill:var(--accent)] [font-size:10px] font-bold [letter-spacing:0.08em]';

export const DS_SLOT_CLASS = '[fill:var(--text-subtle)] [font-size:9px] font-bold';

export const DS_DIVIDER_CLASS = '[stroke:var(--border)] [stroke-width:1]';

export const DS_EDGE_CLASS = '[stroke:var(--text-subtle)] [stroke-width:1.8] fill-none';

export const DS_EDGE_RETURN_CLASS = `${DS_EDGE_CLASS} [stroke-dasharray:5_4]`;

export const DS_BASELINE_CLASS =
  '[stroke:var(--border)] [stroke-width:3] [stroke-linecap:round]';

export const DS_POINTER_CLASS = '[stroke:var(--accent)] [stroke-width:2]';

export const DS_SCENE_EMPTY_CLASS =
  '[fill:var(--text-subtle)] [font-size:13px] font-medium';

/* ── State pickers ──────────────────────────────────────────────────────── */

/**
 * A slot keeps its ghost skin whenever it is past the stored values, which
 * excludes the highlight/compare/found states by construction.
 *
 * @param {'base'|'compare'|'active'|'found'} state
 * @param {boolean} ghost
 * @returns {string}
 */
export function cellClass(state: 'base' | 'compare' | 'active' | 'found', ghost: boolean): string {
  if (ghost) return DS_CELL_GHOST_CLASS;
  if (state === 'found') return DS_CELL_FOUND_CLASS;
  if (state === 'compare') return DS_CELL_COMPARE_CLASS;
  if (state === 'active') return DS_CELL_ACTIVE_CLASS;
  return DS_CELL_CLASS;
}

/**
 * @param {number} index
 * @param {{ highlight?: number, compare?: number, found?: number }} spots
 * @param {boolean} [ghost]
 * @returns {string}
 */
export function stageCellClass(index: number, spots: { highlight?: number; compare?: number; found?: number }, ghost = false): string {
  if (index === spots.found) return cellClass('found', ghost);
  if (index === spots.compare) return cellClass('compare', ghost);
  if (index === spots.highlight) return cellClass('active', ghost);
  return cellClass('base', ghost);
}
