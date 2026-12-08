// Class strings for the algorithm-design workbench (DP + greedy).
//
// Utilities only: the feature CSS block is gone, so every value here is either
// a semantic token (`bg-surface`, `text-muted-foreground`) or an arbitrary value
// that names the exact custom property (`var(--accent3)`, `var(--font-head)`).
// States own their property outright: a base string never repeats a declaration
// a state string also sets, because same-property utilities do not follow
// class-string order.

const MONO = '[font-family:var(--font-mono)]';
const HEAD = '[font-family:var(--font-head)]';
const BODY = '[font-family:var(--font-body)]';

/* ── Workbench shell ──────────────────────────────────────────────────────── */

export const WORKBENCH_CLASS = [
  'flex min-h-full w-full max-w-full flex-col overflow-x-clip',
  'bg-background text-foreground max-[900px]:min-h-auto',
].join(' ');

export const RAIL_CLASS = [
  'flex flex-col gap-3 border-b border-border bg-surface px-4 py-3.5',
].join(' ');

export const RAIL_TITLE_CLASS = [
  'mt-0 mb-1 text-[20px] font-extrabold tracking-[-0.02em] text-foreground',
  HEAD,
].join(' ');

export const RAIL_COPY_CLASS = 'm-0 text-[12.5px] leading-[1.55] text-muted-foreground';

export const SECTION_CLASS = 'flex flex-col gap-2.5 border-t border-border pt-3';

export const SECTION_TITLE_CLASS = `m-0 text-[13px] font-bold text-foreground ${HEAD}`;

/* ── Algorithm selector ───────────────────────────────────────────────────── */

export const ALGO_LIST_CLASS = 'grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-2';

const ALGO_BTN_BASE = [
  'flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[10px] border',
  'px-[11px] py-[9px] text-start',
  'transition-[border-color,background,color] duration-[160ms]',
  'hover:border-[var(--accent)]',
].join(' ');

// Text colour belongs to the variant, never to the shared base: two utilities
// setting the same property are resolved by Tailwind's emit order, not by the
// order they appear in the class string.
export const ALGO_BTN_CLASS = `${ALGO_BTN_BASE} border-border bg-surface-2 text-foreground`;

export const ALGO_BTN_ACTIVE_CLASS = [
  ALGO_BTN_BASE,
  'border-[var(--accent)] bg-[var(--accent)] text-accent-ink',
  'hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export const ALGO_TITLE_CLASS = `text-[13px] font-bold text-foreground ${HEAD}`;
export const ALGO_TITLE_ACTIVE_CLASS = `text-[13px] font-bold text-accent-ink ${HEAD}`;

export const ALGO_DESC_CLASS = 'text-[11.5px] leading-[1.4] text-muted-foreground';
export const ALGO_DESC_ACTIVE_CLASS = [
  'text-[11.5px] leading-[1.4]',
  'text-[color-mix(in_srgb,var(--accent-ink)_82%,var(--accent))]',
].join(' ');

/** @param {boolean} selected */
export function algoButtonClass(selected: boolean) {
  return selected ? ALGO_BTN_ACTIVE_CLASS : ALGO_BTN_CLASS;
}

/* ── Parameter form ───────────────────────────────────────────────────────── */

export const PARAM_FORM_CLASS = [
  'grid grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))] gap-2.5',
  '[align-items:end]',
].join(' ');

export const FIELD_CLASS = 'flex flex-col gap-1 text-[12px] font-semibold text-foreground';

export const FIELD_HINT_CLASS = 'text-[11px] font-normal leading-[1.4] text-muted-foreground';

export const PRESET_STACK_CLASS = 'flex flex-col gap-1.5';
export const PRESET_BTN_CLASS = 'w-full min-h-[34px]';

export const ERROR_CLASS = [
  'col-span-full m-0 rounded-[8px] border border-[var(--accent2)]',
  'bg-[color-mix(in_srgb,var(--accent2)_10%,var(--surface))]',
  'px-2.5 py-[7px] text-[12px] leading-[1.4] text-[var(--accent2)]',
].join(' ');

export const FORM_ACTIONS_CLASS = 'flex flex-wrap gap-2';
export const FORM_ACTION_CLASS = 'flex-[1_1_auto] min-h-9';
export const TRACEBACK_CLASS = 'w-full min-h-9';

/* ── Rail complexity card (compact variant) ───────────────────────────────── */

export const COMPLEXITY_CARD_CLASS = 'px-3';
export const COMPLEXITY_GRID_CLASS = 'grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-[5px] text-[12px]';
export const COMPLEXITY_LABEL_CLASS = 'text-muted-foreground';
export const COMPLEXITY_VALUE_CLASS = `font-semibold text-[var(--accent3)] ${MONO}`;

/* ── Stage ────────────────────────────────────────────────────────────────── */

export const STAGE_PANE_CLASS = [
  'flex min-w-0 flex-col gap-3.5 px-5 py-[18px] max-[900px]:px-3 max-[900px]:py-3.5',
].join(' ');

export const STAGE_CARD_CLASS = [
  'flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-border bg-surface',
].join(' ');

export const TELEMETRY_BAR_CLASS = [
  'flex flex-wrap items-center gap-x-[18px] gap-y-2.5 border-b border-border bg-surface-2 px-4 py-[11px]',
  'max-[900px]:gap-x-3 max-[900px]:gap-y-2 max-[900px]:px-3 max-[900px]:py-2.5',
].join(' ');

export const TELEMETRY_ITEM_CLASS = 'inline-flex min-w-0 items-center gap-2';
export const TELEMETRY_ITEM_WIDE_CLASS = `${TELEMETRY_ITEM_CLASS} flex-[1_1_260px]`;

export const TELEMETRY_KEY_CLASS = 'whitespace-nowrap text-[12px] font-semibold text-muted-foreground';

const PHASE_PILL_BASE = [
  'inline-flex items-center rounded-[999px] border px-[9px] py-0.5',
  'text-[11.5px] font-bold',
].join(' ');

/** @type {Record<string, string>} */
const PHASE_PILLS = {
  init: 'border-border bg-surface text-foreground',
  fill: [
    'border-[var(--accent)] text-[var(--accent)]',
    'bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))]',
  ].join(' '),
  traceback: [
    'border-[var(--accent3)] text-[var(--accent3)]',
    'bg-[color-mix(in_srgb,var(--accent3)_14%,var(--surface))]',
  ].join(' '),
  done: 'border-[var(--accent3)] bg-[var(--accent3)] text-surface',
};

/** @param {string} phase */
export function phasePillClass(phase: string) {
  return `${PHASE_PILL_BASE} ${(PHASE_PILLS as Record<string, string>)[phase] ?? PHASE_PILLS.init}`;
}

export const RECURRENCE_CLASS = [
  'inline-block max-w-full overflow-x-auto whitespace-nowrap rounded-[6px] border border-border',
  'bg-surface px-2 py-[3px] text-[12px] text-foreground',
  MONO,
].join(' ');

export const RESULT_CLASS = `text-[12.5px] font-bold text-[var(--accent3)] ${MONO}`;

export const TELEMETRY_ALGO_CLASS = `text-[14px] font-bold text-foreground ${HEAD}`;

export const TELEMETRY_METRICS_CLASS = 'flex flex-wrap gap-3.5';
export const TELEMETRY_PAIR_CLASS = 'inline-flex items-center gap-1.5 text-[12.5px]';
export const TELEMETRY_VAL_CLASS = `text-[var(--accent)] ${MONO}`;

export const NARRATION_CLASS = [
  'border-b border-border bg-[color-mix(in_srgb,var(--accent)_4%,var(--surface))]',
  'px-4 py-2.5 text-[13.5px] leading-[1.5] text-foreground',
].join(' ');

/* ── Code drawer ──────────────────────────────────────────────────────────── */

export const CODE_DRAWER_CLASS = 'flex flex-col gap-2.5';

export const CODE_TOGGLE_CLASS = [
  'flex w-full cursor-pointer items-center justify-between rounded-[12px] border border-border',
  'bg-surface px-3.5 py-2.5 text-[13px] font-bold text-foreground',
  'transition-[border-color,background] duration-[160ms]',
  'hover:border-[var(--accent)] hover:bg-surface-2',
  HEAD,
].join(' ');

export const CODE_TOGGLE_LEFT_CLASS = 'inline-flex items-center gap-2';

// The language tabs are shared `CodePanel` buttons; only this workbench wants the
// selected one accent-filled, so the state rides on the element's own aria
// attribute (higher specificity than the ghost/secondary hover utilities).
export const CODE_TAB_ACCENT_CLASS = [
  'aria-selected:border-accent aria-selected:bg-accent aria-selected:text-accent-ink',
  'aria-selected:hover:border-accent aria-selected:hover:text-accent-ink',
  'aria-selected:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

/* ── DP matrix scene ──────────────────────────────────────────────────────── */

export const MATRIX_SHELL_CLASS = 'flex min-w-0 flex-col';

export const MATRIX_SCROLL_CLASS = [
  'max-w-full overflow-x-auto px-4 py-[18px] max-[900px]:px-2.5 max-[900px]:py-3',
].join(' ');

export const MATRIX_GRID_CLASS = 'grid w-max min-w-full gap-[5px]';

export const ROW_GROUP_CLASS = 'contents';

const CELL_BASE = [
  'relative flex min-h-11 items-center justify-center rounded-[8px] px-2 py-1.5',
  'font-semibold',
  'transition-[background,border-color,transform] duration-[160ms]',
].join(' ');

/** @type {Record<string, string>} */
const HEADER_CELLS = {
  corner: `${CELL_BASE} border border-transparent bg-surface-2 text-[12px] text-muted-foreground ${MONO}`,
  colhead: `${CELL_BASE} border border-transparent bg-surface-2 text-[12px] text-muted-foreground ${MONO}`,
  rowhead: [
    CELL_BASE,
    'justify-start border border-transparent bg-surface-2 px-2.5 text-[12px]',
    'whitespace-nowrap text-foreground',
    BODY,
  ].join(' '),
};

/**
 * @param {'corner' | 'colhead' | 'rowhead'} kind
 */
export function dpHeaderCellClass(kind: 'corner' | 'colhead' | 'rowhead') {
  return HEADER_CELLS[kind] ?? HEADER_CELLS.colhead;
}

const DATA_CELL = `${CELL_BASE} cursor-default border text-[13px]`;

// One exclusive paint per cell: the legacy cascade let the last matching state
// win every shared property, so the markup passes a single highest-priority one.
/** @type {Record<string, string>} */
const DATA_CELL_STATES = {
  plain: 'border-border bg-surface text-foreground',
  empty: [
    'border-border bg-[color-mix(in_srgb,var(--surface2)_55%,var(--surface))]',
    'text-muted-foreground',
  ].join(' '),
  inf: 'border-border bg-surface text-muted-foreground',
  traceback: [
    'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_18%,var(--surface))]',
    'text-foreground',
  ].join(' '),
  dependency: [
    'border-2 border-[var(--accent4)]',
    'bg-[color-mix(in_srgb,var(--accent4)_18%,var(--surface))] text-foreground',
  ].join(' '),
  active: [
    'border-2 border-[var(--accent)]',
    'bg-[color-mix(in_srgb,var(--accent)_22%,var(--surface))] text-foreground',
    '[box-shadow:0_0_0_3px_color-mix(in_srgb,var(--accent)_22%,transparent)]',
  ].join(' '),
};

/** @param {string} state */
export function dpDataCellClass(state: string) {
  return `${DATA_CELL} ${MONO} ${(DATA_CELL_STATES as Record<string, string>)[state] ?? DATA_CELL_STATES.plain}`;
}

export const DP_CELL_DIR_CLASS = [
  'absolute top-0.5 left-1 text-[10px] leading-none font-extrabold text-[var(--accent3)]',
].join(' ');

export const DP_CELL_DIR_ACTIVE_CLASS = [
  'absolute top-0.5 left-1 text-[10px] leading-none font-extrabold text-[var(--accent)]',
].join(' ');

export const MATRIX_FOOTER_CLASS = [
  'flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t border-border',
  'bg-surface-2 px-4 py-2.5 text-[12px]',
].join(' ');

export const LEGEND_CLASS = 'flex flex-wrap items-center gap-3';
export const LEGEND_ITEM_CLASS = 'inline-flex items-center gap-1.5 text-muted-foreground';

const SWATCH_BASE = 'size-3 rounded-[4px] border-2';

/** @type {Record<string, string>} */
const SWATCHES = {
  active: 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_28%,var(--surface))]',
  dep: 'border-[var(--accent4)] bg-[color-mix(in_srgb,var(--accent4)_24%,var(--surface))]',
  trace: 'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_24%,var(--surface))]',
  empty: 'border-border bg-surface-2',
};

/** @param {'active' | 'dep' | 'trace' | 'empty'} tone */
export function swatchClass(tone: string) {
  return `${SWATCH_BASE} ${(SWATCHES as Record<string, string>)[tone] ?? SWATCHES.empty}`;
}

export const INSPECT_READOUT_CLASS = 'inline-flex items-center gap-1.5 text-muted-foreground';
export const INSPECT_VAL_CLASS = `font-semibold text-foreground ${MONO}`;

/* ── Greedy scenes: shared framing ────────────────────────────────────────── */

export const GREEDY_VIEW_CLASS = 'flex min-w-0 flex-col gap-3.5 p-4';

export const GREEDY_HEAD_CLASS = 'flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2';

export const GREEDY_HEAD_TITLE_CLASS = `m-0 text-[14px] font-bold text-foreground ${HEAD}`;

export const GREEDY_LEGEND_CLASS = 'flex flex-wrap gap-3 text-[12px] text-muted-foreground';
export const GREEDY_LEGEND_ITEM_CLASS = 'inline-flex items-center gap-[5px]';

const GREEDY_DOT_BASE = 'size-2.5 rounded-[3px]';

/** @type {Record<string, string>} */
const GREEDY_DOTS = {
  accepted: 'bg-[var(--accent3)]',
  rejected: 'bg-[var(--accent2)]',
  active: 'bg-[var(--accent)]',
};

/** @param {'accepted' | 'rejected' | 'active'} tone */
export function greedyDotClass(tone: 'accepted' | 'rejected' | 'active') {
  return `${GREEDY_DOT_BASE} ${(GREEDY_DOTS as Record<string, string>)[tone] ?? GREEDY_DOTS.active}`;
}

export const GREEDY_STATS_CLASS = 'flex flex-wrap gap-3 text-[12.5px] text-muted-foreground';
export const GREEDY_STAT_STRONG_CLASS = `text-foreground ${MONO}`;
export const GREEDY_STAT_STRONG_EMERALD_CLASS = `text-[var(--accent3)] ${MONO}`;

/* ── Greedy scene: interval timeline (gantt) ──────────────────────────────── */

export const GANTT_SCROLL_CLASS = 'max-w-full overflow-x-auto pb-1';
export const GANTT_CLASS = 'flex min-w-[460px] flex-col gap-2';
export const GANTT_ROWS_CLASS = 'flex flex-col gap-[7px]';

const GANTT_ROW_BASE = [
  'grid grid-cols-[92px_minmax(220px,1fr)_82px] items-center gap-2.5',
  'rounded-[9px] border px-2 py-[5px]',
  'transition-[border-color,background] duration-[160ms]',
].join(' ');

export const GANTT_ROW_CLASS = `${GANTT_ROW_BASE} border-transparent bg-surface-2`;

export const GANTT_ROW_ACTIVE_CLASS = [
  GANTT_ROW_BASE,
  'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]',
].join(' ');

export const GANTT_LABEL_CLASS = `flex items-baseline gap-1.5 text-[12px] ${MONO}`;
export const GANTT_NAME_CLASS = 'font-bold text-foreground';
export const GANTT_RANGE_CLASS = 'text-[11px] text-muted-foreground';

export const GANTT_TRACK_CLASS = [
  'relative h-7 overflow-hidden rounded-[6px] border border-border bg-surface',
].join(' ');

export const GANTT_CURSOR_CLASS = 'absolute inset-y-0 z-[3] w-0.5 bg-[var(--accent)]';

const GANTT_BAR_BASE = [
  'absolute inset-y-[3px] z-[2] flex items-center justify-center overflow-hidden',
  'rounded-[5px] px-1.5 text-[11px] font-bold whitespace-nowrap',
  'transition-[background,border-color] duration-[180ms]',
  MONO,
].join(' ');

/** @type {Record<string, string>} */
const GANTT_BARS = {
  pending: 'border border-border bg-surface-2 text-muted-foreground',
  active: [
    'border-2 border-[var(--accent)]',
    'bg-[color-mix(in_srgb,var(--accent)_22%,var(--surface))] text-foreground',
  ].join(' '),
  accepted: [
    'border-[1.5px] border-[var(--accent3)]',
    'bg-[color-mix(in_srgb,var(--accent3)_24%,var(--surface))] text-foreground',
  ].join(' '),
  rejected: [
    'border border-dashed border-[var(--accent2)]',
    'bg-[color-mix(in_srgb,var(--accent2)_15%,var(--surface))] text-[var(--accent2)]',
    'line-through',
  ].join(' '),
};

/** @param {'pending' | 'active' | 'accepted' | 'rejected'} state */
export function ganttBarClass(state: 'pending' | 'active' | 'accepted' | 'rejected') {
  return `${GANTT_BAR_BASE} ${(GANTT_BARS as Record<string, string>)[state] ?? GANTT_BARS.pending}`;
}

export const GANTT_BAR_TEXT_CLASS = 'truncate';

export const GANTT_AXIS_CLASS = [
  'grid grid-cols-[92px_minmax(220px,1fr)_82px] gap-2.5 px-2',
  'text-[11px] text-muted-foreground',
  MONO,
].join(' ');

export const GANTT_AXIS_TICKS_CLASS = 'flex justify-between';

/* ── Status pills ─────────────────────────────────────────────────────────── */

const PILL_BASE = [
  'inline-flex items-center justify-center rounded-[999px] border px-2 py-[3px]',
  'text-[11px] font-bold whitespace-nowrap',
].join(' ');

/** @type {Record<string, string>} */
const PILLS = {
  pending: 'border-border bg-surface text-muted-foreground',
  accepted: [
    'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_14%,var(--surface))]',
    'text-[var(--accent3)]',
  ].join(' '),
  partial: [
    'border-[var(--accent4)] bg-[color-mix(in_srgb,var(--accent4)_16%,var(--surface))]',
    'text-[var(--accent4)]',
  ].join(' '),
  rejected: [
    'border-[var(--accent2)] bg-[color-mix(in_srgb,var(--accent2)_12%,var(--surface))]',
    'text-[var(--accent2)]',
  ].join(' '),
  active: [
    'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
    'text-[var(--accent)]',
  ].join(' '),
};

/** @param {'pending' | 'accepted' | 'partial' | 'rejected' | 'active'} state */
export function statusPillClass(state: 'pending' | 'accepted' | 'partial' | 'rejected' | 'active') {
  return `${PILL_BASE} ${(PILLS as Record<string, string>)[state] ?? PILLS.pending}`;
}

/* ── Greedy scene: knapsack fill ──────────────────────────────────────────── */

export const FILL_BLOCK_CLASS = 'flex flex-col gap-1.5';
export const FILL_CAPTION_CLASS = 'flex justify-between text-[12px] text-muted-foreground';

export const FILL_BAR_CLASS = [
  'flex h-7 w-full overflow-hidden rounded-[8px] border border-border bg-surface-2',
].join(' ');

const FILL_SEG_BASE = [
  'flex items-center justify-center overflow-hidden text-[11px] font-bold whitespace-nowrap',
  'text-surface transition-[width] duration-[220ms]',
  'border-e border-e-[color-mix(in_srgb,var(--surface)_40%,transparent)]',
  MONO,
].join(' ');

/** @type {Record<string, string>} */
const FILL_SEG_TONES = {
  accent: 'bg-[var(--accent)]',
  accent3: 'bg-[var(--accent3)]',
  accent4: 'bg-[var(--accent4)]',
  accent2: 'bg-[var(--accent2)]',
};

// Tailwind scans the raw source text, so the whole arbitrary value has to sit in
// one literal; splitting it across fragments yields no candidate at all.
const FILL_SEG_FRACTION =
  '[background-image:repeating-linear-gradient(-45deg,transparent,transparent_6px,color-mix(in_srgb,var(--surface)_18%,transparent)_6px,color-mix(in_srgb,var(--surface)_18%,transparent)_12px)]';

/**
 * @param {'accent' | 'accent3' | 'accent4' | 'accent2'} tone
 * @param {boolean} fraction
 */
export function fillSegmentClass(tone: string, fraction = false) {
  const paint = (FILL_SEG_TONES as Record<string, string>)[tone] ?? FILL_SEG_TONES.accent;
  return `${FILL_SEG_BASE} ${paint}${fraction ? ` ${FILL_SEG_FRACTION}` : ''}`;
}

export const ITEM_LIST_CLASS = 'flex flex-col gap-[7px]';

const ITEM_ROW_BASE = [
  'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[10px] border',
  'px-3 py-[9px]',
  'transition-[border-color,background] duration-[160ms]',
].join(' ');

export const ITEM_ROW_CLASS = `${ITEM_ROW_BASE} border-border bg-surface-2`;

export const ITEM_ROW_ACTIVE_CLASS = [
  ITEM_ROW_BASE,
  'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]',
].join(' ');

export const ITEM_IDENT_CLASS = 'inline-flex items-center gap-2.5';
export const ITEM_NAME_CLASS = `text-[14px] font-extrabold text-foreground ${HEAD}`;

export const ITEM_RATIO_CLASS = [
  'rounded-[6px] border border-border bg-surface px-[7px] py-0.5',
  'text-[12px] text-[var(--accent)]',
  MONO,
].join(' ');

export const ITEM_NUMS_CLASS = `inline-flex flex-wrap gap-2.5 text-[12px] text-muted-foreground ${MONO}`;
export const ITEM_GAIN_CLASS = 'font-bold text-[var(--accent3)]';

/* ── Greedy scene: coin change ────────────────────────────────────────────── */

export const COIN_GRID_CLASS = 'flex flex-wrap gap-2.5';

const COIN_CARD_BASE = [
  'flex min-w-[72px] flex-col items-center gap-1.5 rounded-[12px] border',
  'px-3 py-2.5',
  'transition-[border-color,background] duration-[160ms]',
].join(' ');

export const COIN_CARD_CLASS = `${COIN_CARD_BASE} border-border bg-surface-2`;

export const COIN_CARD_PICKED_CLASS = [
  COIN_CARD_BASE,
  'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_12%,var(--surface))]',
].join(' ');

export const COIN_CARD_ACTIVE_CLASS = [
  COIN_CARD_BASE,
  'border-2 border-[var(--accent)]',
  'bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
].join(' ');

export const COIN_CARD_SKIPPED_CLASS = 'opacity-[0.58]';

export const COIN_DISC_CLASS = [
  'grid size-[38px] place-items-center rounded-[50%] border-2 border-[var(--accent4)]',
  'bg-[color-mix(in_srgb,var(--accent4)_14%,var(--surface))]',
  'text-[14px] font-extrabold text-foreground',
  MONO,
].join(' ');

export const COIN_META_CLASS = `text-[12px] font-bold text-muted-foreground ${MONO}`;
export const COIN_META_PICKED_CLASS = `text-[12px] font-bold text-[var(--accent3)] ${MONO}`;

export const PICKED_STRIP_CLASS = [
  'flex flex-wrap items-center gap-2 rounded-[10px] border border-border bg-surface-2',
  'px-3 py-2.5 text-[12.5px]',
].join(' ');

export const PICKED_LABEL_CLASS = 'font-semibold text-muted-foreground';
export const PICKED_EMPTY_CLASS = 'text-muted-foreground';
export const PICKED_PILLS_CLASS = 'flex flex-wrap gap-1.5';

export const COIN_PILL_CLASS = [
  'inline-flex min-w-7 items-center justify-center rounded-[999px]',
  'border border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_14%,var(--surface))]',
  'px-2 py-0.5 text-[12px] font-bold text-foreground',
  MONO,
].join(' ');

/* ── Counterexample verdict ───────────────────────────────────────────────── */

const VERDICT_BASE = [
  'flex flex-col gap-2 rounded-[12px] border px-3.5 py-3',
].join(' ');

/** @type {Record<string, string>} */
const VERDICT_TONES = {
  optimal: [
    'border-[var(--accent3)]',
    'bg-[color-mix(in_srgb,var(--accent3)_10%,var(--surface))]',
  ].join(' '),
  fail: [
    'border-[var(--accent2)]',
    'bg-[color-mix(in_srgb,var(--accent2)_10%,var(--surface))]',
  ].join(' '),
  impossible: [
    'border-[var(--accent4)]',
    'bg-[color-mix(in_srgb,var(--accent4)_10%,var(--surface))]',
  ].join(' '),
};

/** @param {'optimal' | 'fail' | 'impossible'} tone */
export function verdictClass(tone: string) {
  return `${VERDICT_BASE} ${(VERDICT_TONES as Record<string, string>)[tone] ?? VERDICT_TONES.optimal}`;
}

const VERDICT_HEAD_BASE = `inline-flex items-center gap-[7px] text-[13.5px] ${HEAD}`;

/** @type {Record<string, string>} */
const VERDICT_HEADS = {
  optimal: 'text-[var(--accent3)]',
  fail: 'text-[var(--destructive-text)]',
  impossible: 'text-[var(--warning-text)]',
};

/** @param {'optimal' | 'fail' | 'impossible'} tone */
export function verdictHeadClass(tone: string) {
  return `${VERDICT_HEAD_BASE} ${(VERDICT_HEADS as Record<string, string>)[tone] ?? VERDICT_HEADS.optimal}`;
}

export const VERDICT_BODY_CLASS = 'm-0 text-[12.5px] leading-[1.5] text-muted-foreground';

export const VERDICT_COMPARE_CLASS = [
  'grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5 border-t border-border pt-1.5',
  'max-[900px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

export const VERDICT_COL_CLASS = 'flex flex-col gap-0.5';
export const VERDICT_COL_LABEL_CLASS = 'text-[11.5px] text-muted-foreground';
export const VERDICT_COL_VAL_CLASS = `text-[12.5px] font-bold text-foreground ${MONO}`;

/* ── Related-links strip ──────────────────────────────────────────────────── */

export const RELATED_STRIP_CLASS = [
  'flex flex-col gap-2 rounded-[12px] border border-border bg-surface px-3.5 py-3',
].join(' ');

export const RELATED_TITLE_CLASS = `m-0 text-[12.5px] font-bold text-foreground ${HEAD}`;

export const RELATED_LINKS_CLASS = [
  'grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 max-[900px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

export const RELATED_LINK_CLASS = [
  'flex items-start justify-between gap-2 rounded-[9px] border border-border bg-surface-2',
  'px-[11px] py-[9px] text-foreground',
  'transition-[border-color,background] duration-[160ms]',
  'hover:border-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]',
].join(' ');

export const RELATED_LINK_TITLE_CLASS = `mb-0.5 block text-[12.5px] ${HEAD}`;
export const RELATED_LINK_DESC_CLASS = 'block text-[11.5px] leading-[1.4] text-muted-foreground';
