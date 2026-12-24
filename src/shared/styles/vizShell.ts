// Shared class strings for the visualizer shells (data structures, graphs,
// hashing). Those three pages used to share `.dsx-page` / `.gx-page` / `.hx-page`
// rules in the stylesheet; the values now live here as complete utility strings.
//
// Every string is a full literal on purpose: Tailwind scans the source text, so a
// class split across fragments never becomes a candidate.

export const VIZ_PAGE_CLASS = [
  'mx-auto flex w-full max-w-[1400px] flex-col gap-4 p-4',
  'max-[639px]:gap-3 max-[639px]:p-2.5',
].join(' ');

export const VIZ_HEADER_CLASS = [
  'flex flex-wrap items-start justify-between gap-4 rounded-[16px] border border-border',
  'bg-surface px-[18px] py-4 max-[639px]:gap-2 max-[639px]:p-2.5',
].join(' ');

// On a phone the hero keeps the title and one line of description; the
// eyebrow is dropped so the stage starts near the top of the screen.
export const VIZ_EYEBROW_CLASS =
  'mx-0 mt-0 mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent max-[639px]:hidden';

export const VIZ_TITLE_CLASS =
  'm-0 leading-[1.15] text-foreground [font-size:clamp(22px,3vw,32px)] max-[639px]:[font-size:20px]';

export const VIZ_DESCRIPTION_CLASS =
  'mx-0 mt-[6px] mb-0 max-w-[62ch] text-[13px] leading-[1.55] text-text-subtle max-[639px]:mt-1 max-[639px]:line-clamp-1';

export const VIZ_STATS_CLASS = 'flex flex-wrap gap-[6px]';

// The legacy `.dsx-stat` / `.gx-stat` / `.hx-stat` utilities never won against the
// Badge's own utilities, so the badge keeps its stock size and colours; only the
// value span carries a real declaration (its mono font family).
export const VIZ_STAT_VALUE_CLASS =
  'font-bold text-foreground [font-family:ui-monospace,SFMono-Regular,Menlo,monospace]';

export const VIZ_BODY_CLASS = [
  'grid items-start gap-4',
  'grid-cols-[minmax(0,300px)_minmax(0,1fr)] max-[1023px]:grid-cols-[minmax(0,1fr)]',
].join(' ');

export const VIZ_RAIL_CLASS =
  'flex flex-col gap-[14px] rounded-[16px] border border-border bg-surface p-[14px]';

export const VIZ_FORM_CLASS = 'flex flex-col gap-[10px]';

export const VIZ_FIELD_CLASS =
  'flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-subtle';

export const VIZ_NOTICE_CLASS = 'mx-0 my-0 rounded-[8px] px-[10px] py-2 text-[12px] leading-[1.45]';

export const VIZ_NOTICE_ERROR_CLASS = [
  'border border-[color-mix(in_srgb,var(--accent2)_55%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent2)_12%,var(--surface))] text-foreground',
].join(' ');

export const VIZ_STAGE_CLASS = [
  'flex min-w-0 flex-col gap-3 rounded-[16px] border border-border bg-surface',
  'p-[14px] max-[639px]:p-2.5',
].join(' ');

export const VIZ_STAGE_TOP_CLASS = 'flex flex-wrap items-center justify-between gap-2';

export const VIZ_STAGE_LABEL_CLASS =
  'text-[11px] font-bold uppercase tracking-[0.12em] text-text-subtle';

export const VIZ_NARRATION_CLASS = 'm-0 min-h-5 text-[13px] leading-[1.5] text-foreground';

/** Drawer sizing shared by the three code drawers. */
export const VIZ_CODE_DRAWER_CLASS = [
  'w-[min(480px,92vw)]! max-w-[92vw] overflow-y-auto',
  'data-[side=bottom]:max-h-[72vh]',
].join(' ');

export const VIZ_CODE_DRAWER_BODY_CLASS = 'min-w-0 px-4 pt-0 pb-4';
