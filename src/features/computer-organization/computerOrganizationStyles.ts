// Full literal Tailwind strings for the Computer Organization feature. Tailwind
// only scans complete class strings, so every entry stays whole here.

export const CO_PAGE_CLASS = 'flex flex-col gap-4 p-4 max-[639px]:gap-3 max-[639px]:p-2.5';

export const CO_TABS_CLASS = 'flex flex-wrap gap-2';

export const CO_TAB_CLASS = [
  'rounded-lg border border-border bg-surface px-3 py-2 text-[13px] font-semibold text-text-subtle',
  'hover:border-accent hover:text-foreground',
  'aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink',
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
export const CO_WIRE_IDLE_CLASS = 'stroke-border';
export const CO_NODE_ACTIVE_CLASS = 'fill-surface stroke-accent';
export const CO_NODE_IDLE_CLASS = 'fill-surface stroke-border';
export const CO_LABEL_ACTIVE_CLASS = 'fill-foreground';
export const CO_LABEL_IDLE_CLASS = 'fill-text-subtle';

export const CO_TABLE_CLASS =
  'w-full min-w-[520px] border-collapse text-[12px] tabular-nums';

export const CO_CELL_CLASS = 'border border-border px-2 py-1 text-center';
export const CO_CELL_STAGE_CLASS = 'border border-border bg-accent/15 px-2 py-1 text-center font-semibold text-foreground';
export const CO_CELL_BUBBLE_CLASS = 'border border-border bg-muted px-2 py-1 text-center text-text-subtle';

export const CO_STAT_CLASS =
  'flex min-w-0 flex-col gap-0.5 rounded-lg border border-border bg-background/60 px-3 py-2';
export const CO_STAT_LABEL_CLASS = 'text-[11px] uppercase tracking-[0.06em] text-text-subtle';
export const CO_STAT_VALUE_CLASS = 'font-mono text-[15px] font-bold text-foreground';
