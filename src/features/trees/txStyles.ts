// Class strings for the tree workbench (replaces the `tx-*` CSS block).
// Everything here is a complete literal so the Tailwind scanner can see it:
// conditional states pick one string instead of stacking two utilities for the
// same property (custom colours are not merged by `cn`).

const HEAD = '[font-family:var(--font-head)]';
const FOCUS = 'focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:[outline-offset:1px]';
const PANEL = 'rounded-md border border-border bg-surface [box-shadow:var(--shadow-sm)]';

/* ── Page shell ─────────────────────────────────────────────────────────── */

export const TX_PAGE_CLASS = [
  'mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-10 pt-5',
  'px-[clamp(12px,2.4vw,28px)] max-[640px]:px-2.5 max-[640px]:pb-8 max-[640px]:pt-3',
].join(' ');

export const TX_HEADER_CLASS = [
  'flex flex-wrap items-end justify-between gap-x-6 gap-y-3.5 max-[640px]:items-start',
].join(' ');

export const TX_HEADING_CLASS = 'min-w-0';

export const TX_HEADING_TITLE_CLASS = [
  'mx-0 mt-[2px] mb-1 leading-[1.15] text-foreground',
  `text-[clamp(22px,2.6vw,30px)] ${HEAD}`,
].join(' ');

export const TX_HEADING_COPY_CLASS = 'm-0 max-w-[62ch] text-[14px] text-text-muted';

export const TX_EYEBROW_CLASS =
  'text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted';

export const TX_TYPE_TABS_CLASS = [
  'flex flex-wrap gap-1 rounded-[999px] border border-border bg-surface-2 p-1',
  'max-[640px]:w-full max-[640px]:rounded-sm',
].join(' ');

export function txTypeTabClass(active: boolean): string {
  return [
    'cursor-pointer rounded-[999px] [border:none] px-[13px] py-[7px]',
    'text-[13px] font-semibold',
    '[transition:background_var(--transition-speed),color_var(--transition-speed)]',
    FOCUS,
    active ? 'bg-accent text-accent-ink' : 'bg-transparent text-text-muted hover:text-foreground',
    'max-[640px]:flex-auto',
  ].join(' ');
}

/* ── Body grid ──────────────────────────────────────────────────────────── */

export function txBodyClass(hasCode: boolean): string {
  return [
    'grid [align-items:start] gap-4',
    hasCode
      ? 'grid-cols-[minmax(240px,300px)_minmax(0,1fr)_minmax(280px,380px)]'
      : 'grid-cols-[minmax(240px,300px)_minmax(0,1fr)]',
    'max-[1100px]:grid-cols-[minmax(0,1fr)]',
  ].join(' ');
}

export const TX_MAIN_CLASS = 'flex min-w-0 flex-col gap-4';

/* ── Rail ───────────────────────────────────────────────────────────────── */

export const TX_RAIL_CLASS = [
  `sticky top-[calc(var(--header-h)+12px)] flex flex-col gap-[18px] p-4 ${PANEL}`,
  'max-[1100px]:static max-[1100px]:max-h-none',
].join(' ');

export const TX_FORM_CLASS = 'flex flex-col gap-2';
export const TX_FIELD_CLASS = 'flex flex-col gap-2';
export const TX_RAIL_LABEL_CLASS =
  'text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted';

export const TX_SEGMENTED_CLASS =
  'flex flex-wrap gap-1 rounded-sm border border-border bg-surface-2 p-1';

export function txSegBtnClass(active: boolean): string {
  return [
    'inline-flex flex-auto cursor-pointer items-center justify-center gap-1.5 rounded-[7px]',
    '[border:none] px-2 py-[7px] text-[12.5px] font-semibold',
    '[transition:background_var(--transition-speed),color_var(--transition-speed)]',
    FOCUS,
    active ? 'bg-accent text-accent-ink' : 'bg-transparent text-text-muted hover:text-foreground',
  ].join(' ');
}

export function txInputClass(hasError: boolean): string {
  return [
    'w-full resize-y rounded-sm border px-[11px] py-[9px]',
    'bg-[var(--input-bg)] text-foreground [font:500_13.5px_var(--font-mono)]',
    hasError ? 'border-[var(--destructive-text)]' : 'border-[var(--input-border)]',
    FOCUS,
  ].join(' ');
}

export const TX_HELP_CLASS = 'text-[11.5px] leading-[1.5] text-text-subtle';
export const TX_NOTICE_CLASS = 'text-[12px] font-semibold text-destructive-text';
export const TX_FORM_ACTIONS_CLASS = 'mt-0.5 flex flex-wrap gap-1.5';

export function txBtnClass({ primary = false, ghost = false }: { primary?: boolean; ghost?: boolean } = {}): string {
  const skin = primary
    ? [
      '[border-color:var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]',
      'enabled:hover:[border-color:var(--accent-hover)] enabled:hover:bg-[var(--accent-hover)]',
    ].join(' ')
    : ghost
      ? 'border-border bg-transparent text-foreground enabled:hover:bg-[var(--button-secondary-hover)]'
      : [
        'border-border bg-[var(--button-secondary)] text-foreground',
        'enabled:hover:bg-[var(--button-secondary-hover)]',
      ].join(' ');
  return [
    'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border',
    'px-3 py-2 text-[12.5px] font-semibold',
    '[transition:background_var(--transition-speed),border-color_var(--transition-speed)]',
    'disabled:cursor-not-allowed disabled:opacity-55',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-55',
    'aria-disabled:hover:bg-[var(--button-secondary)]',
    FOCUS,
    skin,
  ].join(' ');
}

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const TX_STAGE_CLASS = [
  `flex min-w-0 flex-col gap-3 p-4 max-[640px]:p-3 ${PANEL}`,
].join(' ');

export const TX_STAGE_HEADER_CLASS = 'flex flex-wrap items-center gap-x-[18px] gap-y-2.5';

export const TX_STAGE_TITLE_CLASS = `m-0 text-[16px] text-foreground ${HEAD}`;

export const TX_STATS_CLASS =
  'me-auto flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12px] text-text-muted';

export const TX_STATS_VALUE_CLASS = 'text-[14px] tabular-nums text-foreground';

export const TX_CANVAS_CLASS = [
  'relative h-[clamp(340px,56vh,600px)] overflow-hidden rounded-sm border border-border',
  'max-[640px]:h-[420px]',
  '[background:radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--text-muted)_18%,transparent)_1px,transparent_0)_0_0/22px_22px,var(--surface2)]',
].join(' ');

export const TX_EMPTY_CLASS =
  'pointer-events-none absolute inset-0 m-0 grid place-items-center text-[13px] text-text-subtle';

export const TX_DEPTH_LEGEND_CLASS = 'flex flex-wrap items-center gap-2';
export const TX_DEPTH_SWATCHES_CLASS = 'inline-flex flex-wrap gap-1';
export const TX_DEPTH_SWATCH_CLASS =
  'h-[11px] w-[17px] rounded-[3px] border border-[color-mix(in_srgb,var(--text)_22%,transparent)]';

export const TX_STATUS_CLASS = [
  'flex flex-col gap-[3px] rounded-sm px-3 py-2',
  '[border-inline-start:3px_solid_var(--accent)]',
  'bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]',
].join(' ');

export const TX_STATUS_MSG_CLASS = 'm-0 text-[13px] leading-[1.5] text-foreground';

export const TX_TRAVERSAL_CLASS = 'flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]';

export const TX_CHIP_CLASS =
  'flex-[0_0_auto] rounded-[999px] border border-border bg-surface-2 px-[9px] py-[3px] text-[11.5px] font-semibold text-text-muted [font-family:var(--font-mono)]';

/* ── Code drawer ────────────────────────────────────────────────────────── */

export const TX_CODE_CLASS = [
  `sticky top-[calc(var(--header-h)+12px)] flex flex-col overflow-hidden ${PANEL}`,
  'max-h-[calc(100vh-var(--header-h)-128px)]',
  'max-[1100px]:static max-[1100px]:max-h-none',
].join(' ');

export const TX_CODE_HEADER_CLASS =
  'flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5';

export const TX_CODE_TITLE_CLASS = `me-auto m-0 inline-flex items-center gap-1.5 text-[14px] ${HEAD}`;

export const TX_CODE_BTN_CLASS = [
  'cursor-pointer rounded-[8px] border border-transparent bg-transparent px-2 py-[5px]',
  'text-[12px] font-semibold text-text-muted',
  'aria-pressed:[border-color:var(--accent)]',
  'aria-pressed:bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
  'aria-pressed:text-foreground',
  FOCUS,
].join(' ');

export const TX_CODE_CLOSE_CLASS = 'inline-flex';

export const TX_CODE_GROUP_CLASS =
  'flex gap-0.5 rounded-[8px] border border-border p-0.5';

export const TX_CODE_TOOLBAR_CLASS =
  'flex flex-wrap items-center gap-2 border-b border-border px-3 py-2';

export const TX_CODE_HELPER_CLASS =
  'inline-flex items-center gap-1.5 text-[11px] text-text-muted';

export const TX_CODE_SELECT_CLASS = [
  'rounded-[7px] border border-[var(--input-border)] bg-[var(--input-bg)] px-1.5 py-1',
  'text-[12px] text-foreground',
].join(' ');

export const TX_CODE_COPY_CLASS = 'ms-auto inline-flex items-center gap-[5px]';

export const TX_CODE_LINES_CLASS = [
  'm-0 max-[1100px]:max-h-[46vh] flex-1 list-none overflow-auto px-0 py-2',
  '[font:500_12px/1.7_var(--font-mono)]',
].join(' ');

export function txCodeLineClass(active: boolean): string {
  const base = active
    ? 'text-foreground [border-inline-start:3px_solid_var(--accent)] ps-[9px] pe-3'
    : 'text-text-muted px-3';
  const tint = active
    ? ' bg-[color-mix(in_srgb,var(--accent)_15%,transparent)]'
    : '';
  return `flex gap-2.5 whitespace-pre${tint} ${base}`;
}

/* ── SVG scenes ─────────────────────────────────────────────────────────── */

const NODE_TEXT = [
  'fill-[var(--text)] pointer-events-none',
  '[font:700_13px_var(--font-mono)] [text-anchor:middle] [dominant-baseline:middle]',
].join(' ');

export const TX_NODE_TEXT_CLASS = NODE_TEXT;

export const TX_BADGE_CLASS =
  `fill-[var(--text-muted)] [font:700_9px_var(--font-mono)] [text-anchor:middle]`;

const EDGE_BASE = [
  'stroke-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] stroke-2',
].join(' ');

export function txEdgeClass({ isPath = false, isActive = false }: { isPath?: boolean; isActive?: boolean } = {}): string {
  if (isActive) return 'stroke-[var(--accent)] stroke-[3.5]';
  if (isPath) return 'stroke-[color-mix(in_srgb,var(--accent)_70%,var(--text-muted))] stroke-[3]';
  return EDGE_BASE;
}

const CIRCLE_SKIN = [
  'fill-surface stroke-[color-mix(in_srgb,var(--accent)_52%,var(--border))] stroke-2',
  '[filter:drop-shadow(0_3px_6px_color-mix(in_srgb,var(--text)_12%,transparent))]',
  '[transition:fill_var(--transition-speed),stroke_var(--transition-speed)]',
].join(' ');

interface BinaryNodeVisualOptions {
  flags?: string[];
  red?: boolean;
}

/** Same cascade as the old `.tx-node.* circle` rules, resolved in JS. */
function binaryNodeVisual({ flags = [], red = false }: BinaryNodeVisualOptions = {}) {
  const has = (name: string) => flags.includes(name);
  let fill = 'fill-surface';
  let stroke = 'stroke-[color-mix(in_srgb,var(--accent)_52%,var(--border))]';
  let width = 'stroke-2';
  if (has('is-path')) {
    stroke = 'stroke-[color-mix(in_srgb,var(--accent)_58%,var(--border))]';
    width = 'stroke-[2.5]';
  }
  if (has('is-changed')) fill = 'fill-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]';
  if (has('is-depth')) {
    fill = 'fill-[color-mix(in_srgb,var(--depth-color,var(--chart-1))_26%,var(--surface))]';
  }
  if (has('is-current')) {
    fill = 'fill-[color-mix(in_srgb,var(--accent)_24%,var(--surface))]';
    stroke = 'stroke-[var(--accent)]';
    width = 'stroke-[3]';
  }
  if (has('is-target')) stroke = 'stroke-[var(--chart-2)]';
  if (has('is-found')) {
    fill = 'fill-[color-mix(in_srgb,var(--accent3)_26%,var(--surface))]';
    stroke = 'stroke-[var(--accent3)]';
    width = 'stroke-[3]';
  }
  if (has('is-error')) {
    fill = 'fill-[color-mix(in_srgb,var(--destructive-text)_18%,var(--surface))]';
    stroke = 'stroke-[var(--destructive-text)]';
  }
  if (red) stroke = 'stroke-[var(--accent2)]';
  return { fill, stroke, width };
}

export function txBinaryCircleClass(options: BinaryNodeVisualOptions = {}): string {
  const { fill, stroke, width } = binaryNodeVisual(options);
  return `${CIRCLE_SKIN} ${fill} ${stroke} ${width}`;
}

/** Trie nodes reuse the binary skin with their own two overrides. */
export function txTrieCircleClass({
  isPath = false,
  isTerminal = false,
  isCurrent = false,
}: { isPath?: boolean; isTerminal?: boolean; isCurrent?: boolean } = {}): string {
  const flags: string[] = [];
  if (isPath) flags.push('is-path');
  if (isCurrent) flags.push('is-current');
  const visual = binaryNodeVisual({ flags });
  if (isTerminal) visual.stroke = 'stroke-[var(--accent3)]';
  // declared after every binary rule, so the path fill wins over is-current
  if (isPath) visual.fill = 'fill-[color-mix(in_srgb,var(--accent)_12%,var(--surface))]';
  return `${CIRCLE_SKIN} ${visual.fill} ${visual.stroke} ${visual.width}`;
}

const INTERVAL_SKIN = [
  'fill-surface stroke-[color-mix(in_srgb,var(--accent)_48%,var(--border))] stroke-2',
  '[filter:drop-shadow(0_3px_6px_color-mix(in_srgb,var(--text)_12%,transparent))]',
  '[transition:fill_var(--transition-speed),stroke_var(--transition-speed)]',
].join(' ');

export function txIntervalRectClass({ flags = [], red = false }: BinaryNodeVisualOptions = {}): string {
  const has = (name: string) => flags.includes(name);
  let fill = 'fill-surface';
  let stroke = 'stroke-[color-mix(in_srgb,var(--accent)_48%,var(--border))]';
  let width = 'stroke-2';
  if (has('is-path')) stroke = 'stroke-[color-mix(in_srgb,var(--accent)_70%,var(--border))]';
  if (has('is-target')) stroke = 'stroke-[var(--chart-2)]';
  if (has('is-changed')) fill = 'fill-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]';
  if (has('is-current')) {
    fill = 'fill-[color-mix(in_srgb,var(--accent)_24%,var(--surface))]';
    stroke = 'stroke-[var(--accent)]';
    width = 'stroke-[3]';
  }
  if (has('is-matched')) {
    fill = 'fill-[color-mix(in_srgb,var(--accent3)_26%,var(--surface))]';
    stroke = 'stroke-[var(--accent3)]';
    width = 'stroke-[3]';
  }
  if (red) stroke = 'stroke-[var(--accent2)]';
  return `${INTERVAL_SKIN} ${fill} ${stroke} ${width}`;
}

export const TX_INTERVAL_TEXT_BASE =
  'pointer-events-none [text-anchor:middle] [dominant-baseline:middle]';

export const TX_INTERVAL_RANGE_CLASS =
  `fill-[var(--text)] [font:700_12px_var(--font-mono)] ${TX_INTERVAL_TEXT_BASE}`;

export const TX_INTERVAL_MAX_CLASS =
  `fill-[var(--text-muted)] [font:600_10px_var(--font-mono)] ${TX_INTERVAL_TEXT_BASE}`;

export const TX_INTERVAL_HEIGHT_CLASS =
  `fill-[var(--text-subtle)] [font:700_8px_var(--font-mono)] pointer-events-none [dominant-baseline:middle] [text-anchor:end]`;

export const TX_BNODE_RECT_BASE = [
  'fill-surface stroke-[color-mix(in_srgb,var(--accent)_48%,var(--border))] stroke-2',
  '[transition:fill_var(--transition-speed),stroke_var(--transition-speed)]',
].join(' ');

export function txBNodeRectClass(isCurrent: boolean): string {
  return isCurrent
    ? 'fill-[color-mix(in_srgb,var(--accent)_16%,var(--surface))] stroke-[var(--accent)] stroke-[3]'
    : TX_BNODE_RECT_BASE;
}

export function txBKeyClass(active: boolean): string {
  const fill = active ? 'fill-[var(--accent)]' : 'fill-[var(--text)]';
  return [
    fill,
    '[font:700_13px_var(--font-mono)] [text-anchor:middle] [dominant-baseline:middle]',
  ].join(' ');
}

export const TX_BKEY_DIVIDER_CLASS =
  'stroke-[color-mix(in_srgb,var(--border)_80%,var(--text-muted))] stroke-1';

export const TX_TERMINAL_CIRCLE_CLASS = 'fill-[var(--accent3)] stroke-surface stroke-[1.5]';

export const TX_TERMINAL_TEXT_CLASS =
  'fill-surface [font:800_9px_var(--font-body)] [text-anchor:middle] [dominant-baseline:middle]';
