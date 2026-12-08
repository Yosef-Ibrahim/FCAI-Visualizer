/**
 * Shared class strings for the compare feature. Utilities live here instead of
 * in the stylesheet so `cn`-merged variants stay the single source of truth.
 */

/** Native `<select>`, which the compare form still uses for its algorithm pickers. */
export const SELECT_CLASS = [
  'h-9 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground',
  'dark:bg-input-background',
  'transition-colors outline-none',
  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
  'disabled:cursor-not-allowed disabled:opacity-50',
].join(' ');

/** Form field label: stacked, above its control. */
export const LABEL_CLASS = 'flex flex-col gap-2 text-sm font-semibold';

/** Supplementary copy under a control or a panel. */
export const NOTE_CLASS = 'm-0 text-xs leading-[1.6] text-muted-foreground';

/** Upper-case kicker above a heading. */
export const EYEBROW_CLASS = 'text-xs font-bold tracking-[0.1em] uppercase text-accent';

/** Surface card used by the setup form, the playback bar and each panel. */
export const CARD_CLASS = 'mb-5 rounded-[14px] border border-border bg-surface p-5 max-[600px]:p-3.5';

/** Settings row: a fixed-width label plus its control/help text. */
export const SETTINGS_ROW_CLASS =
  'mt-4 flex items-center gap-5 max-[600px]:flex-col max-[600px]:items-stretch max-[600px]:gap-0';

/** Label inside a settings row. */
export const SETTINGS_LABEL_CLASS = `${LABEL_CLASS} flex-[0_0_140px] max-[600px]:flex-auto`;

/** Read-only summary of the input both algorithms run on. */
export const SHARED_INPUT_CLASS = [
  'mb-5 rounded-[14px] border border-border bg-surface px-5 py-4 [overflow-wrap:anywhere]',
  '[&>p]:mt-2 [&>p]:font-mono [&>p]:text-[13px]',
].join(' ');
