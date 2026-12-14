// Class strings for the file-management workbench (replaces the `fmx-*` CSS
// block). The four step tones stay as custom properties on the page root so the
// scene can keep referencing them; everything else is a complete utility string.
//
// `!` marks a declaration that was `!important` in the old stylesheet: those won
// against the component defaults regardless of layer, so they keep winning.

const MONO = '[font-family:var(--font-mono)]';

/* ── Page tokens ─────────────────────────────────────────────────────────── */

export const FMX_PAGE_CLASS = [
  'mx-auto flex w-full max-w-[1440px] flex-col gap-4 p-4 pb-[84px]',
  'max-[639px]:gap-3 max-[639px]:px-2.5 max-[639px]:pt-2.5 max-[639px]:pb-[88px]',
  '[--fmx-coral:#94102a] [--fmx-cobalt:#2e10d6] [--fmx-sage:#04543e] [--fmx-violet:#5a3bff]',
  '[--fmx-coral-soft:rgba(148,16,42,0.12)] [--fmx-cobalt-soft:rgba(46,16,214,0.12)]',
  '[--fmx-sage-soft:rgba(4,84,62,0.12)] [--fmx-violet-soft:rgba(90,59,255,0.12)]',
  'dark:[--fmx-coral:#e5808c] dark:[--fmx-cobalt:#a9a0ff]',
  'dark:[--fmx-sage:#5df9c0] dark:[--fmx-violet:#8dffe0]',
  'dark:[--fmx-coral-soft:rgba(229,128,140,0.18)] dark:[--fmx-cobalt-soft:rgba(169,160,255,0.16)]',
  'dark:[--fmx-sage-soft:rgba(93,249,192,0.16)] dark:[--fmx-violet-soft:rgba(141,255,224,0.16)]',
].join(' ');

/* ── Header ─────────────────────────────────────────────────────────────── */

export const FMX_HEADER_CLASS = [
  'flex flex-col gap-3 rounded-[16px] border border-border bg-surface px-[18px] py-4',
  'max-[639px]:p-3',
].join(' ');

export const FMX_HEADER_TOP_CLASS = 'flex flex-wrap items-start justify-between gap-3';

export const FMX_HEADER_COPY_CLASS = 'min-w-0';

export const FMX_HEADER_ACTIONS_CLASS = 'flex flex-wrap items-center gap-2';

export const FMX_EYEBROW_CLASS =
  'mx-0 mt-0 mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent';

export const FMX_TITLE_CLASS =
  'm-0 leading-[1.15] text-foreground [font-size:clamp(20px,2.6vw,28px)]';

export const FMX_DESCRIPTION_CLASS =
  'mx-0 mt-[5px] mb-0 max-w-[68ch] text-[12.5px] leading-[1.55] text-text-subtle';

export const FMX_HEADER_CONTROLS_CLASS =
  'flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-border pt-3';

export const FMX_META_LABEL_CLASS = 'text-[11px] font-semibold text-text-muted';

export const FMX_TOGGLE_GROUP_CLASS = 'flex-wrap';

/** Radix reports the pressed toggle as `data-state="on"`; the accent fill used
 * to come from an unlayered `html[data-theme] .fmx-page` rule. */
export const FMX_TOGGLE_ITEM_CLASS = [
  'data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-accent-ink',
  'data-[state=on]:hover:border-accent data-[state=on]:hover:text-accent-ink',
  'data-[state=on]:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export const FMX_STATS_CLASS = 'flex flex-wrap gap-1.5';

export const FMX_STAT_VALUE_CLASS = `font-bold text-foreground ${MONO}`;

/* ── Layout ─────────────────────────────────────────────────────────────── */

export const FMX_BODY_CLASS = [
  'grid grid-cols-[minmax(0,290px)_minmax(0,1fr)] items-start gap-4',
  'max-[1120px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

export const FMX_RAIL_CLASS =
  'flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-3.5';

export const FMX_TABS_LIST_CLASS = 'grid-cols-2';

export const FMX_TABS_TRIGGER_CLASS = [
  'aria-selected:border-accent aria-selected:bg-accent aria-selected:text-accent-ink',
  'aria-selected:hover:border-accent aria-selected:hover:text-accent-ink',
  'aria-selected:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
].join(' ');

export const FMX_TAB_PANEL_CLASS = 'flex flex-col gap-3';

export const FMX_FORM_CLASS = 'flex flex-col gap-2';

export const FMX_SECTION_ROW_CLASS = 'flex items-center justify-between gap-2';

export const FMX_SECTION_TITLE_CLASS = 'm-0 text-[12px] font-semibold text-foreground';

export const FMX_SELECTED_TAG_CLASS =
  'rounded bg-surface-2 px-1.5 py-0.5 [font-family:var(--font-mono)] text-[10.5px] font-semibold text-text-muted';

export const FMX_FIELD_CLASS = 'flex flex-col gap-1 text-[11px] font-medium text-text-muted';

export const FMX_GRID_2_CLASS = 'grid grid-cols-2 gap-2';

export const FMX_INLINE_ACTION_CLASS = 'flex items-center gap-1.5';

export const FMX_MAINTENANCE_CLASS = 'flex flex-col gap-2';

/* ── Stage ──────────────────────────────────────────────────────────────── */

export const FMX_STAGE_CLASS = 'flex min-w-0 flex-col gap-3';

export const FMX_STEP_BANNER_CLASS = [
  'flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-border',
  'bg-surface px-3.5 py-2.5 [border-inline-start:3px_solid_var(--accent)]',
].join(' ');

export const FMX_STEP_BANNER_MSG_CLASS =
  'm-0 min-w-0 flex-1 text-[12.5px] leading-[1.5] text-foreground';

export const FMX_CANVAS_WRAP_CLASS = [
  'flex flex-col gap-3 rounded-[16px] border border-border bg-surface-2 p-3.5',
  'max-[639px]:p-2.5',
].join(' ');

export const FMX_CANVAS_SCROLL_CLASS = 'w-full overflow-x-auto [-webkit-overflow-scrolling:touch]';

export const FMX_CANVAS_INNER_CLASS = [
  'relative min-w-[660px] pt-[2px] pb-1 pe-6',
  '[padding-inline-start:calc(18px_+_var(--fmx-avail-lanes,0)_*_11px)]',
  'max-[960px]:min-w-0 max-[960px]:pe-[18px]',
  'max-[960px]:[padding-inline-start:calc(18px_+_var(--fmx-avail-lanes,0)_*_10px)]',
  'max-[639px]:pe-3',
  'max-[639px]:[padding-inline-start:calc(14px_+_var(--fmx-avail-lanes,0)_*_8px)]',
].join(' ');

export const FMX_STATUS_ROW_CLASS =
  'relative z-[2] mb-3.5 flex flex-wrap items-center justify-between gap-2';

export const FMX_STATUS_GROUP_CLASS = 'flex flex-wrap items-center gap-2';

export const FMX_AVAIL_PILL_CLASS = [
  'inline-flex items-stretch overflow-hidden rounded-[8px] border-2 border-[var(--fmx-coral)]',
  `bg-surface text-[12px] ${MONO}`,
].join(' ');

export const FMX_AVAIL_PILL_KEY_CLASS = [
  'bg-[var(--fmx-coral-soft)] px-[9px] py-1 font-bold text-[var(--fmx-coral)]',
  '[border-inline-end:1px_solid_var(--border)]',
].join(' ');

export const FMX_AVAIL_PILL_VAL_CLASS =
  'min-w-[44px] px-3 py-1 text-center font-bold text-[var(--text)]';

/* ── Status chips ───────────────────────────────────────────────────────── */

export const FMX_CHIP_SAGE_CLASS = [
  'bg-[var(--fmx-sage-soft)]! text-[var(--fmx-sage)]! border-transparent!',
].join(' ');

export const FMX_CHIP_CORAL_CLASS = [
  'bg-[var(--fmx-coral-soft)]! text-[var(--fmx-coral)]! border-transparent!',
].join(' ');

export const FMX_CHIP_COBALT_CLASS = 'bg-[var(--fmx-cobalt-soft)]';

export const FMX_CHIP_RAM_CLASS =
  'bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]';

/* ── Linked grid ────────────────────────────────────────────────────────── */

export const FMX_LINKED_GRID_CLASS = [
  'relative z-[2] grid grid-cols-[minmax(360px,1.45fr)_minmax(225px,1fr)] [align-items:start] gap-9',
  'max-[960px]:grid-cols-[minmax(0,1fr)] max-[960px]:gap-4',
].join(' ');

export const FMX_LEFT_STACK_CLASS = 'flex min-w-0 flex-col gap-3.5';

export const FMX_RIGHT_STACK_CLASS = 'flex min-w-0 flex-col gap-5';

export const FMX_CARD_CLASS = 'gap-0! border border-border p-0!';

export const FMX_CARD_HEAD_CLASS = 'border-b border-border bg-surface-2 py-2 pb-2!';

export const FMX_CARD_TITLE_CLASS = 'text-foreground';

export const FMX_CARD_META_CLASS = `[font-family:var(--font-mono)] text-[10.5px] text-text-muted`;

export const FMX_CARD_BODY_CLASS = 'p-0!';

export const FMX_TABLE_CLASS = [
  '[&_th]:bg-surface-2 [&_th]:py-1 [&_th]:text-[10.5px]',
].join(' ');

/* ── Table rows ─────────────────────────────────────────────────────────── */

const ROW_OUTLINE = '[outline:2px_solid_var(--accent)] [outline-offset:-2px]';

/** One background per row: the deleted skin won over every other highlight,
 * then the match skin, then the binary-search window, then the active trace. */
export function fmxRowClass({ selected = false, deleted = false, matched = false, windowed = false, active = false } = {}) {
  const parts = [];
  if (selected) parts.push(ROW_OUTLINE);
  if (deleted) parts.push('bg-[var(--fmx-coral-soft)]!');
  else if (matched) parts.push('bg-[var(--fmx-sage-soft)]!');
  else if (windowed) parts.push('bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]');
  else if (active) parts.push('bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]!');
  return parts.join(' ');
}

export const FMX_ROW_BTN_CLASS = [
  'inline-flex cursor-pointer items-center gap-[5px] bg-transparent px-[2px] py-px [border:none]',
  'text-inherit [font:inherit] [text-align:inherit]',
  'focus-visible:rounded-[4px] focus-visible:[outline:2px_solid_var(--accent)]',
  'focus-visible:[outline-offset:2px]',
].join(' ');

export const FMX_CELL_TOMBSTONE_CLASS = `${MONO} whitespace-nowrap`;

export const FMX_TOMBSTONE_CLASS = 'font-bold text-[var(--fmx-coral)]';

export const FMX_LIVE_BADGE_CLASS =
  'inline-flex items-center gap-[5px] font-semibold text-[var(--fmx-sage)]';

export const FMX_LIVE_DOT_CLASS = 'size-[7px] rounded-[50%] bg-[var(--fmx-sage)]';

export const FMX_WASTE_TAG_CLASS = [
  'ms-1 rounded-[4px] bg-[var(--fmx-violet-soft)] px-1 text-[9.5px] font-bold',
  'text-[var(--fmx-violet)]',
].join(' ');

export const FMX_RECLAIMABLE_CLASS = 'italic text-text-muted';

export const FMX_CELL_TITLE_CLASS = 'max-w-[145px] overflow-hidden text-ellipsis';

export const FMX_BS_TAGS_CLASS = 'ms-1 inline-flex gap-[3px]';

export const FMX_BS_TAG_CLASS =
  'rounded-[4px] border border-border bg-surface-2 px-1 text-[9.5px] font-bold text-text-muted';

export const FMX_BS_TAG_MID_CLASS =
  'rounded-[4px] border border-[var(--accent)] bg-[var(--accent)] px-1 text-[9.5px] font-bold text-[var(--accent-ink)]';

export const FMX_STALE_TAG_CLASS = [
  'ms-[5px] rounded-[4px] bg-[var(--fmx-coral-soft)] px-1 text-[9.5px] font-bold',
  'text-[var(--fmx-coral)]',
].join(' ');

/* ── Byte tape ──────────────────────────────────────────────────────────── */

export const FMX_TAPE_WRAP_CLASS = 'py-2.5! px-3!';

export const FMX_TAPE_GROUPS_CLASS = 'flex flex-wrap gap-2';

const TAPE_GROUP_BASE = [
  'flex max-w-full flex-col gap-1 rounded-[8px] border p-1.5',
].join(' ');

/** Deleted wins the border/background pair, then selected, then the active ring. */
export function fmxTapeGroupClass({ deleted = false, selected = false, active = false } = {}) {
  const parts = [TAPE_GROUP_BASE];
  if (deleted) {
    parts.push('border-[color-mix(in_srgb,var(--fmx-coral)_55%,var(--border))]');
    parts.push('bg-[color-mix(in_srgb,var(--fmx-coral-soft)_55%,var(--surface2))]');
  } else if (selected) {
    parts.push('border-[var(--accent)]');
    parts.push('bg-surface-2');
  } else {
    parts.push('border-[var(--border)]');
    parts.push('bg-surface-2');
  }
  if (active) parts.push('[box-shadow:0_0_0_2px_color-mix(in_srgb,var(--fmx-sage)_45%,transparent)]');
  return parts.join(' ');
}

export const FMX_TAPE_GROUP_HEAD_CLASS = [
  'inline-flex cursor-pointer items-center gap-1.5 self-start rounded-[5px] border border-border',
  'bg-surface px-1.5 py-px text-[10px] font-semibold text-text-muted',
].join(' ');

export const FMX_TAPE_CELLS_CLASS = 'flex flex-wrap gap-0.5';

const BCELL_BASE = [
  'inline-flex min-w-5 flex-col items-center rounded-[4px] border',
  'text-[10px] transition-[transform,background-color] duration-[140ms] ease-[ease]',
  'motion-reduce:transition-none',
].join(' ');

const BCELL_SKINS = {
  plain: 'border-[var(--border)]',
  data: 'border-[var(--border)]',
  prefix:
    'border-[color-mix(in_srgb,var(--fmx-cobalt)_55%,var(--border))]',
  delim: 'border-[var(--accent)] text-[var(--accent)]',
  pad: 'border-[var(--border)] text-text-subtle',
  key: 'border-[color-mix(in_srgb,var(--fmx-violet)_55%,var(--border))]',
  star: 'border-[var(--fmx-coral)] text-[var(--fmx-coral)] font-extrabold',
};

const BCELL_BACKGROUNDS = {
  plain: 'bg-surface',
  data: 'bg-surface',
  prefix: 'bg-[var(--fmx-cobalt-soft)]',
  delim: 'bg-[color-mix(in_srgb,var(--accent)_18%,var(--surface))]',
  pad: 'bg-[var(--surface3)]',
  key: 'bg-[var(--fmx-violet-soft)]',
  star: 'bg-[var(--fmx-coral-soft)]',
};

/** An I/O cell keeps its field colours and only swaps the background for the
 * sage highlight, exactly like `.kind-io` did after the field rules. */
const BCELL_IO = [
  'bg-[var(--fmx-sage-soft)] [outline:2px_solid_var(--fmx-sage)]',
  '[box-shadow:0_2px_8px_color-mix(in_srgb,var(--fmx-sage)_32%,transparent)]',
].join(' ');

/** I/O wins over the field background, never over its border/text colour. */
export function fmxBcellClass({ kind = 'plain', isIo = false } = {}) {
  const skin = (BCELL_SKINS as Record<string, string>)[kind] ?? BCELL_SKINS.plain;
  const bg = isIo ? BCELL_IO : ((BCELL_BACKGROUNDS as Record<string, string>)[kind] ?? BCELL_BACKGROUNDS.plain);
  return [BCELL_BASE, MONO, skin, bg].join(' ');
}

export const FMX_BCELL_CH_CLASS =
  'inline-flex min-h-[18px] items-center justify-center px-[3px] py-[2px] font-[650] leading-[1.2]';

export const FMX_BCELL_CH_SPACE_CLASS = `${FMX_BCELL_CH_CLASS} font-medium text-text-subtle`;

export const FMX_BCELL_OFF_CLASS = [
  'w-full border-t border-border bg-surface-2 px-[2px] py-px text-center text-[8px]',
  'text-text-subtle',
].join(' ');

/* ── Legend ─────────────────────────────────────────────────────────────── */

export const FMX_LEGEND_CLASS =
  'flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-text-muted';

export const FMX_LEGEND_ITEM_CLASS = 'inline-flex items-center gap-1.5';

export const FMX_LEGEND_LINE_CLASS = 'inline-block h-[3px] w-4 rounded-[2px]';

export const FMX_LEGEND_TONES = {
  coral: 'bg-[var(--fmx-coral)]',
  accent: 'bg-[var(--accent)]',
  cobalt: 'bg-[var(--fmx-cobalt)]',
  sage: 'bg-[var(--fmx-sage)]',
};

/* ── Code drawer ────────────────────────────────────────────────────────── */

export const FMX_CODE_DRAWER_CLASS = [
  'w-[min(480px,92vw)]! max-w-[92vw] overflow-y-auto',
].join(' ');

export const FMX_CODE_DRAWER_BOTTOM_CLASS = 'max-h-[72vh]';

export const FMX_CODE_DRAWER_BODY_CLASS = 'min-w-0 px-4 pt-0 pb-4';

/* ── Inline help & guides ───────────────────────────────────────────────── */

/** Label + control + hint column used by every header control group. */
export const FMX_CONTROL_BLOCK_CLASS = 'flex min-w-0 flex-col gap-1';

export const FMX_HINT_CLASS =
  'm-0 max-w-[62ch] text-[10.5px] leading-[1.45] text-text-subtle';

/** Long-form hint that sits inside a card action, so it stays narrow. */
export const FMX_HINT_INLINE_CLASS = 'text-[10px] leading-[1.35] text-text-subtle text-end';

/** The guide is a shadcn `Accordion`: one bordered card, one trigger row. */
export const FMX_GUIDE_CLASS =
  'gap-0 rounded-[12px] border border-border bg-surface-2 px-3';

export const FMX_GUIDE_ITEM_CLASS = 'border-0';

export const FMX_GUIDE_TRIGGER_CLASS = [
  'px-0 py-2.5 text-[11.5px] font-[750] text-foreground hover:no-underline',
  'focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]',
  'focus-visible:ring-0',
].join(' ');

export const FMX_GUIDE_CONTENT_CLASS = 'pt-0 pb-2.5';

export const FMX_GUIDE_BODY_CLASS = 'flex flex-col gap-2.5';

/** One titled block inside the guide body. */
export const FMX_GUIDE_SECTION_CLASS = 'flex flex-col gap-1.5';

export const FMX_GUIDE_SECTION_TITLE_CLASS =
  'm-0 text-[11px] font-bold uppercase tracking-[0.1em] text-accent';

export const FMX_GUIDE_STEPS_CLASS = 'm-0 flex list-decimal flex-col gap-1.5 ps-5';

export const FMX_GUIDE_TERM_CLASS = 'text-[11.5px] font-semibold text-foreground';

/** Body line of a guide list item (quick-start steps). */
export const FMX_GUIDE_TEXT_CLASS = 'm-0 text-[11.5px] leading-[1.5] text-text-subtle';

export const FMX_GUIDE_EXAMPLE_CLASS = `${MONO} block text-[10.5px] text-text-muted break-all`;

/* Guide tables stay compact and never react to hover: they are reference
 * material, not a record list. */
export const FMX_GUIDE_TABLE_CLASS = 'text-[11.5px]';

export const FMX_GUIDE_TABLE_ROW_CLASS = 'hover:bg-transparent';

export const FMX_GUIDE_TABLE_HEAD_CLASS = [
  'h-auto whitespace-normal py-1 text-[10px] font-bold uppercase',
  'tracking-[0.08em] text-text-muted',
].join(' ');

export const FMX_GUIDE_TABLE_CELL_CLASS = 'whitespace-normal align-top px-2 py-1.5';

export const FMX_GUIDE_TABLE_SWATCH_CLASS = 'w-px whitespace-nowrap align-middle px-2 py-1.5';

/* ── Guide explainers ───────────────────────────────────────────────────────
 * The two visual explainers reuse the guide card: one frame, a preview row of
 * tabs, a byte strip and one React Flow canvas. Everything below stays a
 * literal utility string so the stylesheet keeps holding only tokens.
 */

export const FMX_VIZ_FRAME_CLASS = [
  'flex min-w-0 flex-col gap-2 rounded-[10px] border border-border bg-surface p-2',
].join(' ');

export const FMX_VIZ_HEAD_CLASS = 'flex flex-wrap items-center justify-between gap-1.5';

export const FMX_VIZ_BADGE_CLASS = 'h-5 gap-1 rounded-full px-2 text-[9.5px] font-semibold';

export const FMX_VIZ_PANE_CLASS = 'flex flex-col gap-2 outline-none';

export const FMX_VIZ_TABS_CLASS = 'gap-0';

export const FMX_VIZ_TAB_CLASS = [
  'h-6 rounded-[6px] px-2 text-[10.5px] font-semibold text-text-muted',
  'data-active:bg-surface-2 data-active:text-foreground',
].join(' ');

export const FMX_VIZ_STRIP_CLASS = 'flex flex-col gap-1';

export const FMX_VIZ_STRIP_ROW_CLASS = 'flex min-w-0 flex-wrap items-center gap-1.5';

export const FMX_VIZ_STRIP_LABEL_CLASS = [
  'w-12 shrink-0 text-[9.5px] font-bold uppercase tracking-[0.08em] text-text-muted',
].join(' ');

export const FMX_VIZ_CELL_CLASS = 'flex flex-col items-center gap-px px-1.5 py-0.5 text-[9.5px]';

export const FMX_VIZ_CELL_SIZE_CLASS = 'font-bold text-text-subtle';

export const FMX_VIZ_FLOW_SHELL_CLASS = [
  'min-w-0 overflow-hidden rounded-[8px] border border-border bg-surface-2/40',
].join(' ');

export const FMX_VIZ_NODE_CLASS = [
  'flex min-w-[104px] flex-col gap-px rounded-[7px] border px-2 py-1',
  'bg-surface text-start shadow-none',
].join(' ');

export const FMX_VIZ_NODE_LABEL_CLASS = 'text-[9px] font-bold uppercase tracking-[0.06em]';

export const FMX_VIZ_NODE_CODE_CLASS = `${MONO} text-[10.5px] font-semibold`;

export const FMX_VIZ_NOTE_CLASS = 'm-0 text-[10.5px] leading-[1.45] text-text-subtle';

export const FMX_VIZ_SKELETON_CLASS = 'h-[148px] w-full rounded-[10px] bg-surface-2';

const VIZ_NODE_TONES: Record<string, string> = {
  accent:
    'border-[color-mix(in_srgb,var(--accent)_55%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))]',
  plain: 'border-border bg-surface',
  muted: 'border-border bg-surface-2',
  danger:
    'border-[color-mix(in_srgb,var(--destructive)_55%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_12%,var(--surface))]',
};

const VIZ_CODE_TONES: Record<string, string> = {
  accent: 'text-accent',
  plain: 'text-foreground',
  muted: 'text-text-muted',
  danger: 'text-destructive',
};

const VIZ_STROKES: Record<string, string> = {
  accent: 'var(--color-accent)',
  plain: 'var(--color-border)',
  muted: 'var(--color-text-muted)',
  danger: 'var(--color-destructive)',
};

/** Border + fill for one explainer node; a ghost box is also dashed. */
export function fmxVizNodeTone(tone: string, ghost = false) {
  const skin = VIZ_NODE_TONES[tone] ?? VIZ_NODE_TONES.plain;
  return ghost ? `${skin} border-dashed` : skin;
}

export function fmxVizCodeTone(tone: string) {
  return VIZ_CODE_TONES[tone] ?? VIZ_CODE_TONES.plain;
}

/** React Flow draws with inline styles, so edges take the CSS variable itself. */
export function fmxVizStroke(tone: string) {
  return VIZ_STROKES[tone] ?? VIZ_STROKES.muted;
}

/* ── Live concept visualizers ──────────────────────────────────────────────
 * The rail buttons that script a demonstration, and the annotations the stage
 * paints while that demonstration plays: a hole-split chip, a two-segment size
 * bar on the split row, a hop counter and the label rewrite flash.
 */

export const FMX_DEMO_BLOCK_CLASS = [
  'flex min-w-0 flex-col gap-1.5 rounded-[10px] border border-border bg-surface-2 p-2.5',
].join(' ');

export const FMX_DEMO_ACTION_CLASS = 'w-full justify-start gap-1.5';

export const FMX_DEMO_HINT_CLASS = 'm-0 text-[10px] leading-[1.35] text-text-subtle';

export const FMX_SPLIT_CALLOUT_CLASS = [
  'h-auto gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-normal',
  'border-[var(--fmx-violet)] bg-[var(--fmx-violet-soft)] text-[var(--fmx-violet)]',
].join(' ');

export const FMX_SPLIT_BAR_CLASS = [
  'mt-1 flex h-[5px] w-full min-w-[46px] overflow-hidden rounded-[3px] bg-surface-2',
].join(' ');

export const FMX_SPLIT_SEG_RECORD_CLASS =
  'block h-full bg-[color-mix(in_srgb,var(--fmx-sage)_70%,var(--surface))]';

export const FMX_SPLIT_SEG_HOLE_CLASS = 'block h-full bg-[var(--fmx-coral)]';

export const FMX_SPLIT_SEG_PAD_CLASS = 'block h-full bg-[var(--fmx-violet)]';

/** Rings the AVAIL chain summary while an external split just added a hole. */
export const FMX_AVAIL_SPLIT_RING_CLASS =
  '[box-shadow:0_0_0_2px_color-mix(in_srgb,var(--fmx-coral)_55%,transparent)]';

/** Full-width badge row under a card title, so long chips cannot squeeze it. */
export const FMX_CARD_BADGE_ROW_CLASS = 'col-span-2 flex flex-wrap items-center gap-1.5';

export const FMX_HOP_BADGE_CLASS = [
  'h-5 gap-1 rounded-full px-1.5 text-[9.5px] font-bold',
  'border-[var(--fmx-cobalt)] text-[var(--fmx-cobalt)]',
].join(' ');

export const FMX_REWRITE_TAG_CLASS = [
  'ms-1 rounded-[4px] bg-[var(--fmx-coral-soft)] px-1 text-[9.5px] font-bold',
  'text-[var(--fmx-coral)]',
].join(' ');

export const FMX_EDIT_CHIP_CLASS = [
  'h-5 gap-1 rounded-full px-1.5 text-[9.5px] font-bold',
  'border-[var(--fmx-sage)] text-[var(--fmx-sage)]',
].join(' ');
