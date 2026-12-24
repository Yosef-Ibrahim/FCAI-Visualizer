// Full literal Tailwind strings for the Computer Organization feature. Tailwind
// only scans complete class strings, so every entry stays whole here.

export const CO_PAGE_CLASS = 'flex flex-col gap-4 p-4 max-[639px]:gap-3 max-[639px]:p-2.5';

// Below 1024px the chips stay on one line and scroll sideways with snap points,
// so a nine-item strip costs one chip of height instead of three rows.
export const CO_TABS_CLASS = [
  'relative flex min-w-0 gap-2',
  'max-[1023px]:flex-nowrap max-[1023px]:snap-x max-[1023px]:snap-mandatory',
  'max-[1023px]:overflow-x-auto max-[1023px]:overscroll-x-contain max-[1023px]:pb-1',
  'max-[1023px]:[scrollbar-width:none] max-[1023px]:[&::-webkit-scrollbar]:hidden',
  'min-[1024px]:flex-wrap',
].join(' ');

export const CO_TAB_CLASS = [
  'rounded-lg border border-border bg-surface px-3 py-2 text-[13px] font-semibold text-text-subtle',
  'hover:border-accent hover:text-foreground',
  'aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink',
  'max-[1023px]:shrink-0 max-[1023px]:snap-start',
].join(' ');

export const CO_HERO_BODY_CLASS = [
  'mx-auto flex w-full max-w-[1400px] flex-col gap-4 p-4',
  'max-[639px]:gap-0 max-[639px]:p-0',
].join(' ');

export const CO_STAGE_CLASS =
  'flex min-w-0 flex-col gap-3 rounded-[16px] border border-border bg-surface p-[14px] max-[639px]:p-2.5';

export const CO_STAGE_TOP_CLASS = 'flex flex-wrap items-center justify-between gap-2';

export const CO_SECTION_CLASS =
  'text-[11px] font-bold uppercase tracking-[0.12em] text-text-subtle';

export const CO_NARRATION_CLASS = 'm-0 min-h-5 text-[13px] leading-[1.5] text-foreground';

export const CO_RAIL_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-[12px] border border-border bg-surface p-2';

export const CO_RAIL_ITEM_CLASS = [
  'w-full rounded-md px-2 py-1.5 text-start text-[12px] text-text-subtle',
  'hover:bg-muted hover:text-foreground',
  'aria-current:bg-accent aria-current:text-accent-ink aria-current:font-semibold',
].join(' ');

export const CO_WIRE_ACTIVE_CLASS = 'stroke-accent';
export const CO_WIRE_IDLE_CLASS = 'stroke-diagram-idle';
export const CO_NODE_ACTIVE_CLASS = 'fill-surface stroke-accent';
export const CO_NODE_IDLE_CLASS = 'fill-surface stroke-diagram-idle';
export const CO_NODE_SELECTED_CLASS = 'fill-surface stroke-accent';
export const CO_NODE_SELECTED_HALO_CLASS = 'fill-none stroke-accent';
export const CO_COMPONENT_HIT_CLASS = 'cursor-pointer outline-none';
export const CO_VALUE_CHIP_CLASS = 'fill-surface stroke-accent';
export const CO_LABEL_ACTIVE_CLASS = 'fill-foreground';
export const CO_LABEL_IDLE_CLASS = 'fill-text-subtle';

export const CO_INFO_GRID_CLASS = 'grid grid-cols-1 gap-3 lg:grid-cols-2';
export const CO_PANEL_CLASS =
  'flex min-w-0 flex-col gap-2 rounded-[12px] border border-border bg-background/60 p-3';
export const CO_PANEL_HEAD_CLASS = 'flex items-start justify-between gap-2';
export const CO_PANEL_TITLE_CLASS = 'm-0 text-[14px] font-bold text-foreground';
export const CO_PANEL_TEXT_CLASS = 'm-0 text-[12.5px] leading-[1.6] text-text-subtle';
export const CO_CLEAR_CLASS = [
  'shrink-0 rounded-md border border-border px-2 py-1 text-[11px] font-semibold text-text-subtle',
  'hover:border-accent hover:text-foreground',
].join(' ');
export const CO_CHIP_LIST_CLASS = 'm-0 flex list-none flex-wrap gap-1.5 p-0';
export const CO_CHIP_ON_CLASS =
  'rounded-md border border-accent bg-accent/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground';
export const CO_CHIP_OFF_CLASS =
  'rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-text-subtle';
export const CO_SIGNAL_TABLE_CLASS = 'w-full min-w-[460px] border-collapse text-[12px]';
export const CO_SIGNAL_HEAD_CLASS =
  'border border-border px-2 py-1 text-start text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle';
export const CO_SIGNAL_NAME_CLASS =
  'border border-border px-2 py-1 text-start font-mono font-semibold text-foreground';
export const CO_SIGNAL_VALUE_CLASS =
  'border border-border px-2 py-1 text-center font-mono font-bold text-foreground';
export const CO_SIGNAL_WHAT_CLASS = 'border border-border px-2 py-1 text-start leading-[1.5] text-text-subtle';
export const CO_SIGNAL_ROW_ON_CLASS = 'bg-accent/10';
export const CO_SIGNAL_ROW_OFF_CLASS = '';

export const CO_ELEMENT_GRID_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3';
export const CO_ELEMENT_CARD_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-background/60 p-2.5';
export const CO_ELEMENT_HEAD_CLASS = 'flex flex-wrap items-center justify-between gap-1.5';
export const CO_ELEMENT_NAME_CLASS = 'font-mono text-[12px] font-semibold text-foreground';
export const CO_BADGE_COMBO_CLASS =
  'rounded-md border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-subtle';
export const CO_BADGE_STATE_CLASS =
  'rounded-md border border-accent bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground';
export const CO_ELEMENT_TEXT_CLASS = 'm-0 text-[12px] leading-[1.5] text-text-subtle';

export const CO_STAGE_TRACK_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-5';
export const CO_STAGE_CARD_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-background/60 p-2';
export const CO_STAGE_CARD_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-lg border border-accent bg-accent/10 p-2';
export const CO_STAGE_CODE_CLASS = 'font-mono text-[12px] font-bold text-foreground';
export const CO_STAGE_NAME_CLASS = 'text-[12px] font-semibold leading-[1.4] text-foreground';
export const CO_REG_GRID_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4';
export const CO_REG_CARD_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-background/60 p-2';
export const CO_REG_CARD_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-accent bg-accent/10 p-2';
export const CO_REG_TITLE_CLASS = 'font-mono text-[11px] font-bold text-foreground';
export const CO_REG_TEXT_CLASS = 'font-mono text-[11px] leading-[1.4] text-text-subtle';

export const CO_SCHEME_GRID_CLASS = 'grid grid-cols-1 gap-2 lg:grid-cols-2';
export const CO_PREDICTOR_GRID_CLASS = 'grid grid-cols-1 gap-3 lg:grid-cols-2';
export const CO_STATE_ROW_CLASS = 'flex flex-wrap items-center gap-1.5';
export const CO_STATE_BOX_CLASS =
  'flex min-w-0 flex-col gap-0.5 rounded-md border border-border bg-background/60 px-2 py-1 text-[11px] text-text-subtle';
export const CO_STATE_BOX_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-0.5 rounded-md border border-accent bg-accent/15 px-2 py-1 text-[11px] font-semibold text-foreground';
export const CO_STATE_CODE_CLASS = 'font-mono text-[10px] text-text-subtle';
export const CO_OUTCOME_ROW_CLASS = 'flex flex-wrap gap-1.5';
export const CO_OUTCOME_CHIP_CLASS =
  'rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-text-subtle';
export const CO_OUTCOME_CHIP_ACTIVE_CLASS =
  'rounded-md border border-accent bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-ink';
export const CO_ACCURACY_CLASS = 'font-mono text-[15px] font-bold text-foreground';

export const CO_TABLE_CLASS =
  'w-full min-w-[520px] border-collapse text-[12px] tabular-nums';

export const CO_CELL_CLASS = 'border border-border px-2 py-1 text-center';
export const CO_CELL_STAGE_CLASS = 'border border-border bg-accent/15 px-2 py-1 text-center font-semibold text-foreground';
export const CO_CELL_BUBBLE_CLASS = 'border border-border bg-muted px-2 py-1 text-center text-text-subtle';

export const CO_STAT_CLASS =
  'flex min-w-0 flex-col gap-0.5 rounded-lg border border-border bg-background/60 px-3 py-2';
export const CO_STAT_LABEL_CLASS = 'text-[11px] uppercase tracking-[0.06em] text-text-subtle';
export const CO_STAT_VALUE_CLASS = 'font-mono text-[15px] font-bold text-foreground';

export const CO_STAT_GRID_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-3';

export const CO_TECH_GRID_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4';
export const CO_TECH_CARD_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-background/60 p-2.5';
export const CO_TECH_CARD_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-accent bg-accent/10 p-2.5';
export const CO_TECH_ROW_CLASS = 'flex flex-wrap items-baseline justify-between gap-1 text-[11px]';
export const CO_TECH_VALUE_CLASS = 'font-mono text-[11px] font-semibold text-foreground';
export const CO_TECH_CHART_CLASS = 'flex min-w-0 flex-col gap-1.5';
export const CO_TECH_CHART_ROW_CLASS = 'flex items-center gap-2';
export const CO_TECH_CHART_LABEL_CLASS =
  'w-24 shrink-0 text-[11px] font-semibold text-text-subtle';
export const CO_TECH_TRACK_CLASS = 'relative h-3 min-w-0 flex-1 rounded-full bg-muted';
export const CO_TECH_BAR_ACTIVE_CLASS = 'absolute top-0 h-3 rounded-full bg-accent';
export const CO_TECH_BAR_IDLE_CLASS = 'absolute top-0 h-3 rounded-full bg-accent/25';
export const CO_TECH_AXIS_CLASS =
  'relative ml-[6.5rem] h-4 font-mono text-[10px] text-text-subtle';
export const CO_TECH_TICK_CLASS = 'absolute top-0';
export const CO_FORMULA_CLASS = 'font-mono text-[11px] text-foreground';
export const CO_ROTATION_ROW_CLASS = 'grid grid-cols-1 gap-2 sm:grid-cols-3';
export const CO_TRACE_ROW_CLASS = 'flex flex-wrap items-center gap-1.5';

// ── Datapath frame ──────────────────────────────────────────────────────────
// The drawing keeps its intrinsic size, so its labels never shrink below the
// size they were set at; the frame scrolls instead and says so.
export const CO_DATAPATH_SCROLL_CLASS =
  'relative min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]';
export const CO_DATAPATH_HINT_CLASS =
  'flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-text-subtle';
export const CO_DATAPATH_FADE_CLASS =
  'pointer-events-none absolute inset-y-0 w-10 from-surface to-transparent';

// ── Tables that stack on a phone ────────────────────────────────────────────
export const CO_STACK_LIST_CLASS = 'flex min-w-0 flex-col gap-1.5';
export const CO_STACK_CARD_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-background/60 p-2';
export const CO_STACK_CARD_MUTED_CLASS =
  'flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-muted/60 p-2';
export const CO_STACK_HEAD_CLASS = 'flex flex-wrap items-baseline justify-between gap-1.5';
export const CO_STACK_TITLE_CLASS = 'font-mono text-[12px] font-semibold text-foreground';
export const CO_CYCLE_LIST_CLASS = 'flex flex-wrap items-center gap-1';
export const CO_CYCLE_CLASS =
  'rounded border border-border px-1.5 py-0.5 font-mono text-[11px] text-text-subtle';
export const CO_CYCLE_ON_CLASS =
  'rounded border border-accent bg-accent/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground';

// ── Side-by-side comparison ─────────────────────────────────────────────────
export const CO_COMPARE_TRACK_CLASS = 'relative h-6 min-w-0 w-full rounded-md bg-muted';
export const CO_COMPARE_BAR_SINGLE_CLASS = 'absolute inset-y-0 start-0 rounded-md bg-accent/35';
export const CO_COMPARE_BAR_PIPE_CLASS = 'absolute inset-y-0 start-0 rounded-md bg-accent';
export const CO_COMPARE_ROW_CLASS = 'grid min-w-0 grid-cols-[7rem_1fr] items-center gap-2';
export const CO_COMPARE_LABEL_CLASS =
  'text-[11px] font-bold uppercase tracking-[0.06em] text-text-subtle';
export const CO_COMPARE_VALUE_CLASS =
  'absolute inset-y-0 flex items-center px-2 font-mono text-[11px] font-semibold text-foreground';
