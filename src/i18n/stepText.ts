// ── Step / event narration translation ───────────────────────────────────────
// Binds the algorithm Step contract (msgKey/msgParams alongside legacy msg)
// to i18next. Framework-free: pages render stepText(step); imperative
// visualizers call it inside their draw loop with t() keyed inline.
import i18n from './i18n';

export interface StepNarration {
  msgKey?: string | null;
  msgParams?: Record<string, unknown> | null;
  msg?: string | null;
}

export interface TreeEventNarration {
  explanationKey?: string | null;
  explanationParams?: Record<string, unknown> | null;
  explanation?: string | null;
  operationKey?: string | null;
  operationParams?: Record<string, unknown> | null;
  operation?: string | null;
}

/**
 * Human narration for a Step.
 * Prefers the data-only `msgKey`/`msgParams` pair, falls back to `msg`.
 */
export function stepText(step: StepNarration | null | undefined): string {
  if (!step) return '';
  if (step.msgKey) return i18n.t(step.msgKey, step.msgParams ?? {});
  return step.msg || '';
}

/**
 * Explanation text for a tree-engine event object (`explanationKey` preferred
 * over the literal `explanation` field).
 */
export function eventExplanation(event: TreeEventNarration | null | undefined): string {
  if (!event) return '';
  if (event.explanationKey) {
    return i18n.t(event.explanationKey, event.explanationParams ?? {});
  }
  return event.explanation || '';
}

/** Operation label for tree-engine events (`operationKey` preferred). */
export function eventOperation(event: TreeEventNarration | null | undefined): string {
  if (!event) return '';
  if (event.operationKey) {
    return i18n.t(event.operationKey, event.operationParams ?? {});
  }
  return event.operation || '';
}
