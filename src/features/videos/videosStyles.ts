// Literal Tailwind utility strings for the video library and topic cards.
// Colours come from the design tokens in src/styles/theme.css only.

const HEAD = '[font-family:var(--font-head)]';
const FOCUS = 'focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]';
const PANEL = 'rounded-2xl border border-border bg-surface [box-shadow:var(--shadow-sm)]';

export const VD_OUTLET_CLASS = [
  'mx-auto w-full max-w-[1440px] px-[clamp(12px,2.4vw,28px)] pb-10',
  'max-[640px]:px-2.5 max-[640px]:pb-8',
].join(' ');

export const VD_PAGE_CLASS = [
  'mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-12 pt-5',
  'px-[clamp(12px,2.4vw,28px)] max-[640px]:px-2.5 max-[640px]:pb-8 max-[640px]:pt-3',
].join(' ');

export const VD_HEADER_CLASS = 'flex flex-wrap items-start justify-between gap-x-6 gap-y-3';
export const VD_EYEBROW_CLASS = 'text-[11px] font-bold uppercase tracking-[0.14em] leading-[normal] text-text-muted';
export const VD_TITLE_CLASS = `m-0 mt-1 mb-1.5 text-[clamp(22px,2.6vw,30px)] leading-[1.15] text-foreground ${HEAD}`;
export const VD_DESC_CLASS = 'm-0 max-w-[66ch] text-[13px] leading-[1.6] text-text-muted';

export function vdChannelLinkClass(compact = false): string {
  return [
    'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[10px] border px-3 py-2',
    'border-border bg-surface text-[12px] font-bold leading-[normal] text-foreground no-underline',
    'transition-[background-color,border-color] hover:bg-surface-2',
    FOCUS,
    compact ? 'max-[640px]:px-2.5' : '',
  ].join(' ');
}

/* ── Filters ────────────────────────────────────────────────────────────── */

export const VD_FILTERS_CLASS = `flex flex-wrap items-end gap-3 p-3.5 max-[640px]:p-3 ${PANEL}`;
export const VD_FIELD_CLASS = 'flex min-w-[220px] flex-1 flex-col gap-1.5 max-[640px]:min-w-0';
export const VD_SELECT_FIELD_CLASS = 'flex w-[220px] flex-col gap-1.5 max-[640px]:w-full';
export const VD_LABEL_CLASS = 'text-[11px] font-bold uppercase tracking-[0.08em] leading-[normal] text-text-muted';
export const VD_INPUT_CLASS = [
  'min-h-10 w-full rounded-sm border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2',
  'text-[13px] leading-[normal] text-foreground placeholder:text-text-subtle',
  FOCUS,
].join(' ');
export const VD_SELECT_CLASS = [
  'min-h-10 w-full rounded-sm border border-[var(--input-border)] bg-[var(--input-bg)] px-2.5 py-2',
  'text-[13px] leading-[normal] text-foreground',
  FOCUS,
].join(' ');

/* ── Groups and cards ───────────────────────────────────────────────────── */

export const VD_GROUPS_CLASS = 'flex flex-col gap-7';
export const VD_GROUP_CLASS = 'flex flex-col gap-3';
export const VD_GROUP_HEAD_CLASS = 'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1';
export const VD_GROUP_TITLE_CLASS = `m-0 text-[19px] leading-[normal] text-foreground ${HEAD}`;
export const VD_GROUP_COUNT_CLASS = 'text-[11.5px] leading-[normal] text-text-muted';
export const VD_GRID_CLASS = 'grid gap-4 grid-cols-[repeat(auto-fill,minmax(270px,1fr))] max-[640px]:grid-cols-1';
export const VD_TOPIC_GRID_CLASS = 'grid gap-4 grid-cols-2 max-[900px]:grid-cols-1';
export const VD_TOPIC_SINGLE_CLASS = 'grid max-w-[430px] grid-cols-1 gap-4';

export const VD_TOPIC_SECTION_CLASS = [
  'flex flex-col gap-3 rounded-md border border-border bg-surface p-4 max-[640px]:p-3',
  '[box-shadow:var(--shadow-sm)]',
].join(' ');
export const VD_TOPIC_HEAD_CLASS = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2';
export const VD_TOPIC_ACTIONS_CLASS = 'flex flex-wrap items-center gap-x-3 gap-y-1.5 max-[640px]:gap-x-2';
export const VD_TOPIC_TITLE_CLASS = `m-0 text-[16px] leading-[normal] text-foreground ${HEAD}`;
export const VD_TOPIC_ALL_CLASS = `inline-flex min-h-8 items-center gap-1 rounded-[8px] px-1 text-[12px] font-bold leading-[normal] text-link no-underline hover:underline ${FOCUS}`;

export const VD_CARD_CLASS = [
  `flex min-w-0 flex-col overflow-hidden scroll-mt-24 ${PANEL}`,
  'hover:border-[color-mix(in_srgb,var(--accent)_42%,var(--border))]',
  '[transition:border-color_var(--transition-speed)]',
].join(' ');

export const VD_THUMB_WRAP_CLASS = 'relative aspect-video w-full overflow-hidden bg-surface-2';
export const VD_THUMB_BTN_CLASS = [
  'group absolute inset-0 block h-full w-full cursor-pointer border-0 bg-transparent p-0',
  FOCUS,
].join(' ');
export const VD_THUMB_IMG_CLASS = 'block h-full w-full object-cover';
export const VD_THUMB_FALLBACK_CLASS = [
  'absolute inset-0 grid place-content-center place-items-center gap-2',
  'bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_16%,var(--surface2)),var(--surface2))]',
  'text-[color-mix(in_srgb,var(--text-muted)_85%,var(--text))]',
].join(' ');
export const VD_PLAY_OVERLAY_CLASS = [
  'absolute inset-0 grid place-items-center bg-[color-mix(in_srgb,#000_26%,transparent)]',
  'transition-[background-color] group-hover:bg-[color-mix(in_srgb,#000_38%,transparent)]',
].join(' ');
export const VD_PLAY_CIRCLE_CLASS = [
  'grid size-14 place-items-center rounded-full bg-accent text-accent-ink shadow-lg',
  'transition-transform duration-150 group-hover:scale-110 group-focus-visible:scale-110',
].join(' ');
export const VD_BADGE_ROW_CLASS = 'pointer-events-none absolute bottom-2 start-2 end-2 flex items-center justify-between gap-2';
export const VD_DURATION_BADGE_CLASS = [
  'pointer-events-none absolute bottom-2 start-2 rounded-[6px] bg-[rgba(0,0,0,.78)]',
  'px-1.5 py-0.5 font-mono text-[11px] font-bold leading-[normal] text-white',
].join(' ');
export const VD_IFRAME_CLASS = 'absolute inset-0 h-full w-full border-0';

export const VD_CARD_BODY_CLASS = 'flex flex-1 flex-col gap-2 p-3.5';
export const VD_CARD_META_ROW_CLASS = 'flex flex-wrap items-center gap-2';
export const VD_KIND_BADGE_CLASS = [
  'inline-flex items-center rounded-full px-2 py-1 text-[10px] font-extrabold leading-[normal]',
  'bg-[color-mix(in_srgb,var(--accent)_11%,var(--surface))] text-accent',
].join(' ');
export const VD_LANG_BADGE_CLASS = [
  'inline-flex items-center rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase leading-[normal]',
  'text-text-muted',
].join(' ');
export const VD_CARD_TITLE_CLASS = `m-0 text-[14.5px] leading-[1.35] font-[750] text-foreground ${HEAD}`;
export const VD_CARD_DESC_CLASS = 'm-0 text-[12px] leading-[1.55] text-text-muted';
export const VD_CARD_FOOT_CLASS = 'mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1';
export const VD_EXTERNAL_LINK_CLASS = `inline-flex min-h-8 items-center gap-1.5 rounded-[8px] text-[12px] font-bold leading-[normal] text-link no-underline hover:underline ${FOCUS}`;
export const VD_ANCHOR_LINK_CLASS = `inline-flex min-h-8 items-center gap-1.5 rounded-[8px] text-[11.5px] font-semibold leading-[normal] text-text-muted no-underline hover:text-foreground ${FOCUS}`;

export const VD_EMPTY_CLASS = [
  `m-0 p-6 text-center text-[13px] leading-[1.6] text-text-muted ${PANEL}`,
].join(' ');
