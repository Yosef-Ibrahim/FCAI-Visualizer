// Literal Tailwind class strings for the Computer Organization lessons. Tailwind
// only scans complete class strings, so every entry stays whole here. Colours
// come from semantic tokens only, so light and dark themes both work.

export const LESSON_SCENE_CLASS = 'flex min-w-0 flex-col gap-3';
export const LESSON_SCENE_SCROLL_CLASS = 'min-w-0 overflow-x-auto';
export const LESSON_SVG_CLASS = 'mx-auto block h-auto w-full [direction:ltr]';
export const LESSON_SCENE_TITLE_CLASS = 'm-0 text-[13px] font-bold text-foreground';
export const LESSON_SCENE_NOTE_CLASS = 'm-0 text-[12px] leading-[1.6] text-text-subtle';

export const LESSON_CARD_CLASS =
  'flex min-w-0 flex-col gap-2 rounded-[12px] border border-border bg-background/60 p-3';
export const LESSON_CARD_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-2 rounded-[12px] border border-accent bg-accent/10 p-3';
export const LESSON_CARD_TITLE_CLASS =
  'm-0 text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle';

export const LESSON_BIT_STRIP_CLASS = 'flex min-w-0 flex-wrap gap-0.5';
export const LESSON_BIT_CLASS =
  'flex h-7 min-w-5 shrink-0 items-center justify-center rounded-sm border border-border bg-background/60 px-1 font-mono text-[11px] text-text-subtle';
export const LESSON_BIT_ACTIVE_CLASS =
  'flex h-7 min-w-5 shrink-0 items-center justify-center rounded-sm border border-accent bg-accent/15 px-1 font-mono text-[11px] font-bold text-foreground';

export const LESSON_FIELD_ROW_CLASS = 'flex min-w-[540px] items-stretch gap-1 [direction:ltr]';
export const LESSON_FIELD_CLASS =
  'flex min-w-0 flex-col items-center gap-1 rounded-md border border-border bg-background/60 px-1 py-1.5';
export const LESSON_FIELD_ACTIVE_CLASS =
  'flex min-w-0 flex-col items-center gap-1 rounded-md border border-accent bg-accent/10 px-1 py-1.5';
export const LESSON_FIELD_BITS_CLASS =
  'max-w-full break-all text-center font-mono text-[11px] tracking-[0.08em] text-foreground';
export const LESSON_FIELD_NAME_CLASS = 'font-mono text-[11px] font-bold text-foreground';
export const LESSON_FIELD_RANGE_CLASS = 'font-mono text-[10px] text-text-subtle';
export const LESSON_FIELD_VALUE_CLASS = 'font-mono text-[10px] text-text-subtle';

export const LESSON_LINE_CLASS =
  'grid grid-cols-[3.4rem_1.4rem_4.5rem_minmax(0,1fr)] items-center gap-1 rounded-md border border-border bg-background/60 px-1.5 py-1 font-mono text-[11px] text-text-subtle';
export const LESSON_LINE_ACTIVE_CLASS =
  'grid grid-cols-[3.4rem_1.4rem_4.5rem_minmax(0,1fr)] items-center gap-1 rounded-md border border-accent bg-accent/10 px-1.5 py-1 font-mono text-[11px] text-foreground';

export const LESSON_BADGE_ON_CLASS =
  'rounded-md border border-accent bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-foreground';
export const LESSON_BADGE_OFF_CLASS =
  'rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-text-subtle';

export const LESSON_TABLE_CLASS =
  'w-full min-w-[460px] border-collapse font-mono text-[11px] tabular-nums';
export const LESSON_TABLE_HEAD_CLASS =
  'border border-border px-2 py-1 text-start text-[10px] font-bold uppercase tracking-[0.06em] text-text-subtle';
export const LESSON_TABLE_CELL_CLASS =
  'border border-border px-2 py-1 text-center text-text-foreground';
export const LESSON_TABLE_CELL_ACTIVE_CLASS =
  'border border-accent bg-accent/10 px-2 py-1 text-center font-semibold text-foreground';

export const LESSON_MONO_CLASS = 'font-mono text-[12px] text-foreground [direction:ltr]';
export const LESSON_MONO_STRONG_CLASS =
  'font-mono text-[13px] font-bold text-foreground [direction:ltr]';

export const LESSON_VIDEO_LINK_CLASS = [
  'inline-flex w-fit items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5',
  'text-[12px] font-semibold text-link hover:border-accent hover:underline',
  'focus-visible:ring-2 focus-visible:ring-ring',
].join(' ');
export const LESSON_CODE_BUTTON_CLASS = [
  'inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5',
  'text-[12px] font-semibold text-text-subtle hover:border-accent hover:text-foreground',
  'focus-visible:ring-2 focus-visible:ring-ring',
].join(' ');

export const LESSON_DETAIL_LIST_CLASS = 'm-0 flex list-none flex-col gap-1 p-0';
export const LESSON_DETAIL_ROW_CLASS = 'flex items-baseline justify-between gap-2 text-[12px]';
export const LESSON_DETAIL_LABEL_CLASS = 'shrink-0 text-text-subtle';
export const LESSON_DETAIL_VALUE_CLASS =
  'min-w-0 text-end font-mono font-semibold text-foreground [direction:ltr] [overflow-wrap:anywhere]';

export const LESSON_DETAIL_TITLE_CLASS = 'm-0 text-[14px] font-bold text-foreground';
export const LESSON_RAIL_TITLE_CLASS =
  'm-0 text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle';
export const LESSON_STEP_BUTTON_CLASS = [
  'flex w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-start text-[12px] text-text-subtle',
  'hover:bg-muted hover:text-foreground',
  'aria-current:bg-accent aria-current:font-semibold aria-current:text-accent-ink',
].join(' ');
export const LESSON_STEP_NUMBER_CLASS = 'shrink-0 font-mono text-[11px]';
export const LESSON_STEP_TEXT_CLASS = '[overflow-wrap:anywhere]';

export const LESSON_CELL_GRID_CLASS = 'flex min-w-0 flex-wrap gap-1 [direction:ltr]';
export const LESSON_MEMORY_CELL_CLASS =
  'flex w-[74px] shrink-0 flex-col items-center gap-0.5 rounded-md border border-border bg-background/60 px-1 py-1.5';
export const LESSON_MEMORY_CELL_ACTIVE_CLASS =
  'flex w-[74px] shrink-0 flex-col items-center gap-0.5 rounded-md border border-accent bg-accent/10 px-1 py-1.5';
export const LESSON_MEMORY_CELL_PAD_CLASS =
  'flex w-[74px] shrink-0 flex-col items-center gap-0.5 rounded-md border border-dashed border-border bg-muted px-1 py-1.5';
export const LESSON_CELL_ADDRESS_CLASS = 'font-mono text-[10px] text-text-subtle';
export const LESSON_CELL_BYTE_CLASS = 'font-mono text-[13px] font-bold text-foreground';
export const LESSON_CELL_LABEL_CLASS = 'max-w-full truncate text-[10px] text-text-subtle';

export const LESSON_FORMULA_CLASS = 'm-0 font-mono text-[12px] text-foreground [direction:ltr]';

export const LESSON_GRID_TWO_CLASS = 'grid min-w-0 gap-3 md:grid-cols-2';
export const LESSON_GRID_THREE_CLASS = 'grid min-w-0 gap-3 lg:grid-cols-3';
export const LESSON_STAT_GRID_CLASS = 'grid grid-cols-2 gap-2 sm:grid-cols-4';

export const LESSON_CONTROLS_CLASS =
  'flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] border border-border bg-background/60 px-2.5 py-2';
export const LESSON_TOGGLE_CLASS = [
  'rounded-md border border-border bg-background/60 px-2 py-1 font-mono text-[11px] text-text-subtle',
  'hover:border-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
].join(' ');
export const LESSON_TOGGLE_ON_CLASS = [
  'rounded-md border border-accent bg-accent/15 px-2 py-1 font-mono text-[11px] font-bold text-foreground',
  'focus-visible:ring-2 focus-visible:ring-ring',
].join(' ');

export const LESSON_WAY_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-background/60 px-2 py-1.5';
export const LESSON_WAY_ACTIVE_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-accent bg-accent/10 px-2 py-1.5';
export const LESSON_WAY_LRU_CLASS =
  'flex min-w-0 flex-col gap-1.5 rounded-lg border border-destructive bg-destructive/10 px-2 py-1.5';
export const LESSON_WORD_CLASS =
  'rounded-sm border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-text-subtle';
export const LESSON_WORD_ACTIVE_CLASS =
  'rounded-sm border border-accent bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground';
export const LESSON_BADGE_MISS_CLASS =
  'rounded-md border border-destructive bg-destructive/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-destructive';
export const LESSON_FIELD_TAG_CLASS =
  'flex min-w-0 flex-col items-center gap-1 rounded-md border border-accent bg-accent/15 px-1 py-1.5';
export const LESSON_FIELD_INDEX_CLASS =
  'flex min-w-0 flex-col items-center gap-1 rounded-md border border-foreground/40 bg-muted px-1 py-1.5';
export const LESSON_FIELD_OFFSET_CLASS =
  'flex min-w-0 flex-col items-center gap-1 rounded-md border border-dashed border-accent bg-background/60 px-1 py-1.5';
export const LESSON_STRIP_CELL_CLASS = 'h-3.5 w-[5px] shrink-0 rounded-[1px] border border-border bg-background/60';
export const LESSON_STRIP_CPU_CLASS = 'h-3.5 w-[5px] shrink-0 rounded-[1px] border border-accent bg-accent';
export const LESSON_STRIP_STALL_CLASS =
  'h-3.5 w-[5px] shrink-0 rounded-[1px] border border-destructive/40 bg-destructive/25';
export const LESSON_BAR_TRACK_CLASS =
  'relative h-4 min-w-0 flex-1 overflow-hidden rounded-sm border border-border bg-background/60';
export const LESSON_BAR_FILL_CLASS = 'h-full bg-muted-foreground/40';
export const LESSON_BAR_FILL_ACTIVE_CLASS = 'h-full bg-accent';
export const LESSON_LEVEL_CLASS =
  'flex items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-3 py-2';
export const LESSON_TRACE_CHIP_CLASS =
  'flex h-9 shrink-0 flex-col items-center justify-center rounded-sm border border-border bg-background/60 px-1.5 font-mono text-[10px] text-text-subtle';
export const LESSON_TRACE_CHIP_ACTIVE_CLASS =
  'flex h-9 shrink-0 flex-col items-center justify-center rounded-sm border border-accent bg-accent/15 px-1.5 font-mono text-[10px] font-bold text-foreground';
export const LESSON_RESULT_MISS_CLASS = 'text-destructive';
export const LESSON_RESULT_HIT_CLASS = 'text-success';

export const LESSON_DRAM_GRID_CLASS = 'grid w-fit grid-cols-8 gap-1 [direction:ltr]';
export const LESSON_DRAM_CELL_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-sm border border-border bg-background/60 font-mono text-[10px] text-text-subtle';
export const LESSON_DRAM_CELL_OPEN_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-sm border border-border bg-accent/10 font-mono text-[10px] text-foreground';
export const LESSON_DRAM_CELL_ACTIVE_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-sm border border-accent bg-accent font-mono text-[10px] font-bold text-accent-ink';
