// Class strings for the hashing visualizer (replaces the `hx-*` CSS block).
// Shell-level classes shared with data structures and graphs live in
// `src/shared/styles/vizShell.js`.
//
// Every value is a complete literal because Tailwind scans the source text.
// Scene states are whole-element strings; the picker at the bottom maps a
// bucket to exactly one of them so no property is declared twice.

const MONO = '[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]';

/* ── Header ─────────────────────────────────────────────────────────────── */

export const HX_HEADER_COPY_CLASS = 'min-w-[220px] flex-[1_1_320px]';

export const HX_HEADER_META_CLASS = 'flex min-w-0 flex-col items-start gap-2.5';

export const HX_CONTROL_ROW_CLASS = 'flex flex-wrap items-center gap-2';

export const HX_META_LABEL_CLASS =
  'text-[11px] font-semibold uppercase tracking-[0.08em] text-text-subtle';

export const HX_TOGGLE_GROUP_CLASS = 'flex-wrap';

export const HX_CHIP_CLASS = 'text-[11px]';

export const HX_HINT_CLASS = 'm-0 max-w-[52ch] text-[12px] leading-[1.5] text-text-subtle';

/* ── Rail ───────────────────────────────────────────────────────────────── */

export const HX_TABS_LIST_CLASS = 'flex-wrap';

export const HX_TABS_TRIGGER_CLASS = 'min-w-16';

export const HX_RUN_CLASS = 'w-full';

export const HX_UTILITY_BUTTONS_CLASS = 'flex flex-wrap items-center gap-2';

export const HX_CONFIRM_CLASS = 'flex gap-1.5';

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const HX_TELEMETRY_CLASS = [
  'flex flex-wrap items-center gap-x-[18px] gap-y-2',
  'rounded-[10px] border border-border bg-surface-2 px-3 py-2',
].join(' ');

export const HX_TELEMETRY_FORMULA_CLASS = [
  'flex min-w-0 flex-[1_1_240px] items-center gap-2',
  '[&_code]:text-accent [&_code]:[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]',
  '[&_code]:text-[12px] [&_code]:font-semibold [&_code]:[overflow-wrap:anywhere]',
].join(' ');

export const HX_TELEMETRY_METRIC_CLASS = [
  'flex items-center gap-1.5',
  '[&_strong]:[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]',
  '[&_strong]:text-[13px] [&_strong]:text-foreground',
].join(' ');

export const HX_TELEMETRY_KEY_CLASS =
  'text-[10px] font-bold uppercase tracking-[0.08em] text-text-subtle';

export const HX_PROBE_CLASS = 'flex flex-wrap items-center gap-2';

export const HX_PROBE_LABEL_CLASS =
  'text-[10px] font-bold uppercase tracking-[0.1em] text-text-subtle';

export const HX_PROBE_LIST_CLASS = 'm-0 flex list-none flex-wrap items-center gap-1.5 p-0';

export const HX_PROBE_CHIP_CLASS = [
  `inline-flex items-center gap-[5px] rounded-[999px] border border-border bg-surface-2 px-2 py-[3px] ${MONO}`,
  'text-[11px] text-text-subtle',
].join(' ');

export const HX_PROBE_CHIP_CURRENT_CLASS = [
  `inline-flex items-center gap-[5px] rounded-[999px] border px-2 py-[3px] ${MONO}`,
  '[border-color:var(--accent)] [background:color-mix(in_srgb,var(--accent)_16%,var(--surface2))]',
  'text-[11px] text-foreground',
].join(' ');

export const HX_PROBE_STEP_CLASS = 'font-bold text-accent';

export const HX_SCENE_CLASS = [
  'h-[clamp(320px,50vh,540px)] min-h-[300px]',
  'max-[639px]:h-[300px]',
].join(' ');

/* ── Scene: probe arcs ──────────────────────────────────────────────────── */

export const HX_ARC_PATH_CLASS =
  '[stroke:var(--text-subtle)] [stroke-width:1.4] [stroke-dasharray:5_4] opacity-[0.7] fill-none';

export const HX_ARC_PATH_LATEST_CLASS =
  '[stroke:var(--accent)] [stroke-width:2] [stroke-dasharray:none] opacity-100 fill-none';

export const HX_ARC_MARKER_CLASS = '[fill:var(--text-subtle)]';

export const HX_ARC_MARKER_LATEST_CLASS = '[fill:var(--accent)]';

export const HX_ARC_PILL_CLASS =
  '[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1]';

export const HX_ARC_PILL_LATEST_CLASS =
  '[fill:var(--surface2)] [stroke:var(--accent)] [stroke-width:1]';

export const HX_ARC_LABEL_CLASS = `[fill:var(--text)] ${MONO} [font-size:10px] font-bold`;

/* ── Scene: slot table ─────────────────────────────────────────────────── */

const SLOT_MOTION =
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none';

const SLOT_BASE_SKIN = `[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1.5] ${SLOT_MOTION}`;

export const HX_SLOT_BOX_CLASS = SLOT_BASE_SKIN;

export const HX_SLOT_BOX_VISITED_CLASS =
  `[fill:var(--surface2)] [stroke:var(--info)] [stroke-width:2] ${SLOT_MOTION}`;

export const HX_SLOT_BOX_ACTIVE_CLASS =
  `[fill:color-mix(in_srgb,var(--accent)_16%,var(--surface2))] [stroke:var(--accent)] [stroke-width:2.5] ${SLOT_MOTION}`;

export const HX_SLOT_BOX_SUCCESS_CLASS =
  `[fill:color-mix(in_srgb,var(--accent3)_18%,var(--surface2))] [stroke:var(--accent3)] [stroke-width:2.5] ${SLOT_MOTION}`;

export const HX_SLOT_BOX_COLLISION_CLASS =
  `[fill:color-mix(in_srgb,var(--accent2)_18%,var(--surface2))] [stroke:var(--accent2)] [stroke-width:2.5] ${SLOT_MOTION}`;

export const HX_SLOT_BOX_DELETED_ACTION_CLASS =
  `[fill:color-mix(in_srgb,var(--accent2)_10%,var(--surface2))] [stroke:var(--accent2)] [stroke-width:2.5] ${SLOT_MOTION}`;

/** The removal skin is the last rule in the stylesheet, so it keeps the fill,
 * the stroke and the dashes of the status the slot also carries while the
 * status still decides the stroke width. These three cover 1.5 / 2 / 2.5. */
export const HX_SLOT_BOX_DELETED_CLASS = [
  '[fill:transparent] [stroke:color-mix(in_srgb,var(--text-subtle)_55%,var(--border))]',
  `[stroke-width:1.5] [stroke-dasharray:4_5] ${SLOT_MOTION}`,
].join(' ');

export const HX_SLOT_BOX_REMEMBERED_DELETED_CLASS = [
  '[fill:transparent] [stroke:color-mix(in_srgb,var(--text-subtle)_55%,var(--border))]',
  `[stroke-width:2] [stroke-dasharray:4_5] ${SLOT_MOTION}`,
].join(' ');

export const HX_SLOT_BOX_DELETE_ON_DELETED_CLASS = [
  '[fill:transparent] [stroke:color-mix(in_srgb,var(--text-subtle)_55%,var(--border))]',
  `[stroke-width:2.5] [stroke-dasharray:4_5] ${SLOT_MOTION}`,
].join(' ');

export const HX_SLOT_INDEX_CLASS = `[fill:var(--text-subtle)] ${MONO} [font-size:10px] font-semibold`;

export const HX_SLOT_ORDER_CLASS = `[fill:var(--accent)] ${MONO} [font-size:10px] font-semibold`;

export const HX_SLOT_KEY_CLASS = `[fill:var(--text)] ${MONO} [font-size:16px] font-bold`;

export const HX_SLOT_STATE_CLASS = `[fill:var(--text-subtle)] ${MONO} [font-size:11px] font-semibold`;

/* ── Scene: chain view ─────────────────────────────────────────────────── */

export const HX_BUCKET_CLASS = '[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1.5]';

export const HX_BUCKET_ACTIVE_CLASS =
  '[fill:color-mix(in_srgb,var(--accent)_16%,var(--surface2))] [stroke:var(--accent)] [stroke-width:2.5]';

export const HX_BUCKET_INDEX_CLASS = `[fill:var(--text-subtle)] ${MONO} [font-size:10px] font-semibold`;

export const HX_BUCKET_COUNT_CLASS = `[fill:var(--accent)] ${MONO} [font-size:10px] font-bold`;

const CHAIN_NODE_MOTION =
  'transition-[fill,stroke] duration-[160ms] ease-[ease] motion-reduce:transition-none';

export const HX_CHAIN_NODE_CLASS =
  `[fill:var(--surface2)] [stroke:var(--border)] [stroke-width:1.5] ${CHAIN_NODE_MOTION}`;

export const HX_CHAIN_NODE_ACTIVE_CLASS =
  `[fill:color-mix(in_srgb,var(--accent)_16%,var(--surface2))] [stroke:var(--accent)] [stroke-width:2.5] ${CHAIN_NODE_MOTION}`;

export const HX_CHAIN_NODE_SUCCESS_CLASS =
  `[fill:color-mix(in_srgb,var(--accent3)_18%,var(--surface2))] [stroke:var(--accent3)] [stroke-width:2.5] ${CHAIN_NODE_MOTION}`;

export const HX_CHAIN_NODE_WARNING_CLASS =
  `[fill:color-mix(in_srgb,var(--accent2)_18%,var(--surface2))] [stroke:var(--accent2)] [stroke-width:2.5] ${CHAIN_NODE_MOTION}`;

export const HX_CHAIN_VALUE_CLASS = `[fill:var(--text)] ${MONO} [font-size:14px] font-bold`;

export const HX_CHAIN_ARROW_CLASS = '[stroke:var(--text-subtle)] [stroke-width:1.4]';

export const HX_CHAIN_ARROW_ACTIVE_CLASS = '[stroke:var(--accent)] [stroke-width:2]';

export const HX_CHAIN_ARROW_HEAD_CLASS =
  'fill-none [stroke:var(--text-subtle)] [stroke-width:1.4] [stroke-linecap:round]';

export const HX_CHAIN_ARROW_HEAD_ACTIVE_CLASS =
  'fill-none [stroke:var(--accent)] [stroke-width:2] [stroke-linecap:round]';

export const HX_CHAIN_NULL_CLASS = `[fill:var(--text-subtle)] ${MONO} [font-size:11px] font-semibold`;

/* ── Legend ─────────────────────────────────────────────────────────────── */

export const HX_LEGEND_CLASS = 'flex flex-wrap gap-x-3.5 gap-y-1.5';

export const HX_LEGEND_ITEM_CLASS =
  'inline-flex items-center gap-1.5 text-[11px] text-text-subtle';

export const HX_SWATCH_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-border bg-surface-2';

export const HX_SWATCH_OCCUPIED_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--info)_22%,var(--surface2))] [border-color:var(--info)]',
].join(' ');

export const HX_SWATCH_DELETED_CLASS =
  'size-3 shrink-0 rounded-[4px] border border-dashed border-border bg-transparent';

export const HX_SWATCH_ACTIVE_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--accent)_20%,var(--surface2))] [border-color:var(--accent)]',
].join(' ');

export const HX_SWATCH_COLLISION_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--accent2)_20%,var(--surface2))] [border-color:var(--accent2)]',
].join(' ');

export const HX_SWATCH_TARGET_CLASS = [
  'size-3 shrink-0 rounded-[4px] border',
  '[background:color-mix(in_srgb,var(--accent3)_22%,var(--surface2))] [border-color:var(--accent3)]',
].join(' ');

/* ── Code drawer ────────────────────────────────────────────────────────── */

/** The app shell sidebar sits at z-index 100; the review drawer must clear it. */
export const HX_CODE_DRAWER_EXTRA_CLASS = 'z-[110]';

/* ── State pickers ──────────────────────────────────────────────────────── */

/**
 * @param {string} key
 * @returns {string}
 */
export function swatchClass(key: string): string {
  if (key === 'occupied') return HX_SWATCH_OCCUPIED_CLASS;
  if (key === 'deleted') return HX_SWATCH_DELETED_CLASS;
  if (key === 'active') return HX_SWATCH_ACTIVE_CLASS;
  if (key === 'collision') return HX_SWATCH_COLLISION_CLASS;
  if (key === 'target') return HX_SWATCH_TARGET_CLASS;
  return HX_SWATCH_CLASS;
}

/**
 * The stylesheet layered `.is-visited`, `.is-active`, `.is-success`,
 * `.is-collision`, `.is-remembered`, `.is-deleted-action` and `.is-deleted` in
 * that order, so the last applicable rule wins. A removed slot always carries
 * `.is-deleted`, which overrides the fill, the stroke and the dashes of whatever
 * status it also has and keeps that status' stroke width.
 *
 * @param {{ isActive: boolean, kind: string, isRemembered: boolean, isVisited: boolean, isDeleted: boolean }} state
 * @returns {string}
 */
export function slotBoxClass(state: { isActive: boolean; kind: string; isRemembered: boolean; isVisited: boolean; isDeleted: boolean }): string {
  const status = slotStatus(state);

  if (state.isDeleted) {
    if (status === 'none') return HX_SLOT_BOX_DELETED_CLASS;
    if (status === 'visited' || status === 'remembered') return HX_SLOT_BOX_REMEMBERED_DELETED_CLASS;
    return HX_SLOT_BOX_DELETE_ON_DELETED_CLASS;
  }

  if (status === 'collision') return HX_SLOT_BOX_COLLISION_CLASS;
  if (status === 'success') return HX_SLOT_BOX_SUCCESS_CLASS;
  if (status === 'deleted-action') return HX_SLOT_BOX_DELETED_ACTION_CLASS;
  if (status === 'active') return HX_SLOT_BOX_ACTIVE_CLASS;
  if (status === 'visited') return HX_SLOT_BOX_VISITED_CLASS;
  return HX_SLOT_BOX_CLASS;
}

/**
 * The one status modifier a slot can carry; `tombstone-hit` deliberately has no
 * skin of its own in the original stylesheet.
 *
 * @param {{ isActive: boolean, kind: string, isRemembered: boolean, isVisited: boolean }} state
 * @returns {string}
 */
function slotStatus(state: { isActive: boolean; kind: string; isRemembered: boolean; isVisited: boolean }): string {
  if (state.isActive) {
    if (state.kind === 'delete') return 'deleted-action';
    if (state.kind === 'collision' || state.kind === 'cycle' || state.kind === 'full') return 'collision';
    if (state.kind === 'insert' || state.kind === 'found' || state.kind === 'rehash-move') return 'success';
    if (state.kind === 'tombstone') return 'none';
    return 'active';
  }
  if (state.isRemembered) return 'remembered';
  if (state.isVisited) return 'visited';
  return 'none';
}

/**
 * @param {{ isActive: boolean, kind: string }} state
 * @returns {string}
 */
export function chainNodeClass(state: { isActive: boolean; kind: string }): string {
  if (!state.isActive) return HX_CHAIN_NODE_CLASS;
  if (state.kind === 'insert' || state.kind === 'found' || state.kind === 'rehash-move') {
    return HX_CHAIN_NODE_SUCCESS_CLASS;
  }
  if (state.kind === 'duplicate') return HX_CHAIN_NODE_WARNING_CLASS;
  return HX_CHAIN_NODE_ACTIVE_CLASS;
}

