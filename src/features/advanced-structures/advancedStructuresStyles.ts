// Class strings for the advanced-structures suite (range tree, kd tree,
// disjoint sets, bloom filter). Utilities only: semantic tokens and arbitrary
// values that name an exact custom property.

const MONO = '[font-family:var(--font-mono)]';

const PAGE_BASE = [
  'grid h-full w-full min-h-0 overflow-hidden',
  'bg-[var(--bg)] text-foreground',
  '[font-family:var(--font-body)]',
].join(' ');

const PAGE_STACKED = [
  'max-[900px]:grid-cols-1 max-[900px]:h-auto max-[900px]:min-h-full',
  'max-[900px]:overflow-x-hidden max-[900px]:overflow-y-auto',
].join(' ');

export const PAGE_CLASS = [
  PAGE_BASE,
  'grid-cols-[300px_minmax(200px,1fr)_8px_minmax(280px,min(720px,var(--adv-code-width,360px),calc(100%_-_508px)))]',
  'max-[900px]:grid-rows-[auto_minmax(460px,1fr)_auto]',
  PAGE_STACKED,
].join(' ');

export const PAGE_CLOSED_CLASS = [
  PAGE_BASE,
  'grid-cols-[300px_minmax(0,1fr)]',
  'max-[900px]:grid-rows-[auto_minmax(460px,1fr)]',
  PAGE_STACKED,
].join(' ');

export const LOADING_CLASS = [
  'grid h-full w-full min-h-[360px] place-items-center',
  'bg-[var(--bg)] text-muted-foreground',
].join(' ');

export const RESIZE_HANDLE_CLASS = [
  'grid min-w-0 cursor-col-resize place-items-center touch-none outline-none',
  'before:h-10 before:w-[2px] before:rounded-[2px] before:bg-[var(--border)] before:content-[""]',
  'hover:before:bg-[var(--accent)] focus-visible:before:bg-[var(--accent)]',
  'focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:-outline-offset-2',
  'focus-visible:outline-[var(--accent)] max-[900px]:hidden',
].join(' ');

/* ── Left rail ────────────────────────────────────────────────────────────── */

export const PANEL_CLASS = [
  'flex w-[300px] min-w-0 flex-col gap-3 overflow-x-hidden overflow-y-auto',
  'border-e border-border bg-surface p-4',
  'max-[900px]:w-full max-[900px]:max-h-[48vh] max-[900px]:border-e-0',
  'max-[900px]:border-b max-[900px]:border-border max-[480px]:p-3',
].join(' ');

export const HEADING_CLASS = 'flex flex-col gap-[5px]';

export const HEADING_TITLE_CLASS = [
  'm-0 text-xl font-extrabold leading-[1.2] tracking-[-0.02em] text-foreground',
  '[font-family:var(--font-head)]',
].join(' ');

export const HEADING_COPY_CLASS = 'm-0 text-[12.5px] leading-[1.5] text-muted-foreground';

export const SECTION_CLASS = [
  'flex flex-col gap-[7px] border-t pt-2.5',
  '[border-top-color:color-mix(in_srgb,var(--border)_75%,transparent)]',
].join(' ');

export const LABEL_CLASS = 'text-[12.5px] font-semibold leading-[1.3] text-foreground';

export const INPUT_ROW_CLASS = 'flex min-w-0 gap-1.5';

const INPUT_BASE = [
  'min-h-9 min-w-0 flex-1 rounded-[8px] border bg-surface-2 px-2.5 py-1.5',
  'dark:border-input dark:bg-input-background',
  'text-[13px] text-foreground',
  MONO,
  'placeholder:text-muted-foreground placeholder:opacity-85',
  'focus-visible:outline-2 focus-visible:outline-offset-1',
  'focus-visible:outline-[color-mix(in_srgb,var(--accent)_28%,transparent)]',
  'focus-visible:border-[var(--accent)]',
].join(' ');

export const INPUT_CLASS = `${INPUT_BASE} border-border`;
export const INPUT_ERROR_CLASS = `${INPUT_BASE} border-[var(--accent2)]`;
export const INPUT_COUNT_CLASS = `${INPUT_CLASS} max-w-[76px] flex-none`;

export const HELP_CLASS = 'text-[11.5px] leading-[1.4] text-muted-foreground';
export const ERROR_CLASS = 'text-[11.5px] font-semibold leading-[1.4] text-[var(--accent2)]';

export const PRESETS_CLASS = 'flex flex-wrap gap-[5px]';

export const CHIP_CLASS = [
  'inline-flex min-h-7 cursor-pointer items-center rounded-[7px] border border-border',
  'bg-surface-2 px-[9px] py-[3px] text-[12px] text-muted-foreground',
  'transition-[border-color,background,color] duration-150',
  'hover:border-[var(--accent)] hover:text-foreground',
  'is-active:border-[var(--accent)] is-active:bg-[var(--accent)] is-active:font-bold',
  'is-active:text-accent-ink',
  MONO,
].join(' ');

const BTN_BASE = [
  'inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px]',
  'border px-3 py-1.5 font-semibold whitespace-nowrap',
  'transition-[border-color,background,color] duration-150',
  'hover:border-[var(--accent)]',
  'hover:bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface2))]',
  'disabled:cursor-not-allowed disabled:opacity-45',
].join(' ');

const BTN_TONE = 'border-border bg-surface-2 text-foreground';

export const BTN_CLASS = `${BTN_BASE} ${BTN_TONE} text-[12.5px]`;

export const BTN_PRIMARY_CLASS = [
  BTN_BASE,
  'border-[var(--accent)] bg-[var(--accent)] text-surface dark:text-[var(--bg)]',
  'text-[12.5px]',
  'hover:border-[var(--accent)]',
  'hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export const BTN_WIDE_CLASS = `${BTN_BASE} ${BTN_TONE} w-full text-[12px]`;

export const CODE_TOGGLE_CLASS = `${BTN_BASE} ${BTN_TONE} w-auto shrink-0 text-[12px]`;

const BADGE_BASE = [
  'inline-flex items-center gap-1.5 rounded-[7px] border px-[9px] py-[5px]',
  'text-[12px] font-semibold',
  MONO,
].join(' ');

export const BADGE_FOUND_CLASS = [
  BADGE_BASE,
  'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_12%,var(--surface))]',
  'text-[var(--accent3)]',
].join(' ');

export const BADGE_MISS_CLASS = [
  BADGE_BASE,
  'border-[var(--accent2)] bg-[color-mix(in_srgb,var(--accent2)_10%,var(--surface))]',
  'text-[var(--accent2)]',
].join(' ');

export const NARRATION_CLASS = [
  'flex flex-col gap-1 rounded-[10px] border border-border bg-surface-2 px-[11px] py-2.5',
  '[&>p]:m-0 [&>p]:text-[12.5px] [&>p]:leading-[1.5] [&>p]:text-foreground',
  '[&>p]:[overflow-wrap:anywhere]',
].join(' ');

export const COMPLEXITY_CLASS = [
  'rounded-[8px] border border-border bg-surface-2 px-2.5 py-2',
  'text-[11px] leading-[1.45] text-muted-foreground',
  MONO,
].join(' ');

/* ── Stage ────────────────────────────────────────────────────────────────── */

export const STAGE_CLASS = [
  'flex min-h-0 min-w-0 flex-col gap-2.5 overflow-hidden px-3.5 py-3',
  'bg-[var(--bg)]',
  'max-[900px]:min-h-[460px] max-[900px]:overflow-visible max-[480px]:p-2.5',
].join(' ');

export const RIBBON_CLASS = [
  'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[12px]',
  'border border-border bg-surface px-3 py-2',
  'max-[480px]:px-2.5 max-[480px]:py-2',
].join(' ');

export const TELEMETRY_CLASS = [
  'flex flex-wrap items-center gap-x-3.5 gap-y-2.5 text-[12px] text-muted-foreground',
].join(' ');

export const STAT_CLASS = [
  'inline-flex items-baseline gap-[5px]',
  '[&>strong]:text-[13px] [&>strong]:font-bold [&>strong]:text-foreground',
  '[&>strong]:[font-family:var(--font-mono)]',
].join(' ');

export const STAT_HIGHLIGHT_CLASS = [
  'inline-flex items-baseline gap-[5px]',
  '[&>strong]:text-[13px] [&>strong]:font-bold [&>strong]:text-[var(--accent3)]',
  '[&>strong]:[font-family:var(--font-mono)]',
].join(' ');

export const SWITCHER_GROUP_CLASS = 'flex flex-wrap items-center gap-x-2.5 gap-y-1.5';
export const SWITCHER_CLASS = 'inline-flex flex-wrap gap-1';

const SWITCH_LINK_BASE = [
  'inline-flex min-h-7 items-center rounded-[7px] border px-[9px] py-[3px]',
  'text-[12px] font-semibold no-underline',
  'transition-[border-color,color,background] duration-150',
].join(' ');

export const SWITCH_LINK_CLASS = [
  SWITCH_LINK_BASE,
  'border-border bg-surface-2 text-muted-foreground',
  'hover:border-[var(--accent)] hover:text-foreground',
].join(' ');

export const SWITCH_LINK_CURRENT_CLASS = [
  SWITCH_LINK_BASE,
  'border-[var(--accent)] bg-[var(--accent)] text-accent-ink',
  'hover:border-[var(--accent)]',
  'hover:text-accent-ink',
].join(' ');

export const VIEWPORT_SHELL_CLASS = [
  'flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-hidden',
  'max-[900px]:min-h-[340px]',
].join(' ');

export const SCENE_FRAME_CLASS = [
  'min-h-[220px] flex-1 overflow-hidden rounded-[12px] border border-border bg-surface',
].join(' ');

export const SCENE_SVG_CLASS = 'h-full w-full [direction:ltr]';

export const STRIP_CLASS = [
  'flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-[10px] border border-border',
  'bg-surface px-2.5 py-1.5 text-[11.5px] text-muted-foreground',
].join(' ');

export const STRIP_LABEL_CLASS = 'font-semibold text-foreground';

export const CHIP_SM_CLASS = [
  'inline-flex items-center rounded-[5px] border border-border bg-surface-2 px-1.5 py-px',
  'text-[11px] text-muted-foreground',
  MONO,
].join(' ');

export const CHIP_SM_ACTIVE_CLASS = [
  'inline-flex items-center rounded-[5px] border px-1.5 py-px',
  'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]',
  'text-[11px] font-bold text-[var(--accent)]',
  MONO,
].join(' ');

export const CHIP_SM_MATCH_CLASS = [
  'inline-flex items-center rounded-[5px] border px-1.5 py-px',
  'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))]',
  'text-[11px] font-bold text-[var(--accent3)]',
  MONO,
].join(' ');

export const LEGEND_CLASS = [
  'flex flex-wrap items-center gap-x-[14px] gap-y-2 px-0.5 pt-1',
  'text-[11.5px] text-muted-foreground',
].join(' ');

export const LEGEND_ITEM_CLASS = 'inline-flex items-center gap-1.5';

const DOT_CLASS = 'inline-block size-[9px] rounded-[50%]';

export const DOT_TONES = {
  active: `${DOT_CLASS} bg-[var(--accent)]`,
  created: `${DOT_CLASS} bg-[var(--accent4)]`,
  match: `${DOT_CLASS} bg-[var(--accent3)]`,
  visited: `${DOT_CLASS} bg-[var(--accent2)]`,
};

/* ── SVG paint strings (geometry stays LTR) ───────────────────────────────── */

export const SVG_TEXT_CLASS = [
  'fill-[var(--text)] text-[11px] font-bold',
  '[font-family:var(--font-mono)] [text-anchor:middle] [dominant-baseline:central]',
  'select-none',
].join(' ');

export const SVG_SMALL_CLASS = [
  'fill-[var(--text-muted)] text-[10px]',
  '[font-family:var(--font-mono)] [text-anchor:middle] [dominant-baseline:central]',
  'select-none',
].join(' ');

export const BOX_STATES: Record<string, string> = {
  idle: 'fill-[var(--surface2)] stroke-[color-mix(in_srgb,var(--text-muted)_55%,var(--border))] [stroke-width:1.5px]',
  active: 'fill-[color-mix(in_srgb,var(--accent)_16%,var(--surface))] stroke-[var(--accent)] [stroke-width:2.2px]',
  created: 'fill-[color-mix(in_srgb,var(--accent4)_18%,var(--surface))] stroke-[var(--accent4)] [stroke-width:2.2px]',
  visited: 'fill-[var(--surface2)] stroke-[var(--accent2)] [stroke-width:1.8px]',
  canonical: 'fill-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))] stroke-[var(--accent3)] [stroke-width:2.2px]',
  match: 'fill-[color-mix(in_srgb,var(--accent3)_22%,var(--surface))] stroke-[var(--accent3)] [stroke-width:2.4px]',
  ghost: 'fill-[var(--surface)] stroke-[var(--border)] [stroke-width:1px] opacity-30',
};

export const EDGE_STATES: Record<string, string> = {
  idle: 'stroke-[color-mix(in_srgb,var(--text-muted)_45%,var(--border))] [stroke-width:1.6px] [fill:none]',
  active: 'stroke-[var(--accent)] [stroke-width:2.4px] [fill:none]',
  visited: 'stroke-[var(--accent2)] [stroke-width:2px] [fill:none]',
  canonical: 'stroke-[var(--accent3)] [stroke-width:2.4px] [fill:none]',
};

export const REGION_ACTIVE_CLASS = 'fill-[color-mix(in_srgb,var(--accent)_10%,transparent)] stroke-[var(--accent)] [stroke-width:1.5px]';
export const REGION_VISITED_CLASS = 'fill-[color-mix(in_srgb,var(--accent2)_8%,transparent)] stroke-transparent';
export const REGION_IDLE_CLASS = 'fill-transparent stroke-transparent';

export const RECT_QUERY_CLASS = 'fill-[color-mix(in_srgb,var(--accent2)_8%,transparent)] stroke-[var(--accent2)] [stroke-width:1.8px] [stroke-dasharray:5_3]';

export const SPLIT_IDLE_CLASS = 'stroke-[color-mix(in_srgb,var(--text-muted)_40%,var(--border))] [stroke-width:1.2px]';
export const SPLIT_ACTIVE_CLASS = 'stroke-[var(--accent)] [stroke-width:2.4px]';

export const POINT_STATES: Record<string, string> = {
  idle: 'fill-[var(--surface2)] stroke-[var(--text-muted)] [stroke-width:1.5px]',
  active: 'fill-[color-mix(in_srgb,var(--accent)_25%,var(--surface))] stroke-[var(--accent)] [stroke-width:2.2px]',
  reported: 'fill-[var(--accent3)] stroke-[var(--accent3)] [stroke-width:2px]',
  rejected: 'fill-[var(--surface)] stroke-[var(--text-muted)] [stroke-width:1.2px] opacity-50',
  visited: 'fill-[var(--surface2)] stroke-[var(--accent2)] [stroke-width:1.8px]',
};

/* ── Disjoint sets + bloom filter tables ──────────────────────────────────── */

export const CELL_ROW_CLASS = 'flex flex-wrap items-center gap-1.5';

export const CELL_CLASS = [
  'flex min-w-[44px] flex-col items-center gap-0.5 rounded-[8px] border border-border',
  'bg-surface-2 px-2 py-1.5 text-[12px]',
  MONO,
].join(' ');

export const CELL_ACTIVE_CLASS = [
  'flex min-w-[44px] flex-col items-center gap-0.5 rounded-[8px] border px-2 py-1.5',
  'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-[12px] font-bold',
  MONO,
].join(' ');

export const CELL_PATH_CLASS = [
  'flex min-w-[44px] flex-col items-center gap-0.5 rounded-[8px] border px-2 py-1.5',
  'border-[var(--accent4)] bg-[color-mix(in_srgb,var(--accent4)_14%,var(--surface))] text-[12px] font-bold',
  MONO,
].join(' ');

export const CELL_ROOT_CLASS = [
  'flex min-w-[44px] flex-col items-center gap-0.5 rounded-[8px] border px-2 py-1.5',
  'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_12%,var(--surface))] text-[12px] font-bold',
  MONO,
].join(' ');

export const BIT_CLASS = [
  'grid min-h-[42px] w-[42px] place-items-center rounded-[8px] border border-border',
  'bg-surface-2 text-[14px] font-bold text-muted-foreground',
  MONO,
].join(' ');

export const BIT_ON_CLASS = [
  'grid min-h-[42px] w-[42px] place-items-center rounded-[8px] border px-[0] py-[0]',
  'border-[var(--accent4)] bg-[color-mix(in_srgb,var(--accent4)_18%,var(--surface))]',
  'text-[14px] font-bold text-[var(--accent4)]',
  MONO,
].join(' ');

export const BIT_ACTIVE_CLASS = [
  'grid min-h-[42px] w-[42px] place-items-center rounded-[8px] border px-[0] py-[0]',
  'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_22%,var(--surface))]',
  'text-[14px] font-bold text-[var(--accent)]',
  MONO,
].join(' ');

export const BIT_MATCH_CLASS = [
  'grid min-h-[42px] w-[42px] place-items-center rounded-[8px] border px-[0] py-[0]',
  'border-[var(--accent3)] bg-[color-mix(in_srgb,var(--accent3)_24%,var(--surface))]',
  'text-[14px] font-bold text-[var(--accent3)]',
  MONO,
].join(' ');

export const GRID_WRAP_CLASS = [
  'flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-auto rounded-[12px]',
  'border border-border bg-surface p-3',
].join(' ');
