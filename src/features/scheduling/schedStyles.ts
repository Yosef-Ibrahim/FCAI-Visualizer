// Class strings for the CPU scheduling visualizer (replaces the `sched-*` CSS
// block). Everything here is a complete literal so the Tailwind scanner can see
// it: conditional states pick one whole string instead of stacking two
// utilities for the same property, and no legacy rule is left to cascade into.

const MONO = '[font-family:var(--font-mono)]';
const HEAD = '[font-family:var(--font-head)]';

/* The legacy rules asked for a 2px ring with a 2px offset; the shared base
 * sheet draws a 3px ring on every button, so the tighter ring is repeated on
 * the scheduling controls that owned the smaller one. */
const FOCUS_RING = 'focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:[outline-offset:2px]';

const CARD_TRANSITION = '[transition:border-color_0.15s,background_0.15s,color_0.15s] motion-reduce:transition-none';

/* ── Page shell ─────────────────────────────────────────────────────────── */

export const SCHED_PAGE_CLASS = [
  'flex min-h-full w-full flex-col gap-3.5 overflow-x-clip',
  'bg-background p-[clamp(14px,2vw,22px)] text-foreground',
  'max-[720px]:gap-3 max-[720px]:p-3',
].join(' ');

/* ── Process colour palette ─────────────────────────────────────────────── */

/* Eight slots; 5–8 swap their hex for a chart token per theme. */
const PROC_COLOR_CLASSES: readonly string[] = Object.freeze([
  '[--proc-col:var(--accent)]',
  '[--proc-col:var(--accent3)]',
  '[--proc-col:var(--accent4)]',
  '[--proc-col:var(--accent2)]',
  '[--proc-col:#7054ad] dark:[--proc-col:var(--chart-4)] theme-light:[--proc-col:var(--chart-4)]',
  '[--proc-col:#0e8aa3] dark:[--proc-col:var(--chart-6)] theme-light:[--proc-col:var(--chart-2)]',
  '[--proc-col:#c46a2c] dark:[--proc-col:var(--chart-3)] theme-light:[--proc-col:var(--chart-5)]',
  '[--proc-col:#4f6bd6] dark:[--proc-col:var(--chart-1)] theme-light:[--proc-col:var(--chart-7)]',
]);

/** Palette slot for a 1-based process colour index. */
export function schedProcColorClass(index: number): string {
  return PROC_COLOR_CLASSES[Math.min(Math.max(index, 1), 8) - 1];
}

/* ── Header ─────────────────────────────────────────────────────────────── */

export const SCHED_HEADER_CLASS = 'flex flex-wrap items-center justify-between gap-x-[18px] gap-y-3';

export const SCHED_HEADER_TITLE_CLASS = 'flex min-w-0 flex-col gap-0.5';

export const SCHED_HEADER_H2_CLASS = [
  'm-0 text-[clamp(20px,2.2vw,25px)] leading-[1.2] font-[800] tracking-[-0.02em] text-foreground',
  HEAD,
].join(' ');

export const SCHED_HEADER_DESC_CLASS = 'text-[13px] leading-[1.45] text-text-muted';

export const SCHED_NARRATION_CLASS = [
  'inline-flex max-w-[68ch] flex-wrap items-center gap-2 rounded-[10px] border border-border',
  'bg-surface px-3 py-[7px] text-[13px] leading-[1.45]',
].join(' ');

export const SCHED_NARRATION_TEXT_CLASS = 'font-medium text-foreground';

export const SCHED_FORMULA_CHIP_CLASS = [
  'rounded-[6px] bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface2))] px-2 py-0.5',
  'text-[11.5px] font-semibold text-accent',
  MONO,
].join(' ');

const PHASE_PILL_BASE = 'inline-flex items-center rounded-[999px] px-2 py-0.5 text-[11px] font-bold';

/** Phase badge; unknown phases keep the neutral fill. */
export function schedPhasePillClass(phase: string): string {
  switch (phase) {
    case 'dispatch':
    case 'run':
      return `${PHASE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-accent`;
    case 'preempt':
    case 'demote':
      return `${PHASE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent2)_15%,var(--surface))] text-accent-2`;
    case 'complete':
    case 'done':
      return `${PHASE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent3)_15%,var(--surface))] text-accent-3`;
    case 'arrive':
    case 'idle':
      return `${PHASE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent4)_16%,var(--surface))] text-accent-4`;
    default:
      return `${PHASE_PILL_BASE} bg-surface-2 text-text-muted`;
  }
}

/* ── Control bar ────────────────────────────────────────────────────────── */

export const SCHED_TOOLBAR_CLASS = [
  'flex flex-col gap-2.5 rounded-[var(--radius)] border border-border bg-surface',
  'px-3.5 py-3 shadow-[0_5px_18px_rgba(22,50,79,0.045)]',
].join(' ');

export const SCHED_ALGO_TABS_CLASS = 'flex flex-wrap gap-1.5 border-b border-border pb-2.5';

const ALGO_TAB_BASE = [
  'min-h-[34px] cursor-pointer rounded-[9px] border px-[13px] py-[5px]',
  'text-[12.5px] font-bold',
  CARD_TRANSITION,
].join(' ');

/** Scheduler tab; the active tab keeps its accent text on hover. */
export function schedAlgoTabClass(active: boolean): string {
  return active
    ? `${ALGO_TAB_BASE} border-accent bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-accent hover:border-accent`
    : `${ALGO_TAB_BASE} border-border bg-surface-2 text-text-muted hover:border-accent hover:text-foreground`;
}

export const SCHED_TOOLBAR_CONTROLS_CLASS =
  'flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2.5';

export const SCHED_CTRL_CLUSTER_CLASS = 'flex flex-wrap items-center gap-2';

export const SCHED_CTRL_DIVIDER_CLASS = 'h-[26px] w-px bg-border max-[720px]:hidden';

export const SCHED_PLAYBACK_ROW_CLASS = 'w-full';

const BTN_BASE = [
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border',
  'text-[12.5px] font-bold',
  CARD_TRANSITION,
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-[0.42]',
].join(' ');

/* The plain look is shared; every variant spells out its own border, surface
 * and text colour so no two utilities fight over the same property. */
const BTN_PLAIN_LOOK = 'border-border bg-surface-2 text-foreground hover:border-accent hover:text-accent';

/** Toolbar button variants: plain, accent (randomise), primary (apply). */
export function schedBtnClass(variant?: 'accent' | 'primary' | 'active'): string {
  if (variant === 'accent') {
    return [
      BTN_BASE, 'min-h-9 px-3',
      'border-[color-mix(in_srgb,var(--accent3)_50%,var(--border))]',
      'bg-[color-mix(in_srgb,var(--accent3)_12%,var(--surface))] text-accent-3',
      'hover:border-accent-3',
      'hover:bg-[color-mix(in_srgb,var(--accent3)_18%,var(--surface))] hover:text-accent-3',
    ].join(' ');
  }
  if (variant === 'primary') {
    return [
      BTN_BASE, 'min-h-9 px-[15px]',
      'border-accent bg-accent text-primary-foreground',
      'hover:border-accent hover:text-primary-foreground hover:brightness-[1.08]',
    ].join(' ');
  }
  if (variant === 'active') {
    return [
      BTN_BASE, 'min-h-9 px-3',
      'border-accent bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))] text-accent',
      'hover:border-accent hover:text-accent',
    ].join(' ');
  }
  return `${BTN_BASE} min-h-9 px-3 ${BTN_PLAIN_LOOK}`;
}

export function schedIconBtnClass(): string {
  return `${BTN_BASE} h-9 w-9 px-0 ${BTN_PLAIN_LOOK}`;
}

const STAGE_SIZE = 'box-border h-10 min-h-10 flex-none';

/** Stage toolbar buttons are a fixed 40px tall. */
export function schedStageBtnClass(variant?: 'active'): string {
  if (variant === 'active') {
    return [
      BTN_BASE, 'px-3',
      'border-accent bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))] text-accent',
      'hover:border-accent hover:text-accent', STAGE_SIZE, 'whitespace-nowrap',
    ].join(' ');
  }
  return `${BTN_BASE} px-3 ${BTN_PLAIN_LOOK} ${STAGE_SIZE} whitespace-nowrap`;
}

export const SCHED_SEG_INLINE_CLASS = 'inline-flex rounded-[9px] border border-border bg-surface-2 p-0.5';

export const SCHED_STAGE_SEG_INLINE_CLASS = [
  'inline-flex items-center rounded-[9px] border border-border bg-surface-2 p-[3px]',
  STAGE_SIZE,
].join(' ');

const SEG_BTN_BASE = [
  'cursor-pointer border-none font-bold',
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-[0.42]',
].join(' ');

/** Segmented control item; the stage variant is tighter and 32px tall. */
export function schedSegBtnClass(active: boolean, compact = false): string {
  const size = compact
    ? 'min-h-8 whitespace-nowrap rounded-[7px] px-3 text-[12.5px] leading-none'
    : 'min-h-[30px] rounded-[7px] px-2.5 text-[12px]';
  if (!active) return `${SEG_BTN_BASE} ${size} bg-transparent text-text-muted`;
  return compact
    ? `${SEG_BTN_BASE} ${size} bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))] text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_55%,transparent)]`
    : `${SEG_BTN_BASE} ${size} bg-surface text-accent shadow-[0_1px_4px_rgba(0,0,0,0.08)]`;
}

export const SCHED_INLINE_FIELD_CLASS =
  'inline-flex items-center gap-1.5 text-[12px] font-semibold text-text-muted';

export const SCHED_SELECT_CLASS = [
  'min-h-[34px] rounded-[8px] border border-border bg-surface-2 px-2 py-1',
  'dark:border-input dark:bg-input-background',
  'text-[12.5px] font-semibold text-foreground',
  MONO,
].join(' ');

export const SCHED_NUM_INPUT_CLASS = `${SCHED_SELECT_CLASS} w-[58px] text-center`;

/* ── Workload editor ────────────────────────────────────────────────────── */

export const SCHED_EDITOR_DRAWER_CLASS = 'flex flex-col gap-2.5 border-t border-border pt-3';

export const SCHED_EDITOR_HEAD_CLASS = 'flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px]';

export const SCHED_EDITOR_COUNT_CLASS = [
  'rounded-[999px] bg-surface-2 px-2 py-0.5 text-[11px] font-bold text-text-muted',
  MONO,
].join(' ');

export const SCHED_EDITOR_NOTE_CLASS = 'text-[12px] text-text-muted';

export const SCHED_EDITOR_CHIPS_CLASS = 'flex flex-wrap gap-2';

export const SCHED_EDITOR_CARD_CLASS = [
  'flex min-w-[142px] flex-col gap-1.5 rounded-[10px] border border-border',
  'bg-surface-2 px-2.5 py-2',
].join(' ');

export const SCHED_EDITOR_CARD_TOP_CLASS = 'flex items-center justify-between';

export const SCHED_EDITOR_PID_CLASS = `text-[12.5px] font-extrabold text-accent ${MONO}`;

export const SCHED_ROW_REMOVE_CLASS = [
  'grid h-6 w-6 cursor-pointer place-items-center rounded-[6px] border-none bg-transparent text-text-muted',
  'hover:bg-[color-mix(in_srgb,var(--accent2)_14%,transparent)] hover:text-accent-2',
].join(' ');

export const SCHED_EDITOR_FIELDS_CLASS = 'flex gap-1.5';

export const SCHED_EDITOR_FIELD_LABEL_CLASS =
  'flex flex-col gap-[3px] text-[10.5px] font-semibold text-text-muted';

export const SCHED_CELL_INPUT_CLASS = [
  'w-[58px] rounded-[6px] border border-border bg-surface px-1.5 py-1',
  'dark:border-input dark:bg-input-background',
  'text-[12px] text-foreground',
  MONO,
].join(' ');

export const SCHED_EDITOR_FOOTER_CLASS = 'flex flex-wrap gap-2';

export const SCHED_ERROR_MSG_CLASS = 'm-0 text-[12px] font-semibold text-accent-2';

/* ── Workspace + cards ──────────────────────────────────────────────────── */

export const SCHED_WORKSPACE_CLASS = [
  'grid grid-cols-[minmax(0,1.55fr)_minmax(330px,430px)] gap-4 [align-items:start]',
  'max-[1180px]:grid-cols-1',
].join(' ');

export const SCHED_COLUMN_CLASS = 'flex min-w-0 flex-col gap-3.5';

export const SCHED_CARD_CLASS = [
  'min-w-0 rounded-[var(--radius)] border border-border bg-surface px-4 py-3.5',
  'shadow-[0_5px_18px_rgba(22,50,79,0.045)]',
].join(' ');

export const SCHED_CARD_HEAD_CLASS =
  'mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2';

export const SCHED_CARD_TITLE_CLASS = [
  'm-0 text-[14.5px] leading-[1.25] font-[750] text-foreground',
  HEAD,
].join(' ');

export const SCHED_CARD_SUB_CLASS = 'mx-0 mb-0 mt-0.5 text-[12px] text-text-muted';

/* ── Telemetry strip ────────────────────────────────────────────────────── */

export const SCHED_TELEMETRY_CLASS = [
  'grid grid-cols-7 overflow-hidden rounded-[var(--radius)] border border-border bg-surface',
  'max-[1180px]:grid-cols-4 max-[720px]:grid-cols-2',
].join(' ');

/* `border-e` is dropped per cell instead of with `:last-child`: the seven cells
 * are fixed and the responsive rules disagree on which column ends a row. */
const METRIC_BORDERS: readonly string[] = Object.freeze([
  'border-e',
  'border-e max-[720px]:[&:nth-child(2)]:border-e-0',
  'border-e max-[720px]:[&:nth-child(3)]:border-t',
  'border-e max-[1180px]:[&:nth-child(4)]:border-e-0 max-[720px]:[&:nth-child(4)]:border-t',
  'border-e max-[1180px]:[&:nth-child(5)]:border-t',
  'border-e max-[1180px]:[&:nth-child(6)]:border-t max-[720px]:[&:nth-child(6)]:border-e-0',
  'max-[1180px]:[&:nth-child(7)]:border-t',
]);

/** One telemetry cell; `index` is 1-based and drives the row separators. */
export function schedMetricClass(index: number): string {
  const borders = METRIC_BORDERS[index - 1] ?? 'border-e';
  return `flex min-w-0 flex-col gap-[3px] border-border px-3 py-2.5 ${borders}`;
}

export const SCHED_METRIC_LABEL_CLASS =
  'truncate text-[11px] leading-[normal] font-semibold text-text-muted';

export const SCHED_METRIC_VALUE_CLASS = `text-[14px] font-extrabold text-foreground ${MONO}`;

export const SCHED_METRIC_VALUE_ACCENT_CLASS = `text-[14px] font-extrabold text-accent ${MONO}`;

export const SCHED_METRIC_VALUE_GOOD_CLASS = `text-[14px] font-extrabold text-accent-3 ${MONO}`;

/* ── Gantt chart ────────────────────────────────────────────────────────── */

export const SCHED_SPAN_BADGE_CLASS = [
  'rounded-[8px] border border-border bg-surface-2 px-[9px] py-[3px]',
  'text-[11.5px] font-bold text-text-muted',
  MONO,
].join(' ');

export const SCHED_GANTT_EMPTY_CLASS = [
  'flex items-center gap-3 rounded-[10px] border border-dashed border-border',
  'bg-surface-2 px-3.5 py-[18px] text-[13px] text-text-muted',
].join(' ');

export const SCHED_GANTT_ORIGIN_CLASS = [
  'rounded-[6px] bg-surface px-2 py-0.5 text-[12px] font-bold text-accent',
  MONO,
].join(' ');

export const SCHED_GANTT_SCROLL_CLASS = 'overflow-x-auto px-0.5 pb-1.5 pt-1';

export const SCHED_GANTT_TRACK_CLASS = 'flex min-w-full items-stretch';

export const SCHED_GANTT_COL_CLASS = 'flex min-w-[48px] flex-col';

/* Widths and colours are the only things the legacy block changed between
 * states, so each state returns one self-contained literal: a second utility
 * for the same property would be resolved by stylesheet order, not by the
 * order of the class names. */
const GANTT_WIDTHS = [
  '[border-block-start-width:1.5px]',
  '[border-block-end-width:1.5px]',
  '[border-inline-start-width:1.5px]',
  '[border-inline-end-width:1px]',
].join(' ');

const GANTT_WIDTHS_LAST = [
  '[border-block-start-width:1.5px]',
  '[border-block-end-width:1.5px]',
  '[border-inline-start-width:1.5px]',
  '[border-inline-end-width:1.5px]',
].join(' ');

const GANTT_MOTION = '[transition:opacity_0.2s,border-color_0.2s,background_0.2s] motion-reduce:transition-none';

export interface GanttBlockState {
  idle: boolean;
  upcoming: boolean;
  running: boolean;
  selected: boolean;
  clickable: boolean;
  first: boolean;
  last: boolean;
}

/** One Gantt slice; executed, upcoming, idle and selected states differ. */
export function schedGanttBlockClass(state: GanttBlockState): string {
  const parts = [
    'relative flex h-[58px] flex-col items-center justify-center gap-0.5 overflow-hidden px-1 py-1.5',
    GANTT_MOTION,
    state.last ? GANTT_WIDTHS_LAST : GANTT_WIDTHS,
  ];

  if (state.idle || state.upcoming) {
    parts.push('border-dashed border-border');
  } else if (state.selected || state.running) {
    parts.push('border-solid [border-color:var(--proc-col)]');
  } else {
    parts.push('border-solid [border-color:color-mix(in_srgb,var(--proc-col,var(--border))_62%,var(--border))]');
  }

  if (state.idle) {
    parts.push('text-text-muted');
    parts.push('bg-[repeating-linear-gradient(-45deg,var(--surface2),var(--surface2)_6px,var(--surface3)_6px,var(--surface3)_12px)]');
  } else if (state.upcoming) {
    parts.push('bg-surface-2 text-foreground opacity-[0.45]');
  } else {
    parts.push('bg-[color-mix(in_srgb,var(--proc-col,var(--surface2))_18%,var(--surface))] text-foreground');
  }

  if (state.selected) {
    parts.push('shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--proc-col,var(--accent))_55%,transparent)]');
  } else if (state.running) {
    parts.push('shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--proc-col)_48%,transparent)]');
  }

  if (state.clickable) {
    parts.push('cursor-pointer');
    parts.push('hover:[border-color:var(--proc-col,var(--accent))]');
    parts.push('hover:bg-[color-mix(in_srgb,var(--proc-col,var(--accent))_28%,var(--surface))]');
    parts.push(FOCUS_RING);
  }

  if (state.first) parts.push('rounded-ss-[10px] rounded-es-[10px]');
  if (state.last) parts.push('rounded-se-[10px] rounded-ee-[10px]');

  return parts.join(' ');
}

export const SCHED_GANTT_PARTIAL_FILL_CLASS = [
  'pointer-events-none absolute bottom-0 left-0 right-auto top-0',
  'bg-[color-mix(in_srgb,var(--proc-col)_22%,transparent)]',
].join(' ');

export const SCHED_GANTT_PID_CLASS = `relative z-[1] text-[13.5px] font-extrabold text-foreground ${MONO}`;

export const SCHED_GANTT_META_CLASS = `relative z-[1] text-[10.5px] font-semibold text-text-muted ${MONO}`;

export const SCHED_GANTT_TICKS_CLASS = [
  'relative flex h-5 justify-between pt-1 text-[11px] font-bold text-text-muted',
  MONO,
].join(' ');

export const SCHED_GANTT_TICK_END_CLASS = 'ml-auto [transform:translateX(50%)]';

export const SCHED_GANTT_TICK_LAST_CLASS = 'ml-auto';

export const SCHED_GANTT_SCRUBBER_CLASS = 'mt-2.5 flex items-center gap-3 border-t border-border pt-2.5';

export const SCHED_SCRUBBER_INPUT_CLASS = 'flex-1 cursor-pointer accent-[var(--accent)]';

export const SCHED_SCRUBBER_HINT_CLASS = `whitespace-nowrap text-[11.5px] font-bold text-text-muted ${MONO}`;

/* ── CPU slot + ready queues ────────────────────────────────────────────── */

export const SCHED_DEMOTION_HINT_CLASS = 'text-[11.5px] font-semibold text-text-muted';

export const SCHED_QUEUES_LAYOUT_CLASS = [
  'grid grid-cols-[165px_minmax(0,1fr)] items-stretch gap-3',
  'max-[720px]:grid-cols-1',
].join(' ');

/** CPU box; a busy CPU tints its surface with the accent. */
export function schedCpuBoxClass(busy: boolean): string {
  const base = 'flex flex-col justify-between gap-2 rounded-[11px] border-[1.5px] px-3 py-2.5';
  return busy
    ? `${base} border-[color-mix(in_srgb,var(--accent)_55%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]`
    : `${base} border-border bg-surface-2`;
}

export const SCHED_CPU_HEAD_CLASS = 'flex items-center justify-between gap-1.5';

export const SCHED_CPU_LABEL_CLASS = 'inline-flex items-center gap-[5px] text-[11.5px] font-bold text-text-muted';

const QUEUE_TAG_BASE = [
  'rounded-[6px] border px-1.5 py-0.5',
  'text-[10.5px] font-bold',
  MONO,
].join(' ');

const QUEUE_TAG_NEUTRAL = `${QUEUE_TAG_BASE} border-border bg-surface text-text-muted`;

export const SCHED_CPU_QTAG_CLASS = QUEUE_TAG_NEUTRAL;

export const SCHED_QUEUE_POLICY_CLASS = QUEUE_TAG_NEUTRAL;

export const SCHED_QUEUE_ACTIVE_TAG_CLASS =
  `${QUEUE_TAG_BASE} border-[color-mix(in_srgb,var(--accent3)_45%,var(--border))] bg-surface text-accent-3`;

export const SCHED_CPU_EMPTY_CLASS = 'py-1.5 text-[12px] font-semibold text-text-muted';

export const SCHED_QUEUE_LANES_CLASS = 'flex min-w-0 flex-col gap-2';

/** Ready queue lane; the active lane borrows the accent border. */
export function schedQueueLaneClass(active: boolean): string {
  const base = 'flex flex-col gap-2 rounded-[11px] border px-3 py-2.5';
  return active
    ? `${base} border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] bg-surface-2`
    : `${base} border-border bg-surface-2`;
}

export const SCHED_QUEUE_LANE_HEAD_CLASS = 'flex items-center justify-between gap-2';

export const SCHED_QUEUE_LANE_LABEL_CLASS = 'text-[12px] font-bold text-foreground';

export const SCHED_QUEUE_LANE_TAGS_CLASS = 'inline-flex gap-1.5';

export const SCHED_QUEUE_CHIPS_CLASS = 'flex min-h-[30px] flex-wrap items-center gap-1.5';

export const SCHED_QUEUE_EMPTY_CLASS = 'text-[12px] italic text-text-muted';

export const SCHED_PID_DOT_CLASS = 'h-2 w-2 flex-none rounded-[50%] bg-[var(--proc-col)]';

export const SCHED_PID_SUB_CLASS = 'text-[10.5px] font-semibold text-text-muted';

export const SCHED_DEMOTE_CONNECTOR_CLASS = 'flex justify-center py-0.5 text-text-muted';

const PID_CHIP_BASE = [
  'inline-flex items-center gap-1.5 rounded-[8px] px-[9px] py-1 text-[12px] font-bold text-foreground',
  MONO,
].join(' ');

/** Ready-queue chip; `button` adds the hover/pressed affordance. */
export function schedPidChipClass(options: { procIndex: number; selected?: boolean; button?: boolean }): string {
  const color = schedProcColorClass(options.procIndex);
  if (!options.button) {
    return `${PID_CHIP_BASE} ${color} border border-[color-mix(in_srgb,var(--proc-col)_55%,var(--border))] bg-[color-mix(in_srgb,var(--proc-col)_14%,var(--surface))]`;
  }
  const classes = [
    PID_CHIP_BASE, color,
    'm-0 cursor-pointer appearance-none [font:inherit] [text-align:inherit]',
    '[transition:border-color_0.15s,background_0.15s,box-shadow_0.15s] motion-reduce:transition-none',
    'border border-[color-mix(in_srgb,var(--proc-col)_55%,var(--border))]',
    'bg-[color-mix(in_srgb,var(--proc-col)_14%,var(--surface))]',
    FOCUS_RING,
  ];
  if (options.selected) {
    classes.push('border-[var(--proc-col)]');
    classes.push('shadow-[0_0_0_2px_color-mix(in_srgb,var(--proc-col)_35%,transparent)]');
  } else {
    classes.push('hover:border-[var(--proc-col)]');
  }
  return classes.join(' ');
}

/* ── Trace + evaluation tables ──────────────────────────────────────────── */

export const SCHED_TABLE_SCROLL_CLASS = 'overflow-x-auto';

export const SCHED_TABLE_CLASS = 'w-full border-collapse text-[12.5px]';

export const SCHED_TH_CLASS =
  'whitespace-nowrap border-b border-border bg-surface-2 px-[9px] py-2 text-start text-[11.5px] font-bold text-text-muted';

export const SCHED_TD_CLASS = 'whitespace-nowrap border-b border-border px-[9px] py-2 text-start';

export const SCHED_NUM_CLASS = 'text-right [font-family:var(--font-mono)]';

export const SCHED_TFOOT_CELL_CLASS = 'border-b-0 bg-surface-2 font-extrabold';

export const SCHED_TFOOT_LABEL_CLASS = 'text-foreground';

export const SCHED_EMPHASIS_CLASS = 'font-extrabold text-accent-3';

/* A selected row wins over the running row, matching the later legacy rule. */
export function schedTraceRowClass(active: boolean, selected: boolean): string {
  if (selected) return 'bg-[color-mix(in_srgb,var(--accent3)_10%,var(--surface))]';
  if (active) return 'bg-[color-mix(in_srgb,var(--accent)_11%,var(--surface))]';
  return '';
}

export const SCHED_TABLE_PID_CLASS = `inline-flex items-center gap-1.5 font-extrabold ${MONO}`;

export const SCHED_TABLE_PID_BUTTON_CLASS = [
  'm-0 cursor-pointer appearance-none rounded-[6px] border-none bg-transparent px-1 py-0.5',
  'text-inherit [font:inherit] [text-align:inherit]',
  'hover:bg-[color-mix(in_srgb,var(--proc-col,var(--accent))_14%,transparent)]',
  'aria-pressed:bg-[color-mix(in_srgb,var(--proc-col,var(--accent))_20%,transparent)]',
].join(' ');

const STATE_PILL_BASE = 'inline-flex rounded-[999px] px-2 py-0.5 text-[11px] font-bold';

/** Process state badge in the trace table. */
export function schedStatePillClass(state: 'new' | 'ready' | 'running' | 'done'): string {
  if (state === 'ready') {
    return `${STATE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent4)_16%,var(--surface))] text-warning`;
  }
  if (state === 'running') {
    return `${STATE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))] text-warning`;
  }
  if (state === 'done') {
    return `${STATE_PILL_BASE} bg-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))] text-accent-3`;
  }
  return `${STATE_PILL_BASE} bg-surface-2 text-text-muted`;
}

/* ── Info panel ─────────────────────────────────────────────────────────── */

export const SCHED_INFO_TABS_CLASS =
  'mb-3 grid grid-cols-2 gap-1.5 rounded-[10px] border border-border bg-surface-2 p-1';

const INFO_TAB_BASE =
  'inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border-none text-[12.5px] font-bold';

/** Overview / compare tab. */
export function schedInfoTabClass(active: boolean): string {
  return active
    ? `${INFO_TAB_BASE} bg-surface text-foreground shadow-[0_1px_4px_rgba(0,0,0,0.08)]`
    : `${INFO_TAB_BASE} bg-transparent text-text-muted`;
}

export const SCHED_OVERVIEW_BODY_CLASS = 'flex flex-col gap-3';

export const SCHED_OVERVIEW_SUMMARY_CLASS = 'm-0 text-[13px] leading-[1.6] text-text-muted';

const OVERVIEW_H4_BASE = `mb-1.5 mt-0 text-[12.5px] leading-[normal] font-bold ${HEAD} text-foreground`;

export const SCHED_OVERVIEW_H4_CLASS = OVERVIEW_H4_BASE;

export const SCHED_FORMULA_LIST_CLASS = 'flex flex-col gap-[5px]';

export const SCHED_FORMULA_ITEM_CLASS = [
  'rounded-[8px] border border-border bg-surface-2 px-[9px] py-1.5',
  'text-[11.5px] text-foreground',
  MONO,
].join(' ');

export const SCHED_OVERVIEW_LIST_CLASS = [
  'm-0 flex flex-col gap-1 ps-[18px] text-[12.5px] leading-[1.5] text-text-muted',
].join(' ');

export const SCHED_PROCON_GRID_CLASS = 'grid grid-cols-2 gap-2.5 max-[720px]:grid-cols-1';

/* The shared complexity card is restyled from the wrapper so the same panel
 * keeps its default look on every other page. */
export const SCHED_COMPLEXITY_WRAP_CLASS = [
  '[&_[data-slot=card]]:m-0 [&_[data-slot=card]]:border [&_[data-slot=card]]:border-border',
  '[&_[data-slot=card]]:px-3 [&_[data-slot=card]]:py-4 [&_[data-slot=card]]:shadow-none',
  '[&_[data-slot=card]]:hover:border-[var(--panel-hover-border)]',
  '[&_[data-slot=card]]:hover:shadow-[var(--panel-hover-shadow)]',
  '[&_[data-slot=complexity-grid]]:grid [&_[data-slot=complexity-grid]]:grid-cols-[auto_1fr]',
  '[&_[data-slot=complexity-grid]]:gap-x-3.5 [&_[data-slot=complexity-grid]]:gap-y-1.5',
  '[&_[data-slot=complexity-grid]]:text-[12.5px]',
  '[&_[data-slot=complexity-label]]:font-semibold [&_[data-slot=complexity-label]]:text-text-muted',
  '[&_[data-slot=complexity-value]]:text-end [&_[data-slot=complexity-value]]:font-bold',
  '[&_[data-slot=complexity-value]]:text-accent-3',
  '[&_[data-slot=complexity-value]]:[font-family:var(--font-mono)]',
].join(' ');

export const SCHED_EVAL_PANEL_CLASS = 'flex flex-col gap-2.5';

export const SCHED_EVAL_TEXT_CLASS = 'm-0 text-[12px] leading-[1.5] text-text-muted';

export const SCHED_EVAL_ALGO_CELL_CLASS = 'flex flex-wrap items-center gap-[5px]';

export const SCHED_EVAL_ALGO_BTN_CLASS = [
  'cursor-pointer border-none bg-transparent p-0 text-[12.5px] font-bold text-accent',
  'underline underline-offset-2',
].join(' ');

const EVAL_TAG_BASE = 'rounded-[999px] px-1.5 py-px text-[10px] font-bold';

export const SCHED_EVAL_TAG_CURRENT_CLASS =
  `${EVAL_TAG_BASE} bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-accent`;

export const SCHED_EVAL_TAG_BEST_CLASS =
  `${EVAL_TAG_BASE} bg-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))] text-accent-3`;

/* ── Stage card, view switch and 3D scene ───────────────────────────────── */

export const SCHED_STAGE_CARD_CLASS = [
  'min-w-0 overflow-hidden rounded-[var(--radius)] border border-border bg-surface p-0',
  'shadow-[0_5px_18px_rgba(22,50,79,0.045)]',
].join(' ');

export const SCHED_STAGE_HEAD_CLASS =
  'mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3.5';

export const SCHED_STAGE_TOOLS_CLASS = 'flex flex-wrap items-center gap-2';

/** The 3D canvas fills its frame regardless of the renderer's inline size. */
export const SCHED_SCENE3D_CLASS = [
  'relative h-[clamp(340px,46vh,540px)] touch-none border-t border-border',
  'bg-[radial-gradient(circle_at_30%_20%,var(--surface2),var(--surface))]',
  '[&_canvas]:block [&_canvas]:!h-full [&_canvas]:!w-full [&_canvas]:[outline:none]',
  '[&[data-active=false]]:opacity-[0.85]',
].join(' ');

export const SCHED_SCENE3D_LOADING_CLASS = 'flex h-full flex-col gap-3 overflow-auto p-3';

export const SCHED_SCENE_LEGEND_CLASS = [
  'm-0 flex list-none flex-wrap gap-1.5 border-t border-border px-3.5 py-[9px]',
].join(' ');

/** Legend swatch button; the selected process keeps the accent ring. */
export function schedLegendItemClass(selected: boolean): string {
  const base = [
    'inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] border',
    'px-[9px] py-[3px] text-[12px] font-bold text-foreground',
    MONO, FOCUS_RING,
  ].join(' ');
  return selected
    ? `${base} border-accent bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))]`
    : `${base} border-border bg-surface`;
}

export const SCHED_SCENE_SWATCH_CLASS = 'h-2.5 w-2.5 flex-none rounded-[3px]';

export const SCHED_3D_NOTICE_CLASS = [
  'flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border px-3.5 py-2 text-[12px]',
  'bg-[color-mix(in_srgb,var(--accent4)_12%,var(--surface))]',
].join(' ');

export const SCHED_3D_NOTICE_TEXT_CLASS = 'flex-[1_1_220px]';

/* The 3D fallback panels keep the 2D card surfaces but sit inside a padded
 * column, so their own padding is tightened by the wrapper. */
export const SCHED_3D_DETAILS_CLASS = [
  'flex flex-col gap-3 border-t border-border bg-surface p-3',
  '[&>section]:px-3.5 [&>section]:py-3',
].join(' ');
