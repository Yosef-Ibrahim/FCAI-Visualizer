// Shared step identity helpers for the Computer Organization lessons.
// Every lesson state carries a stable id (`<lesson>:step-07`); the URL and the
// playback controls resolve state through these ids, never through an array index.

export type LessonId =
  | 'cache-direct'
  | 'cache-associative'
  | 'virtual-memory'
  | 'instruction-formats'
  | 'dram'
  | 'ieee754'
  | 'memory-layout';

export interface LessonStepBase {
  id: string;
  /** 1-based step number shown in the UI and used by `?step=N`. */
  index: number;
  msgKey: string;
  msgParams: Record<string, string | number>;
}

/** Stable step id for a lesson and 1-based step number. */
export function lessonStepId(lesson: LessonId, index: number): string {
  return `${lesson}:step-${String(index).padStart(2, '0')}`;
}

/**
 * Resolve `?step=` to a stable step id:
 * - `7` or `07` selects step 7,
 * - `step-07` selects step 7 of this lesson,
 * - the full id (`cache-direct:step-07`) selects that id,
 * - anything else falls back to the first step.
 */
export function resolveLessonStepId(
  lesson: LessonId,
  raw: string | null | undefined,
  ids: readonly string[],
): string {
  if (ids.length === 0) return '';
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return ids[0];
  if (ids.includes(trimmed)) return trimmed;

  let number: number | null = null;
  if (/^\d+$/.test(trimmed)) {
    number = Number(trimmed);
  } else {
    const short = /^step-(\d+)$/.exec(trimmed);
    const full = trimmed.startsWith(`${lesson}:step-`)
      ? /^(\d+)$/.exec(trimmed.slice(`${lesson}:step-`.length))
      : null;
    if (short) number = Number(short[1]);
    else if (full && trimmed.startsWith(`${lesson}:`)) number = Number(full[1]);
  }

  if (number !== null && Number.isInteger(number) && number >= 1 && number <= ids.length) {
    return ids[number - 1];
  }
  return ids[0];
}

export function buildStepMap<T extends { id: string }>(steps: readonly T[]): Record<string, T> {
  const map: Record<string, T> = {};
  for (const step of steps) map[step.id] = step;
  return map;
}
