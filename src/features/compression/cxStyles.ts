// Class strings for the compression visualizer (replaces the `cx-*` CSS block).
// Everything here is a complete literal so the Tailwind scanner can see it:
// conditional states pick one string instead of stacking two utilities for the
// same property (custom colours are not merged by `cn`).

const MONO = '[font-family:var(--font-mono)]';
const HEAD = '[font-family:var(--font-head)]';
const FOCUS = 'focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:[outline-offset:2px]';

/* ── Page shell ─────────────────────────────────────────────────────────── */

export const CX_PAGE_CLASS = [
  'mx-auto w-[min(100%,1480px)] min-h-full p-[clamp(20px,3vw,40px)]',
  'max-[640px]:px-4 max-[640px]:pb-[22px]',
  'animate-in flex flex-col gap-4 pt-2.5',
  'max-[640px]:pt-0',
].join(' ');

export const CX_HERO_CLASS = [
  'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-lg border border-border',
  'bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_8%,var(--surface)),var(--surface))] px-5 py-[18px]',
  'max-[920px]:grid-cols-[auto_minmax(0,1fr)] max-[640px]:p-3.5',
].join(' ');

export const CX_HERO_ICON_CLASS = [
  'grid h-12 w-12 place-items-center rounded-[15px]',
  'border border-[color-mix(in_srgb,var(--accent)_40%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]',
  'text-[color-mix(in_srgb,var(--accent)_82%,var(--text))]',
].join(' ');

export const CX_HERO_COPY_CLASS = 'min-w-0';

export const CX_HERO_TITLE_CLASS = [
  'mx-0 mt-0.5 mb-0 leading-[1.2] tracking-[-0.02em] text-foreground',
  'font-extrabold [font-size:clamp(20px,2.4vw,27px)]',
  HEAD,
].join(' ');

export const CX_HERO_DESC_CLASS =
  'mx-0 mt-1.5 mb-0 max-w-[76ch] text-[12.5px] leading-[1.6] text-text-muted';

export const CX_EYEBROW_CLASS =
  'text-[9px] leading-[normal] font-[750] uppercase tracking-[0.16em] text-text-subtle ' + MONO;

export const CX_PART_TABS_CLASS = 'flex-none max-[920px]:col-span-full';

export const CX_TABS_CLASS = 'min-w-0';

/* Radix writes `data-variant="line"` on the list; its base trigger rules make
 * line tabs transparent, so the surface fill has to be repeated per list. */
export const CX_TABS_LIST_CLASS = [
  'w-full flex-wrap gap-1 bg-transparent p-0',
  'group-data-horizontal/tabs:h-auto',
].join(' ');

export const CX_TAB_CLASS = [
  'relative flex-initial h-auto items-center justify-center gap-1.5 rounded-sm border whitespace-nowrap',
/* `text-[12px]` merges away the trigger's `text-sm`, so the 12px line box has
 * to be spelled out: the legacy trigger measured 17.1429px (12 × 1.4286). */
  'px-2.5 py-1.5 text-[12px] leading-[17.1429px] font-[650]',
  'border-border bg-secondary text-text-muted group-data-[variant=line]/tabs-list:bg-secondary',
  'hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] hover:text-foreground',
  'aria-selected:border-accent aria-selected:bg-accent aria-selected:text-accent-ink',
  'aria-selected:hover:border-accent aria-selected:hover:text-accent-ink',
  'aria-selected:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'aria-selected:after:opacity-0',
].join(' ');

export const CX_GRID_CLASS = [
  'grid grid-cols-[minmax(240px,284px)_minmax(0,1fr)_minmax(264px,330px)] [align-items:start] gap-4',
  'max-[1180px]:grid-cols-[minmax(232px,272px)_minmax(0,1fr)]',
  'max-[920px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

const CX_STICKY_COLUMN = [
  'sticky top-3 flex min-w-0 flex-col gap-3 pe-0.5',
  '[max-height:calc(100vh-24px)] overflow-y-auto',
].join(' ');

export const CX_RAIL_CLASS = `${CX_STICKY_COLUMN} max-[920px]:static max-[920px]:max-h-none`;

export const CX_SIDE_CLASS = [
  CX_STICKY_COLUMN,
  'max-[1180px]:static max-[1180px]:col-span-full max-[1180px]:grid max-[1180px]:grid-cols-2',
  'max-[1180px]:[align-items:start] max-[1180px]:max-h-none max-[1180px]:gap-3',
  'max-[920px]:grid-cols-1',
].join(' ');

export const CX_RAIL_CARD_CLASS =
  'flex flex-col gap-2.5 rounded-md border border-border bg-surface p-3';

export const CX_RAIL_CARD_HEAD_CLASS = 'flex items-center justify-between gap-2';

export const CX_RAIL_CARD_TITLE_CLASS =
  `m-0 flex items-center gap-1.5 text-[12.5px] leading-[normal] font-[750] ${HEAD}`;

export const CX_RAIL_CARD_ACTIONS_CLASS = 'flex flex-wrap gap-1.5';

export const CX_ALGORITHM_TABS_CLASS = 'flex flex-col gap-2.5';

/* ── Fields ─────────────────────────────────────────────────────────────── */

export const CX_FIELD_CLASS = 'flex min-w-0 flex-col gap-[5px]';
export const CX_FIELD_ROW_CLASS = 'grid grid-cols-2 gap-2';

export const CX_FIELD_LABEL_CLASS =
  'text-[10.5px] font-[750] uppercase tracking-[0.04em] text-text-muted';

export const CX_FIELD_LABEL_ROW_CLASS = 'flex items-baseline justify-between gap-2';

export const CX_FIELD_LABEL_STRONG_CLASS =
  `text-[13px] leading-[normal] font-[750] text-foreground ${MONO}`;

export function cxHintClass(error = false): string {
  return error
    ? 'text-[10.5px] font-[650] leading-[1.5] text-destructive'
    : 'text-[10.5px] leading-[1.5] text-text-subtle';
}

export const CX_TEXTAREA_CLASS = [
  'w-full min-h-14 resize-y rounded-sm border border-border bg-surface-2 px-2.5 py-2',
  'dark:border-input dark:bg-input-background',
  'text-[12.5px] font-medium leading-[1.5] text-foreground',
  'focus-visible:border-[var(--focus-ring)]',
].join(' ');

/* The code variant swaps the font, so the size lives here instead of being
 * layered over the base (two `text-*` utilities resolve by stylesheet order). */
export const CX_TEXTAREA_CODE_CLASS = [
  'w-full min-h-14 resize-y rounded-sm border border-border bg-surface-2 px-2.5 py-2',
  'dark:border-input dark:bg-input-background',
  `text-[11.5px] font-medium leading-[1.5] text-foreground ${MONO}`,
  'focus-visible:border-[var(--focus-ring)]',
].join(' ');

export const CX_SEGMENTED_CLASS = 'flex flex-wrap gap-1';

export const CX_QUICK_CHIPS_CLASS = 'flex flex-wrap gap-1';

export const CX_QUICK_CHIP_CLASS = [
  'cursor-pointer rounded-[999px] border px-2 py-[3px] text-[10.5px] leading-[normal] font-[650]',
  'border-border bg-secondary text-text-muted',
  'hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:text-foreground',
  'aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink',
  'aria-pressed:hover:border-accent aria-pressed:hover:text-accent-ink',
  'aria-pressed:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  MONO,
].join(' ');

/** Radix reports the pressed toggle as `data-state="on"`; the accent fill used
 * to come from an unlayered `html[data-theme] .cx-page` rule. */
export const CX_TOGGLE_ITEM_CLASS = [
  'data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-accent-ink',
  'data-[state=on]:hover:border-accent data-[state=on]:hover:text-accent-ink',
  'data-[state=on]:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export function cxLimitChipClass(error = false): string {
  return [
    'flex-none whitespace-nowrap rounded-[999px] border px-[7px] py-0.5 text-[9.5px] leading-[normal] font-[650]',
    MONO,
    error ? 'border-destructive text-destructive' : 'border-border text-text-subtle',
  ].join(' ');
}

export const CX_ERROR_CLASS = [
  'm-0 rounded-sm px-2.5 py-2 text-[11.5px] font-semibold leading-[1.5] text-destructive',
  'border border-[color-mix(in_srgb,var(--destructive-text)_45%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--destructive-text)_8%,var(--surface))]',
].join(' ');

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const CX_STAGE_CLASS = 'flex min-w-0 flex-col gap-3';

export const CX_STAGE_HEAD_CLASS =
  'flex items-start justify-between gap-3 max-[640px]:flex-col';

export const CX_STAGE_TITLE_CLASS =
  `m-0 mt-0.5 text-[17px] leading-[normal] font-extrabold tracking-[-0.015em] ${HEAD}`;

export const CX_STAGE_DESC_CLASS =
  'mx-0 mt-1 mb-0 max-w-[64ch] text-[12px] leading-[1.6] text-text-muted';

export const CX_STAGE_EYEBROW_CLASS =
  'text-[9px] leading-[normal] font-[750] uppercase tracking-[0.14em] text-text-subtle ' + MONO;

export const CX_MEDIUM_CHIP_CLASS = [
  'flex-none whitespace-nowrap rounded-[999px] px-2.5 py-1 text-[10px] leading-[normal] font-[700]',
  'border border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]',
  'text-[color-mix(in_srgb,var(--accent)_80%,var(--text))]',
  MONO,
].join(' ');

export const CX_CANVAS_CARD_CLASS = [
  'min-h-[220px] max-h-[min(68vh,640px)] overflow-auto rounded-lg border border-border bg-surface p-3',
  'max-[920px]:max-h-none max-[640px]:p-2',
].join(' ');

export const CX_NARRATION_CLASS = 'm-0 min-h-5 text-[12.5px] leading-[1.6] text-text-muted';

/* ── Scene chrome ───────────────────────────────────────────────────────── */

export const CX_SCENE_CLASS = 'flex min-w-0 flex-col gap-2.5';
export const CX_SCENE_SVG_CLASS = 'block h-auto w-full';

export const CX_READOUT_CLASS = 'flex flex-wrap gap-[5px]';

export const CX_SCENE_EMPTY_CLASS =
  'm-0 p-[18px] text-center text-[12px] text-text-subtle';

export const CX_CHIP_CLASS = [
  'rounded-[999px] border border-border bg-surface-2 px-2 py-[3px]',
  'text-[10.5px] leading-[normal] font-[650] text-text-muted',
  MONO,
].join(' ');

export const CX_CHIP_ACCENT_CLASS = [
  'rounded-[999px] px-2 py-[3px] text-[10.5px] leading-[normal] font-[650]',
  'border border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
  'text-[color-mix(in_srgb,var(--accent)_82%,var(--text))]',
  MONO,
].join(' ');

/* ── Text / dictionary tracks ───────────────────────────────────────────── */

const TEXT_TEXT_BASE = 'fill-[var(--text-muted)] [font:650_12px_var(--font-mono)]';
const TEXT_TEXT_EMPHASIS = 'fill-[var(--text)] [font:800_12px_var(--font-mono)]';

interface TextCellFlags {
  done?: boolean;
  search?: boolean;
  lookahead?: boolean;
  match?: boolean;
  cursor?: boolean;
}

/** Same cascade as the old `.cx-text-cell.* rect` rules, resolved in JS. */
export function cxTextCellClass({ done, search, lookahead, match, cursor }: TextCellFlags = {}) {
  let fill = 'fill-surface-2';
  let stroke = 'stroke-border';
  let width = 'stroke-1';
  let emphasis = false;
  if (done) fill = 'fill-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]';
  if (search) {
    fill = 'fill-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]';
    stroke = 'stroke-[color-mix(in_srgb,var(--accent)_55%,var(--border))]';
  }
  if (lookahead) {
    fill = 'fill-[color-mix(in_srgb,var(--accent2)_12%,var(--surface))]';
    stroke = 'stroke-[color-mix(in_srgb,var(--accent2)_55%,var(--border))]';
  }
  if (match) {
    fill = 'fill-[color-mix(in_srgb,var(--accent3)_26%,var(--surface))]';
    stroke = 'stroke-[var(--accent3)]';
    width = 'stroke-[1.5]';
    emphasis = true;
  }
  if (cursor) {
    stroke = 'stroke-[var(--accent)]';
    width = 'stroke-[2.5]';
    emphasis = true;
  }
  return {
    rect: `${fill} ${stroke} ${width}`,
    text: emphasis ? TEXT_TEXT_EMPHASIS : TEXT_TEXT_BASE,
  };
}

export const CX_TEXT_ARC_PATH_CLASS =
  'fill-none stroke-[var(--accent3)] stroke-2 [stroke-linecap:round]';

export const CX_TEXT_ARC_TEXT_CLASS =
  'fill-[var(--accent3)] [font:700_9px_var(--font-mono)]';

export const CX_TOKEN_LIST_CLASS =
  'm-0 flex max-h-[168px] flex-wrap gap-[5px] overflow-y-auto p-0 [list-style:none]';

export function cxTokenClass(active = false): string {
  return [
    'inline-flex items-baseline gap-[5px] rounded-sm border px-[7px] py-[3px]',
    '[font:650_10.5px_var(--font-mono)]',
    active
      ? 'border-accent bg-[color-mix(in_srgb,var(--accent)_18%,var(--surface))]'
      : 'border-border bg-surface-2',
  ].join(' ');
}

export const CX_TOKEN_EMPTY_CLASS = 'font-medium text-text-subtle';
export const CX_TOKEN_INDEX_CLASS = 'text-text-subtle';
export const CX_TOKEN_BODY_CLASS = 'text-foreground';

/* ── Huffman tree ───────────────────────────────────────────────────────── */

export const CX_TREE_VIEWPORT_CLASS = 'min-h-[200px]';

export function cxTreeEdgeClass(active = false): string {
  return active
    ? 'stroke-[var(--accent)] stroke-[2.5]'
    : 'stroke-border stroke-[1.5]';
}

export function cxTreeNodeCircleClass({ leaf = false, active = false } = {}): string {
  if (active) return 'fill-[var(--accent)] stroke-[var(--accent)] stroke-2';
  return [
    leaf ? 'fill-surface-2' : 'fill-surface',
    'stroke-[color-mix(in_srgb,var(--accent)_42%,var(--border))] stroke-2',
    '[transition:fill_var(--transition-speed),stroke_var(--transition-speed)]',
  ].join(' ');
}

export const CX_TREE_LABEL_CLASS = 'fill-[var(--text)] [font:750_11px_var(--font-mono)]';
export const CX_TREE_WEIGHT_CLASS = 'fill-[var(--text-subtle)] [font:600_9px_var(--font-mono)]';
export const CX_TREE_CODE_CLASS =
  'fill-[color-mix(in_srgb,var(--accent)_82%,var(--text))] [font:700_9px_var(--font-mono)]';

export function cxTreeLabelClass(active = false): string {
  return active ? 'fill-[var(--accent-ink)] [font:750_11px_var(--font-mono)]' : CX_TREE_LABEL_CLASS;
}

export function cxTreeWeightClass(active = false): string {
  return active
    ? 'fill-[color-mix(in_srgb,var(--accent-ink)_78%,var(--accent))] [font:600_9px_var(--font-mono)]'
    : CX_TREE_WEIGHT_CLASS;
}

export function cxTreeCodeClass(active = false): string {
  return active
    ? 'fill-[color-mix(in_srgb,var(--accent-ink)_78%,var(--accent))] [font:700_9px_var(--font-mono)]'
    : CX_TREE_CODE_CLASS;
}

export const CX_CODE_CHIPS_CLASS = 'flex flex-wrap gap-[5px]';

export function cxCodeChipClass(active = false): string {
  return [
    'inline-flex items-baseline gap-1.5 rounded-[999px] border px-[7px] py-0.5',
    '[font:650_10.5px_var(--font-mono)]',
    active
      ? 'border-accent bg-[color-mix(in_srgb,var(--accent)_18%,var(--surface))]'
      : 'border-border bg-surface-2',
  ].join(' ');
}

export const CX_CODE_CHIP_SYMBOL_CLASS = 'font-extrabold text-foreground';
export const CX_CODE_CHIP_CODE_CLASS = 'text-text-subtle';

/* ── Arithmetic interval ────────────────────────────────────────────────── */

export const CX_INTERVAL_AXIS_CLASS = 'stroke-border stroke-1';

export function cxIntervalFillClass({ even = false, active = false } = {}): string {
  if (active) {
    return [
      'fill-[color-mix(in_srgb,var(--accent)_30%,var(--surface))]',
      'stroke-[var(--accent)] stroke-[1.5]',
    ].join(' ');
  }
  return [
    even
      ? 'fill-[color-mix(in_srgb,var(--accent)_7%,var(--surface))]'
      : 'fill-surface-2',
    'stroke-border stroke-1',
  ].join(' ');
}

export const CX_INTERVAL_SEGMENT_TEXT_CLASS =
  'fill-[var(--text)] [font:750_11px_var(--font-mono)]';
export const CX_INTERVAL_PROBABILITY_CLASS =
  'fill-[var(--text-subtle)] [font:600_9px_var(--font-mono)]';
export const CX_INTERVAL_CURRENT_CLASS =
  'fill-none stroke-[var(--accent2)] stroke-[2.5] [stroke-dasharray:6_4]';
export const CX_INTERVAL_MARKER_CLASS =
  'fill-[var(--text-subtle)] [font:700_9px_var(--font-mono)]';

export const CX_MESSAGE_TRACK_CLASS = 'flex flex-wrap gap-[3px]';

export function cxMessageSymbolClass({ done = false, active = false } = {}): string {
  const base = [
    'inline-grid h-[22px] min-w-5 place-items-center rounded-[4px] border px-1',
    '[font:650_10.5px_var(--font-mono)] leading-[normal]',
  ];
  if (active) return [...base, 'border-accent bg-accent text-accent-ink opacity-100'].join(' ');
  return [
    ...base,
    'border-border bg-surface-2 text-text-muted',
    done ? 'opacity-60' : '',
  ].join(' ');
}

/* ── Dictionary table ───────────────────────────────────────────────────── */

export const CX_DICTIONARY_WRAP_CLASS =
  'max-h-[220px] overflow-auto rounded-sm border border-border';

export const CX_DICTIONARY_TABLE_CLASS = 'w-full border-collapse text-[11px]';

export const CX_DICTIONARY_CAPTION_CLASS = [
  'px-2 py-1.5 text-start text-[9px] leading-[normal] font-[700] uppercase tracking-[0.06em] text-text-subtle',
  MONO,
].join(' ');

export const CX_DICTIONARY_HEAD_CLASS = [
  'sticky top-0 border-b border-border bg-surface px-2 py-1 text-start',
  'text-[9px] leading-[normal] font-[700] uppercase tracking-[0.06em] text-text-subtle',
  MONO,
].join(' ');

export const CX_DICTIONARY_CODE_CELL_CLASS =
  `w-[72px] border-b border-border px-2 py-1 text-start text-text-muted ${MONO}`;

export function cxDictionaryPhraseCellClass(active = false): string {
  return [
    'border-b border-border px-2 py-1 text-start',
    active ? 'bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]' : '',
  ].join(' ');
}

export function cxDictionaryCodeCellClass(active = false): string {
  return [
    CX_DICTIONARY_CODE_CELL_CLASS,
    active ? 'bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]' : '',
  ].join(' ');
}

export const CX_DICTIONARY_CODE_CLASS =
  `text-[11px] leading-[normal] font-[650] text-foreground ${MONO}`;

export const CX_DICTIONARY_EMPTY_CLASS = 'text-center text-text-subtle';

/* ── Waveform (predictive coding) ───────────────────────────────────────── */

export const CX_WAVE_LEGEND_CLASS =
  `flex flex-wrap gap-3 text-[10px] leading-[normal] font-[650] text-text-subtle ${MONO}`;

export const CX_WAVE_LEGEND_ITEM_CLASS = 'inline-flex items-center gap-[5px]';

export const CX_WAVE_SWATCH_CLASS = 'h-[3px] w-[18px] rounded-[2px] bg-accent';
export const CX_WAVE_SWATCH_RECON_CLASS = 'h-[3px] w-[18px] rounded-[2px] bg-[var(--accent3)]';
export const CX_WAVE_SWATCH_RESIDUAL_CLASS = 'h-[3px] w-[18px] rounded-[2px] bg-[var(--accent2)]';

export const CX_WAVE_GRID_CLASS = [
  'stroke-[color-mix(in_srgb,var(--text)_22%,transparent)] stroke-1',
  '[stroke-dasharray:3_4] [vector-effect:non-scaling-stroke]',
].join(' ');

export const CX_WAVE_LABEL_CLASS = 'fill-[var(--text-muted)] [font:650_10px_var(--font-mono)]';

const WAVE_LINE_BASE = [
  'fill-none [stroke-width:2.4] [stroke-linecap:round] [stroke-linejoin:round]',
  '[vector-effect:non-scaling-stroke]',
].join(' ');

export const CX_WAVE_LINE_ORIGINAL_CLASS = `${WAVE_LINE_BASE} stroke-[var(--accent)]`;
export const CX_WAVE_LINE_RECON_CLASS =
  `${WAVE_LINE_BASE} stroke-[var(--accent3)] [stroke-dasharray:5_4]`;
export const CX_WAVE_LINE_RESIDUAL_CLASS =
  `${WAVE_LINE_BASE} stroke-[var(--accent2)] stroke-2`;
export const CX_WAVE_LINE_QUANTIZED_CLASS =
  `${WAVE_LINE_BASE} stroke-[var(--accent)] [stroke-width:1.8] [stroke-dasharray:3_3]`;

export const CX_WAVE_CURSOR_CLASS = [
  'stroke-[color-mix(in_srgb,var(--text)_45%,transparent)] [stroke-width:1.2]',
  '[stroke-dasharray:3_3] [vector-effect:non-scaling-stroke]',
].join(' ');

const WAVE_DOT_BASE = 'stroke-surface stroke-[1.5]';

export const CX_WAVE_DOT_ORIGINAL_CLASS = `${WAVE_DOT_BASE} fill-[var(--accent)]`;
export const CX_WAVE_DOT_RECON_CLASS = `${WAVE_DOT_BASE} fill-[var(--accent3)]`;
export const CX_WAVE_DOT_RESIDUAL_CLASS = `${WAVE_DOT_BASE} fill-[var(--accent2)]`;

export function cxWaveBarClass(active = false): string {
  return active
    ? 'fill-[var(--accent2)] stroke-[var(--accent2)] stroke-1'
    : [
      'fill-[color-mix(in_srgb,var(--accent2)_62%,var(--surface))]',
      'stroke-[color-mix(in_srgb,var(--accent2)_45%,var(--border))] stroke-1',
    ].join(' ');
}

export const CX_WAVE_ACTIVE_NOTE_CLASS = [
  'm-0 block rounded-sm px-[9px] py-1.5 text-foreground',
  'border border-[color-mix(in_srgb,var(--accent)_35%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]',
  '[font:600_11px/1.5_var(--font-mono)]',
].join(' ');

/* ── Collapsible numeric alternatives ───────────────────────────────────── */

export const CX_DETAILS_CLASS = 'm-0';

export const CX_DETAILS_SUMMARY_CLASS = [
  'cursor-pointer px-0 py-[3px] text-[10.5px] font-[750] text-text-muted',
  FOCUS,
].join(' ');

export const CX_DATA_TABLE_WRAP_CLASS = 'mt-1 max-h-[260px] overflow-auto';

export const CX_DATA_TABLE_CLASS =
  'w-full border-collapse [font:600_10.5px_var(--font-mono)] leading-[normal]';

export const CX_DATA_TABLE_HEAD_CLASS = [
  'sticky top-0 border-b border-border bg-surface px-[6px] py-[3px] text-end',
  'text-[9.5px] font-[700] whitespace-nowrap text-text-subtle',
].join(' ');

export function cxDataTableCellClass(active = false): string {
  return active
    ? 'border-b border-border px-[6px] py-[3px] text-end bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))] font-[800] text-foreground'
    : 'border-b border-border px-[6px] py-[3px] text-end text-text-muted';
}

/* ── Results ────────────────────────────────────────────────────────────── */

export const CX_METRICS_CLASS = 'm-0 grid grid-cols-2 gap-1.5 max-[640px]:grid-cols-1';

export function cxMetricClass(accent = false): string {
  return [
    'rounded-sm border bg-surface-2 px-2 py-1.5',
    accent
      ? 'border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]'
      : 'border-border',
  ].join(' ');
}

export const CX_METRIC_LABEL_CLASS =
  'text-[9.5px] font-[700] uppercase tracking-[0.03em] text-text-subtle';

export function cxMetricValueClass(accent = false): string {
  return [
    'mt-0.5 text-[12.5px] leading-[normal] font-[750]',
    accent ? 'text-[color-mix(in_srgb,var(--accent)_82%,var(--text))]' : 'text-foreground',
    MONO,
  ].join(' ');
}

export const CX_ENCODED_CLASS = 'flex flex-col gap-2';
export const CX_DECODED_CLASS = 'flex flex-col gap-[3px]';

export const CX_DECODED_TEXT_CLASS = [
  'break-words rounded-sm border border-border bg-surface-2 px-2.5 py-2',
  'text-[12px] leading-[normal] font-[650] text-foreground',
  MONO,
].join(' ');

export const CX_TOKEN_EDITOR_CLASS = 'flex flex-col gap-2';

/* ── Code walkthrough ───────────────────────────────────────────────────── */

export const CX_CODE_BLOCK_CLASS = [
  'm-0 max-h-80 overflow-auto whitespace-pre rounded-sm border border-border bg-surface-2',
  'px-0 py-2 text-[11px] leading-[1.55] text-text-muted',
  MONO,
].join(' ');

export function cxCodeLineClass(active = false): string {
  return [
    'block ps-2.5 pe-2.5 [border-inline-start:3px_solid_transparent]',
    active
      ? '[border-inline-start-color:var(--accent)] bg-[color-mix(in_srgb,var(--accent)_15%,transparent)] text-foreground'
      : '',
  ].join(' ');
}

/* ── DCT image medium ───────────────────────────────────────────────────── */

export const CX_DCT_PANELS_CLASS = 'grid grid-cols-3 gap-2.5 max-[640px]:grid-cols-1';

export const CX_DCT_PANEL_CLASS = 'm-0 flex min-w-0 flex-col gap-1';

export const CX_DCT_CAPTION_CLASS =
  `flex justify-between gap-1.5 text-[10px] leading-[normal] font-[650] text-text-subtle ${MONO}`;

export const CX_DCT_FRAME_CLASS =
  'relative overflow-hidden rounded-sm border border-border bg-surface-2';

export const CX_DCT_CANVAS_CLASS =
  'block h-auto w-full [image-rendering:pixelated]';

export const CX_DCT_GRID_CLASS = 'pointer-events-none absolute inset-0 h-full w-full';

export const CX_DCT_GRID_LINE_CLASS =
  'stroke-[color-mix(in_srgb,var(--text)_28%,transparent)] stroke-1';

export const CX_DCT_ACTIVE_BLOCK_CLASS =
  'fill-none stroke-[var(--accent)] stroke-2 [filter:drop-shadow(0_0_2px_var(--accent))]';

export const CX_DCT_BLOCK_CLASS = 'flex flex-col gap-[5px]';

export const CX_DCT_HEAT_CLASS =
  'grid max-w-[340px] grid-cols-[repeat(8,minmax(0,1fr))] gap-[3px]';

export function cxHeatCellClass({ retained = false, active = false } = {}): string {
  const border = active
    ? 'border-accent [box-shadow:0_0_0_2px_color-mix(in_srgb,var(--accent)_45%,transparent)]'
    : retained
      ? 'border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]'
      : 'border-border';
  return `aspect-square rounded-[3px] bg-surface-2 border ${border}`;
}
