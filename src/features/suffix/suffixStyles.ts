// Class strings for the suffix suite (trie, tree, array).
//
// Utilities only: the feature CSS block is gone, so every value here is either a
// semantic token (`bg-surface`, `text-muted-foreground`) or an arbitrary value
// that names the exact custom property (`var(--accent3)`, `var(--shadow-sm)`).
// States that own the same property are exclusive strings: base strings never
// repeat a declaration a state also sets, because same-property utilities do not
// follow class-string order.

const MONO = '[font-family:var(--font-mono)]';

/* ── Page shell ───────────────────────────────────────────────────────────── */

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
  'grid-cols-[300px_minmax(200px,1fr)_8px_minmax(280px,min(720px,var(--suffix-code-width,360px),calc(100%_-_508px)))]',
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
  'dark:placeholder:text-text-subtle dark:placeholder:opacity-100',
  'focus-visible:outline-2 focus-visible:outline-offset-1',
  'focus-visible:outline-[color-mix(in_srgb,var(--accent)_28%,transparent)]',
  'focus-visible:border-[var(--accent)]',
].join(' ');

export const INPUT_CLASS = `${INPUT_BASE} border-border`;
export const INPUT_ERROR_CLASS = `${INPUT_BASE} border-[var(--accent2)]`;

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
  'is-active:hover:border-[var(--accent)]',
  'is-active:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'is-active:hover:text-accent-ink',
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
  // The retired dark refinement recoloured the primary button on hover.
  'dark:hover:border-[var(--focus-ring)] dark:hover:bg-[var(--accent-hover)]',
].join(' ');

// The wide "back to build" action is a full-width 12px button.
export const BTN_WIDE_CLASS = `${BTN_BASE} ${BTN_TONE} w-full text-[12px]`;

// The code drawer toggle keeps the button chrome but sizes to its label.
export const CODE_TOGGLE_CLASS = `${BTN_BASE} ${BTN_TONE} w-auto shrink-0 text-[12px]`;

export const TOGGLE_BTN_CLASS = [
  'inline-flex min-h-9 w-full cursor-pointer items-center justify-between gap-2',
  'rounded-[8px] border border-border bg-surface-2 px-2.5 py-1.5',
  'text-start text-[12px] font-semibold text-foreground',
  'is-active:border-[var(--accent)] is-active:bg-[var(--accent)] is-active:text-accent-ink',
  'is-active:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'is-active:hover:text-accent-ink',
].join(' ');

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

const STAT_BASE = [
  'inline-flex items-baseline gap-[5px]',
  '[&>strong]:text-[13px] [&>strong]:font-bold',
  '[&>strong]:[font-family:var(--font-mono)]',
].join(' ');

export const STAT_CLASS = `${STAT_BASE} [&>strong]:text-foreground`;
export const STAT_HIGHLIGHT_CLASS = `${STAT_BASE} [&>strong]:text-[var(--accent3)]`;

export const SWITCHER_GROUP_CLASS = 'flex flex-wrap items-center gap-x-2.5 gap-y-1.5';

export const SPACE_PILL_CLASS = [
  'rounded-[999px] border border-border bg-surface-2 px-2 py-[3px]',
  'text-[11px] whitespace-nowrap text-muted-foreground',
  'max-[480px]:whitespace-normal max-[480px]:leading-[1.35]',
  MONO,
].join(' ');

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
  'hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'hover:text-accent-ink',
].join(' ');

export const VIEWPORT_SHELL_CLASS = [
  'flex min-h-0 min-w-0 flex-1 flex-col',
  'max-[900px]:min-h-[340px]',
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
  leaf: `${DOT_CLASS} bg-[var(--accent2)]`,
};

/* ── Trie / tree scenes ───────────────────────────────────────────────────── */

const EDGE_BASE = [
  '[fill:none]',
  'transition-[stroke,stroke-width] duration-[180ms]',
].join(' ');

const EDGE_STATES = {
  idle: 'stroke-[color-mix(in_srgb,var(--text-muted)_45%,var(--border))] [stroke-width:1.75px]',
  active: 'stroke-[var(--accent)] [stroke-width:2.6px]',
  created: 'stroke-[var(--accent4)] [stroke-width:2.6px]',
  match: 'stroke-[var(--accent3)] [stroke-width:2.8px]',
};

export const EDGE_CLASSES = Object.fromEntries(
  Object.entries(EDGE_STATES).map(([state, value]) => [state, `${EDGE_BASE} ${value}`]),
);

const TRIE_REST = [
  '[&>circle]:transition-[fill,stroke] [&>circle]:duration-[180ms]',
  '[&>text]:fill-[var(--text)] [&>text]:text-[13px] [&>text]:font-bold',
  '[&>text]:[font-family:var(--font-mono)] [&>text]:[text-anchor:middle]',
  '[&>text]:[dominant-baseline:central]',
].join(' ');

// Circle paint lives only in the state strings: a base string that also set
// `fill`/`stroke` would win or lose by Tailwind's emit order, not by state.
const TRIE_STATES = {
  plain: [
    '[&>circle]:fill-[var(--surface)]',
    '[&>circle]:stroke-[color-mix(in_srgb,var(--text-muted)_55%,var(--border))]',
    '[&>circle]:[stroke-width:1.75px]',
  ].join(' '),
  root: [
    '[&>circle]:fill-[var(--surface2)] [&>circle]:stroke-[var(--accent)]',
    '[&>circle]:[stroke-width:2px]',
  ].join(' '),
  active: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent)] [&>circle]:[stroke-width:2.3px]',
  ].join(' '),
  created: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent4)_20%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent4)] [&>circle]:[stroke-width:2.5px]',
  ].join(' '),
  match: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent3)_18%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent3)] [&>circle]:[stroke-width:2.5px]',
  ].join(' '),
};

export function trieNodeClass(state: string): string {
  return `${TRIE_REST} ${(TRIE_STATES as Record<string, string>)[state] ?? TRIE_STATES.plain}`;
}

export const TRIE_LEAF_CLASS = '[&>circle]:[stroke-dasharray:3_2]';

const BADGE_STATES = {
  idle: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent2)_14%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent2)] [&>rect]:[stroke-width:1.25px]',
    '[&>text]:fill-[var(--accent2)]',
  ].join(' '),
  match: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent3)_18%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent3)] [&>rect]:[stroke-width:1.25px]',
    '[&>text]:fill-[var(--accent3)]',
  ].join(' '),
};

const TRIE_BADGE_REST = [
  '[&>text]:text-[11px] [&>text]:font-bold',
  '[&>text]:[font-family:var(--font-mono)] [&>text]:[text-anchor:middle]',
  '[&>text]:[dominant-baseline:central]',
].join(' ');

export function trieBadgeClass(state: string): string {
  return `${TRIE_BADGE_REST} ${(BADGE_STATES as Record<string, string>)[state] ?? BADGE_STATES.idle}`;
}

const PILL_STATES = {
  idle: [
    '[&>rect]:fill-[var(--surface)] [&>rect]:stroke-[var(--border)]',
    '[&>text]:fill-[var(--text)]',
  ].join(' '),
  active: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent)_13%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent)]',
    '[&>text]:fill-[var(--accent)]',
  ].join(' '),
  created: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent4)_16%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent4)]',
    '[&>text]:fill-[var(--accent4)]',
  ].join(' '),
  match: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent3)]',
    '[&>text]:fill-[var(--accent3)]',
  ].join(' '),
};

const EDGE_PILL_REST = [
  '[&>rect]:[stroke-width:1.25px]',
  '[&>text]:text-[12px] [&>text]:font-bold',
  '[&>text]:[font-family:var(--font-mono)] [&>text]:[text-anchor:middle]',
  '[&>text]:[dominant-baseline:central]',
].join(' ');

export function edgePillClass(state: string): string {
  return `${EDGE_PILL_REST} ${(PILL_STATES as Record<string, string>)[state] ?? PILL_STATES.idle}`;
}

const TREE_DOT_PAINT = {
  plain: [
    '[&>circle]:fill-[var(--surface2)] [&>circle]:stroke-[var(--text-muted)]',
  ].join(' '),
  active: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent)_22%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent)]',
  ].join(' '),
  split: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent4)_24%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent4)]',
  ].join(' '),
  match: [
    '[&>circle]:fill-[color-mix(in_srgb,var(--accent3)_22%,var(--surface))]',
    '[&>circle]:stroke-[var(--accent3)]',
  ].join(' '),
};

const TREE_DOT_ROOT_PAINT = [
  '[&>circle]:fill-[var(--surface)] [&>circle]:stroke-[var(--accent)]',
].join(' ');

const TREE_DOT_REST = [
  '[&>text]:fill-[var(--text)] [&>text]:text-[12px] [&>text]:font-bold',
  '[&>text]:[font-family:var(--font-mono)] [&>text]:[text-anchor:middle]',
  '[&>text]:[dominant-baseline:central]',
].join(' ');

// `root` and the transient states coexist: the root keeps its 2.2 stroke and its
// own paint only while idle, otherwise the state paint wins (legacy layering).
export function treeDotClass(state: string, isRoot = false): string {
  const paint = isRoot && state === 'plain' ? TREE_DOT_ROOT_PAINT : ((TREE_DOT_PAINT as Record<string, string>)[state] ?? TREE_DOT_PAINT.plain);
  const width = isRoot
    ? '[&>circle]:[stroke-width:2.2px]'
    : state === 'split'
      ? '[&>circle]:[stroke-width:2.6px]'
      : '[&>circle]:[stroke-width:2px]';
  return `${TREE_DOT_REST} ${paint} ${width}`;
}

const TREE_LEAF_STATES = {
  idle: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent2)_12%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent2)] [&>rect]:[stroke-width:1.6px]',
  ].join(' '),
  created: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent4)_20%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent4)] [&>rect]:[stroke-width:2.2px]',
  ].join(' '),
  match: [
    '[&>rect]:fill-[color-mix(in_srgb,var(--accent3)_20%,var(--surface))]',
    '[&>rect]:stroke-[var(--accent3)] [&>rect]:[stroke-width:2.2px]',
  ].join(' '),
};

const TREE_LEAF_REST = [
  '[&>text]:fill-[var(--text)] [&>text]:text-[12px] [&>text]:font-bold',
  '[&>text]:[font-family:var(--font-mono)] [&>text]:[text-anchor:middle]',
  '[&>text]:[dominant-baseline:central]',
].join(' ');

export function treeLeafClass(state: string): string {
  return `${TREE_LEAF_REST} ${(TREE_LEAF_STATES as Record<string, string>)[state] ?? TREE_LEAF_STATES.idle}`;
}

/* ── Suffix array ─────────────────────────────────────────────────────────── */

export const SA_STATUS_CLASS = [
  'flex flex-wrap items-center justify-between gap-2 rounded-[10px]',
  'border border-border bg-surface px-3 py-[7px] text-[12px]',
].join(' ');

export const PHASE_PILL_CLASS = [
  'inline-flex items-center gap-1.5 rounded-[999px] px-[9px] py-[2px]',
  'bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))]',
  'text-[11.5px] font-bold text-[var(--accent)]',
].join(' ');

export const KASAI_PILL_CLASS = 'text-[11.5px] text-muted-foreground [font-family:var(--font-mono)]';

export const TABLE_WRAP_CLASS = [
  'min-h-0 flex-1 overflow-auto rounded-[12px] border border-border bg-surface',
].join(' ');

export const TABLE_CLASS = [
  'w-full border-collapse text-[13px]',
  MONO,
  '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-[2]',
  '[&_thead_th]:border-b [&_thead_th]:border-border [&_thead_th]:bg-surface-2',
  '[&_thead_th]:px-3 [&_thead_th]:py-[9px] [&_thead_th]:text-left',
  '[&_thead_th]:text-[12px] [&_thead_th]:font-bold [&_thead_th]:whitespace-nowrap',
  '[&_thead_th]:text-muted-foreground [&_thead_th]:[font-family:var(--font-body)]',
  '[&_tbody_td]:border-b',
  '[&_tbody_td]:[border-bottom-color:color-mix(in_srgb,var(--border)_65%,transparent)]',
  '[&_tbody_td]:px-3 [&_tbody_td]:py-[7px] [&_tbody_td]:align-middle',
  '[&_tbody_td]:whitespace-nowrap',
  '[&_tbody_tr:last-child_td]:border-b-0',
  'max-[480px]:[&_thead_th]:px-2 max-[480px]:[&_thead_th]:py-1.5',
  'max-[480px]:[&_thead_th]:text-[12px]',
  'max-[480px]:[&_tbody_td]:px-2 max-[480px]:[&_tbody_td]:py-1.5',
  'max-[480px]:[&_tbody_td]:text-[12px]',
].join(' ');

const ROW_ACTIVE = 'bg-[color-mix(in_srgb,var(--accent)_11%,var(--surface))]';
const ROW_LCP_PAIR = 'bg-[color-mix(in_srgb,var(--accent4)_11%,var(--surface))]';
const ROW_MATCHED = 'bg-[color-mix(in_srgb,var(--accent3)_14%,var(--surface))]';

export const ROW_CLASSES = {
  idle: '',
  active: ROW_ACTIVE,
  lcpPair: ROW_LCP_PAIR,
  matched: ROW_MATCHED,
};

export const ROW_OUT_OF_WINDOW_CLASS = 'opacity-45';

export const RANK_CELL_CLASS = 'inline-flex items-center gap-1.5';

const PTR_BASE = 'inline-flex items-center rounded-[5px] px-1.5 py-px text-[10.5px] font-bold leading-[1.4]';

export const PTR_CLASSES = {
  lo: `${PTR_BASE} bg-[color-mix(in_srgb,var(--accent4)_22%,var(--surface))] text-[var(--accent4)]`,
  mid: `${PTR_BASE} bg-[color-mix(in_srgb,var(--accent)_20%,var(--surface))] text-[var(--accent)]`,
  hi: `${PTR_BASE} bg-[color-mix(in_srgb,var(--accent2)_18%,var(--surface))] text-[var(--accent2)]`,
};

export const SA_VAL_CLASS = 'font-bold text-foreground';

const LCP_BASE = 'text-muted-foreground';
export const LCP_VAL_CLASS = LCP_BASE;
export const LCP_MAX_CLASS = 'font-bold text-[var(--accent3)]';

export const TEXT_CELL_CLASS = 'tracking-[0.03em]';

const SPAN_BASE = 'rounded-[4px] px-0.5 py-px font-bold text-foreground';

export const PREFIX_LCP_CLASS = `${SPAN_BASE} bg-[color-mix(in_srgb,var(--accent4)_24%,var(--surface))]`;
export const PREFIX_MATCH_CLASS = `${SPAN_BASE} bg-[color-mix(in_srgb,var(--accent3)_26%,var(--surface))]`;
export const SENTINEL_CLASS = 'font-bold text-[var(--accent4)]';
