// Class strings for the segment-tree workbench. Every entry is a complete
// literal so the Tailwind scanner sees it; conditional states pick one string
// instead of stacking utilities that set the same property.
import type { SegmentRoles } from './engine/segmentTree';

const HEAD = '[font-family:var(--font-head)]';
const FOCUS = 'focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:[outline-offset:1px]';
const PANEL = 'rounded-md border border-border bg-surface [box-shadow:var(--shadow-sm)]';

/* ── Page shell ─────────────────────────────────────────────────────────── */

export const STX_PAGE_CLASS = [
  'mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-10 pt-5',
  'px-[clamp(12px,2.4vw,28px)] max-[640px]:px-2.5 max-[640px]:pb-8 max-[640px]:pt-3',
].join(' ');

export const STX_HEADER_CLASS = 'flex flex-wrap items-end justify-between gap-x-6 gap-y-3 max-[640px]:items-start';

export const STX_EYEBROW_CLASS = 'text-[11px] font-bold uppercase tracking-[0.14em] leading-[normal] text-text-muted';

export const STX_HEADING_TITLE_CLASS = [
  'mx-0 mt-[2px] mb-1 leading-[1.15] text-foreground',
  `text-[clamp(22px,2.6vw,30px)] ${HEAD}`,
].join(' ');

export const STX_HEADING_COPY_CLASS = 'm-0 max-w-[66ch] text-[14px] leading-[normal] text-text-muted max-[640px]:hidden';

/* ── Body grid ──────────────────────────────────────────────────────────── */

export const STX_BODY_CLASS = [
  'grid items-start gap-4',
  'grid-cols-[minmax(220px,250px)_minmax(0,1fr)_minmax(280px,330px)]',
  'max-[1100px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

export const STX_RAIL_ORDER_CLASS = 'order-1 max-[1100px]:order-2';
export const STX_MAIN_ORDER_CLASS = 'order-2 min-w-0 flex flex-col gap-4 max-[1100px]:order-1';
export const STX_CODE_ORDER_CLASS = 'order-3 flex min-w-0 flex-col';

/* ── Rail ───────────────────────────────────────────────────────────────── */

export const STX_RAIL_CLASS = [
  `flex flex-col gap-4 p-4 ${PANEL}`,
  'min-[1100px]:sticky min-[1100px]:top-[calc(var(--header-h)+12px)]',
].join(' ');

export const STX_FORM_CLASS = 'flex flex-col gap-2';
export const STX_FIELD_CLASS = 'flex flex-col gap-2';
export const STX_RAIL_LABEL_CLASS = 'text-[11px] font-bold uppercase tracking-[0.08em] leading-[normal] text-text-muted';
export const STX_SEGMENTED_CLASS = 'flex flex-wrap gap-1 rounded-sm border border-border bg-surface-2 p-1';

export function stxSegBtnClass(active: boolean): string {
  return [
    'inline-flex flex-auto cursor-pointer items-center justify-center gap-1.5 rounded-[7px]',
    '[border:none] px-2 py-[7px] text-[12.5px] font-semibold leading-[normal]',
    '[transition:background_var(--transition-speed),color_var(--transition-speed)]',
    FOCUS,
    active ? 'bg-accent text-accent-ink' : 'bg-transparent text-text-muted hover:text-foreground',
  ].join(' ');
}

export function stxInputClass(hasError: boolean): string {
  return [
    'w-full min-h-9 rounded-sm border px-[11px] py-[8px]',
    'bg-[var(--input-bg)] text-foreground [font:500_13.5px_var(--font-mono)] leading-[normal]',
    hasError ? 'border-[var(--destructive-text)]' : 'border-[var(--input-border)]',
    FOCUS,
  ].join(' ');
}

export const STX_HELP_CLASS = 'text-[11.5px] leading-[1.5] text-text-subtle';
export const STX_NOTICE_CLASS = 'text-[12px] font-semibold leading-[normal] text-destructive-text';
export const STX_FORM_ACTIONS_CLASS = 'mt-0.5 flex flex-wrap gap-1.5';

export function stxBtnClass({ primary = false, ghost = false }: { primary?: boolean; ghost?: boolean } = {}): string {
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
    'inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-sm border',
    'px-3 py-2 text-[12.5px] font-semibold leading-[normal]',
    '[transition:background_var(--transition-speed),border-color_var(--transition-speed)]',
    'disabled:cursor-not-allowed disabled:opacity-55',
    FOCUS,
    skin,
  ].join(' ');
}

export const STX_FACTS_CLASS = 'flex flex-col gap-1.5 rounded-sm border border-border bg-surface-2 px-3 py-2.5';
export const STX_FACTS_GRID_CLASS = 'grid grid-cols-2 gap-1.5 text-[11.5px] leading-[normal] text-text-muted';
export const STX_FACT_VALUE_CLASS = 'font-mono text-foreground';

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const STX_STAGE_CLASS = `flex min-w-0 flex-col gap-3 p-4 max-[640px]:p-3 ${PANEL}`;
export const STX_STAGE_HEADER_CLASS = 'flex flex-wrap items-center gap-x-[18px] gap-y-2';
export const STX_STAGE_TITLE_CLASS = `m-0 text-[16px] leading-[normal] text-foreground ${HEAD}`;
export const STX_STATS_CLASS = 'me-auto flex flex-wrap gap-x-3.5 gap-y-1 text-[12px] leading-[normal] text-text-muted';
export const STX_STATS_VALUE_CLASS = 'text-[14px] tabular-nums text-foreground';

export const STX_STAGE_BODY_CLASS = 'flex min-w-0 flex-col gap-3';

export const STX_VISUAL_COLUMN_CLASS = 'flex min-w-0 flex-col gap-3';

export const STX_CANVAS_CLASS = [
  'relative h-[clamp(360px,42vh,400px)] min-w-0 overflow-hidden rounded-sm border border-border',
  'max-[640px]:h-[300px]',
  '[background:radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--text-muted)_18%,transparent)_1px,transparent_0)_0_0/22px_22px,var(--surface2)]',
].join(' ');

export const STX_EMPTY_CLASS =
  'pointer-events-none absolute inset-0 m-0 grid place-items-center p-4 text-center text-[13px] leading-[normal] text-text-subtle';

export const STX_EXPLANATION_CLASS = [
  'flex min-w-0 flex-col gap-1.5 rounded-sm border border-border px-3 py-2.5',
  '[border-inline-start:3px_solid_var(--accent)]',
  'bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]',
].join(' ');

export const STX_EXPLANATION_MSG_CLASS = 'm-0 text-[13px] leading-[1.55] text-foreground';

export const STX_LEGEND_CLASS = 'flex flex-wrap items-center gap-x-3 gap-y-1.5';
export const STX_LEGEND_TITLE_CLASS = 'text-[10.5px] font-bold uppercase tracking-[0.08em] leading-[normal] text-text-muted';
export const STX_LEGEND_ITEM_CLASS = 'inline-flex items-center gap-1.5 text-[11px] leading-[normal] text-text-muted';

export const STX_SWATCH = {
  current: 'inline-block h-[10px] w-[16px] rounded-[3px] border-[2.5px] border-accent bg-[color-mix(in_srgb,var(--accent)_24%,var(--surface))]',
  path: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-[color-mix(in_srgb,var(--accent)_58%,var(--border))] bg-surface',
  visited: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-border bg-surface-2',
  skipped: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-dashed border-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] bg-surface opacity-60',
  covered: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-accent3 bg-[color-mix(in_srgb,var(--accent3)_26%,var(--surface))]',
  partial: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-[var(--chart-2)] bg-surface',
  changed: 'inline-block h-[10px] w-[16px] rounded-[3px] border-2 border-[color-mix(in_srgb,var(--accent)_52%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
  lazy: 'inline-flex h-[14px] items-center rounded-[4px] border border-accent2 bg-[color-mix(in_srgb,var(--accent2)_18%,var(--surface))] px-1 font-mono text-[8.5px] font-bold leading-[normal] text-accent2',
} as const;

/* ── Backing array ──────────────────────────────────────────────────────── */

export const STX_ARRAY_CARD_CLASS = 'flex min-w-0 flex-col gap-1.5 rounded-sm border border-border bg-surface-2 px-2.5 py-2';
export const STX_ARRAY_HEAD_CLASS = 'flex flex-wrap items-center justify-between gap-x-3 gap-y-1';
export const STX_ARRAY_TITLE_CLASS = 'm-0 text-[12px] font-bold leading-[normal] text-foreground';
export const STX_ARRAY_META_CLASS = 'font-mono text-[10.5px] leading-[normal] text-text-muted';
export const STX_ARRAY_SCROLL_CLASS = 'flex min-w-0 gap-1 overflow-x-auto pb-1 [scrollbar-width:thin]';

const CELL_BASE = [
  'flex min-h-[44px] min-w-[42px] flex-[1_0_auto] flex-col items-center justify-center gap-[1px]',
  'rounded-[7px] border px-1 py-1 text-center [font-family:var(--font-mono)] leading-[normal]',
  '[transition:background_var(--transition-speed),border-color_var(--transition-speed)]',
].join(' ');

export function stxCellClass(roles: SegmentRoles, id: number, tagged: boolean): string {
  let skin = 'border-border bg-surface';
  if (roles.skipped.includes(id)) {
    skin = 'border-dashed border-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] bg-surface opacity-55';
  } else if (roles.current === id) {
    skin = 'border-accent bg-[color-mix(in_srgb,var(--accent)_24%,var(--surface))]';
  } else if (roles.covered.includes(id)) {
    skin = 'border-accent3 bg-[color-mix(in_srgb,var(--accent3)_22%,var(--surface))]';
  } else if (roles.changed.includes(id)) {
    skin = 'border-[color-mix(in_srgb,var(--accent)_55%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]';
  } else if (roles.partial.includes(id)) {
    skin = 'border-[var(--chart-2)] bg-surface';
  } else if (roles.visited.includes(id) || roles.path.includes(id)) {
    skin = 'border-[color-mix(in_srgb,var(--accent)_50%,var(--border))] bg-surface';
  }
  const tagSkin = tagged ? ' [border-color:var(--accent2)]' : '';
  return `${CELL_BASE} ${skin}${tagSkin}`;
}

export const STX_CELL_INDEX_CLASS = 'text-[9px] leading-[normal] text-text-subtle';
export const STX_CELL_VALUE_CLASS = 'text-[11.5px] font-bold leading-[normal] text-foreground';
export const STX_CELL_TAG_CLASS = 'font-mono text-[8.5px] font-bold leading-[normal] text-accent2';
export const STX_CELL_PAD_CLASS = 'text-[8px] leading-[normal] text-text-subtle';

/* ── Lazy comparison ────────────────────────────────────────────────────── */

export const STX_COMPARE_CARD_CLASS = 'flex min-w-0 flex-col gap-2 rounded-sm border border-border bg-surface-2 px-3 py-2.5';
export const STX_COMPARE_TITLE_CLASS = `m-0 text-[13px] leading-[normal] text-foreground ${HEAD}`;
export const STX_COMPARE_NOTE_CLASS = 'm-0 text-[11.5px] leading-[1.45] text-text-muted';
export const STX_COMPARE_GRID_CLASS = 'grid min-w-0 grid-cols-2 gap-2.5 max-[480px]:gap-2';
export const STX_COMPARE_COL_CLASS = 'flex min-w-0 flex-col gap-1 rounded-sm border border-border bg-surface px-2 py-2';
export const STX_COMPARE_COL_ACTIVE_CLASS = 'flex min-w-0 flex-col gap-1 rounded-sm border border-accent bg-surface px-2 py-2';
export const STX_COMPARE_COL_TITLE_CLASS = 'm-0 text-[11.5px] font-bold leading-[normal] text-foreground';
export const STX_COMPARE_STAT_CLASS = 'flex flex-wrap gap-x-2 gap-y-0.5 text-[10.5px] leading-[normal] text-text-muted';
export const STX_COMPARE_STAT_VALUE_CLASS = 'font-mono font-bold text-foreground';
export const STX_COMPARE_SVG_CLASS = 'block h-auto w-full';

/* ── SVG scene ──────────────────────────────────────────────────────────── */

const SVG_TEXT_BASE = 'pointer-events-none [text-anchor:middle] [dominant-baseline:middle]';

export const STX_EDGE_BASE = 'stroke-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] stroke-2';
export const STX_EDGE_PATH = 'stroke-[color-mix(in_srgb,var(--accent)_70%,var(--text-muted))] stroke-[3]';

const NODE_RECT_BASE = [
  'stroke-2',
  '[filter:drop-shadow(0_3px_6px_color-mix(in_srgb,var(--text)_12%,transparent))]',
  '[transition:fill_var(--transition-speed),stroke_var(--transition-speed)]',
].join(' ');

export function stxNodeRectClass(roles: SegmentRoles, id: number, lazy: number, padding: boolean): string {
  let skin = 'fill-surface stroke-[color-mix(in_srgb,var(--accent)_48%,var(--border))]';
  if (padding) skin = 'fill-[color-mix(in_srgb,var(--surface2)_88%,var(--surface))] stroke-[color-mix(in_srgb,var(--text-muted)_45%,var(--border))]';
  if (roles.skipped.includes(id)) {
    return `${NODE_RECT_BASE} fill-surface stroke-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] [stroke-dasharray:5_4] opacity-55`;
  }
  if (roles.visited.includes(id) || roles.path.includes(id)) {
    skin = 'fill-surface stroke-[color-mix(in_srgb,var(--accent)_58%,var(--border))]';
  }
  if (roles.partial.includes(id)) skin = 'fill-surface stroke-[var(--chart-2)]';
  if (lazy !== 0) skin = 'fill-[color-mix(in_srgb,var(--accent2)_10%,var(--surface))] stroke-[var(--accent2)]';
  if (roles.changed.includes(id)) {
    skin = 'fill-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] stroke-[color-mix(in_srgb,var(--accent)_55%,var(--border))]';
  }
  if (roles.tagged === id) {
    skin = 'fill-[color-mix(in_srgb,var(--accent2)_22%,var(--surface))] stroke-[var(--accent2)]';
  }
  if (roles.pushed === id) {
    skin = 'fill-[color-mix(in_srgb,var(--accent2)_14%,var(--surface))] stroke-[var(--accent2)]';
  }
  if (roles.covered.includes(id)) {
    skin = 'fill-[color-mix(in_srgb,var(--accent3)_24%,var(--surface))] stroke-[var(--accent3)]';
  }
  if (roles.current === id) {
    skin = 'fill-[color-mix(in_srgb,var(--accent)_24%,var(--surface))] stroke-[var(--accent)]';
  }
  if (roles.target === id && roles.current === id) {
    skin = 'fill-[color-mix(in_srgb,var(--accent)_28%,var(--surface))] stroke-[var(--accent)] [stroke-width:3]';
  }
  return `${NODE_RECT_BASE} ${skin}`;
}

export const STX_NODE_RANGE_CLASS = `fill-[var(--text-muted)] [font:600_9px_var(--font-mono)] ${SVG_TEXT_BASE}`;
export const STX_NODE_VALUE_CLASS = `fill-[var(--text)] [font:700_13px_var(--font-mono)] ${SVG_TEXT_BASE}`;
export const STX_NODE_INDEX_CLASS =
  'fill-[var(--text-subtle)] [font:700_8px_var(--font-mono)] pointer-events-none [dominant-baseline:middle] [text-anchor:end]';
export const STX_NODE_TAG_CLASS = `fill-[var(--accent2)] [font:700_8.5px_var(--font-mono)] ${SVG_TEXT_BASE}`;
export const STX_NODE_PAD_CLASS = `fill-[var(--text-subtle)] [font:600_8px_var(--font-mono)] ${SVG_TEXT_BASE}`;

/* ── Mini compare scene ─────────────────────────────────────────────────── */

export function stxMiniNodeClass(visited: boolean, skipped: boolean, changed: boolean, lazy: boolean): string {
  if (skipped) return 'fill-surface stroke-[color-mix(in_srgb,var(--text-muted)_55%,transparent)] stroke-1 opacity-50';
  if (lazy) return 'fill-[color-mix(in_srgb,var(--accent2)_25%,var(--surface))] stroke-[var(--accent2)] stroke-[1.5]';
  if (changed) return 'fill-[color-mix(in_srgb,var(--accent)_30%,var(--surface))] stroke-[var(--accent)] stroke-[1.5]';
  if (visited) return 'fill-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] stroke-[color-mix(in_srgb,var(--accent)_60%,var(--border))] stroke-[1.5]';
  return 'fill-surface stroke-[color-mix(in_srgb,var(--accent)_40%,var(--border))] stroke-1';
}

export const STX_MINI_EDGE_CLASS =
  'stroke-[color-mix(in_srgb,var(--text-muted)_45%,transparent)] stroke-[1]';
