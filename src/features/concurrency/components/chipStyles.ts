// Class strings shared by the playground regions. Colours come from the theme
// tokens only, and every verdict is paired with a word in the markup, so the
// meaning never depends on colour alone.

import type { OpKind, TxState, Verdict } from '../engine/types';

/** Card surface used by every region (control bar, lanes, panels). */
export const CARD_CLASS = 'rounded-[14px] border border-border bg-surface p-4 max-[600px]:p-3';

/** Small caption under a control or panel heading. */
export const NOTE_CLASS = 'm-0 text-[11px] leading-[1.6] text-text-muted';

/** Upper-case kicker above the page title. */
export const EYEBROW_CLASS = 'text-xs font-bold tracking-[0.1em] uppercase text-accent';

/** Label + control stacked vertically. */
export const FIELD_CLASS = 'flex flex-col gap-1.5';

/** Caption above a control, in the muted body tone. */
export const FIELD_LABEL_CLASS = 'text-xs font-semibold text-text-muted';

/** Verdict styling for an operation chip (border + wash + ink). */
export const VERDICT_CHIP_CLASS: Record<Verdict, string> = {
  granted: 'border-success/45 bg-success/10 text-success',
  waiting: 'border-warning/55 bg-warning/10 text-warning',
  delayed: 'border-info/55 bg-info/10 text-info',
  aborted: 'border-destructive/55 bg-destructive/10 text-destructive',
  ignored: 'border-border bg-surface-2 text-text-subtle',
};

/** Same palette as a dot, for legends. */
export const VERDICT_DOT_CLASS: Record<Verdict, string> = {
  granted: 'bg-success',
  waiting: 'bg-warning',
  delayed: 'bg-info',
  aborted: 'bg-destructive',
  ignored: 'bg-border',
};

/** Growing/shrinking band under each lane. */
export const PHASE_BAND_CLASS: Record<TxState, string> = {
  active: 'bg-border',
  growing: 'bg-accent/70',
  shrinking: 'bg-warning/70',
  committed: 'bg-success/70',
  aborted: 'bg-destructive/70',
};

/** Short letter shown on a chip: the operation, not the verdict. */
export const OP_LETTER: Record<OpKind, string> = {
  r: 'R',
  w: 'W',
  S: 'S',
  X: 'X',
  U: 'U',
  c: 'C',
  a: 'A',
  start: 'ST',
};

/** Chip order in the legend. */
export const VERDICT_ORDER: readonly Verdict[] = ['granted', 'waiting', 'delayed', 'aborted', 'ignored'];

/** Phase order in the legend. */
export const PHASE_ORDER: readonly TxState[] = ['growing', 'shrinking', 'committed', 'aborted'];
