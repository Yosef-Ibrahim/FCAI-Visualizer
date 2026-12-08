export interface DsState {
  values: (string | number)[];
  capacity?: number;
  variant?: string;
  [key: string]: unknown;
}

export interface DsStep {
  /** 0-based line inside the active operation snippet. */
  line: number;
  /** Translation key for the narration. */
  msgKey: string;
  /** Interpolation values. */
  msgParams?: Record<string, string | number>;
  /** English fallback narration. */
  msg: string;
  /** Immutable snapshot after this step. */
  state: DsState;
  /** Index emphasised by the scene. */
  highlight: number;
  /** Index currently compared. */
  compare: number;
  /** Index reported as the search result. */
  found: number;
  /** Active operation id. */
  operation?: string;
  [key: string]: unknown;
}

export interface DsError {
  key: string;
  params?: Record<string, string | number>;
  msg?: string;
  [key: string]: unknown;
}

/**
 * Builds one playback step whose `state` is already an immutable snapshot.
 */
export function makeStep(input: Partial<DsStep> & { msgKey: string; msg: string; state: DsState }): DsStep {
  return {
    line: input.line ?? 0,
    msgKey: input.msgKey,
    msgParams: input.msgParams,
    msg: input.msg,
    state: input.state,
    highlight: input.highlight ?? -1,
    compare: input.compare ?? -1,
    found: input.found ?? -1,
    operation: input.operation,
  };
}

/**
 * Copies a value list so every step owns its own snapshot.
 */
export function snapshot(values: readonly (string | number)[]): { values: (string | number)[] } {
  return { values: [...values] };
}

/**
 * Normalises a submitted value; rejects empty input while keeping `0` valid.
 * Numeric input keeps its number type so engine callers see exactly what they
 * stored; UI strings are trimmed but otherwise untouched.
 */
export function normalizeValue(value: unknown): string | number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  return text === '' ? null : text;
}

/**
 * Normalises an optional index. A blank value means "append/end".
 */
export function normalizeIndex(index: unknown, size: number): number | null {
  if (index === undefined || index === null || String(index).trim() === '') return size;
  const numeric = Number(index);
  if (!Number.isInteger(numeric)) return null;
  return numeric;
}

/**
 * Reports a rejected command without mutating the state.
 */
export function failure<TState extends DsState = DsState>(
  state: TState,
  key: string,
  params?: Record<string, string | number>,
  msg?: string,
): { state: TState; steps: DsStep[]; error: DsError } {
  return { state, steps: [], error: { key, params, msg } };
}
