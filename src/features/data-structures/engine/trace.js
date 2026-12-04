// @ts-check

/**
 * @typedef {Object} DsStep
 * @property {number} line 0-based line inside the active operation snippet.
 * @property {string} msgKey Translation key for the narration.
 * @property {Record<string, string | number>} [msgParams] Interpolation values.
 * @property {string} msg English fallback narration.
 * @property {{ values: unknown[] }} state Immutable snapshot after this step.
 * @property {number} highlight Index emphasised by the scene.
 * @property {number} compare Index currently compared.
 * @property {number} found Index reported as the search result.
 * @property {string} [operation] Active operation id.
 */

/**
 * Builds one playback step whose `state` is already an immutable snapshot.
 *
 * @param {Partial<DsStep> & { msgKey: string, msg: string, state: { values: unknown[] } }} input
 * @returns {DsStep}
 */
export function makeStep(input) {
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
 *
 * @param {readonly unknown[]} values
 * @returns {{ values: unknown[] }}
 */
export function snapshot(values) {
  return { values: [...values] };
}

/**
 * Normalises a submitted value; rejects empty input while keeping `0` valid.
 * Numeric input keeps its number type so engine callers see exactly what they
 * stored; UI strings are trimmed but otherwise untouched.
 *
 * @param {unknown} value
 * @returns {string | number | null}
 */
export function normalizeValue(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  return text === '' ? null : text;
}

/**
 * Normalises an optional index. A blank value means "append/end".
 *
 * @param {unknown} index
 * @param {number} size
 * @returns {number | null}
 */
export function normalizeIndex(index, size) {
  if (index === undefined || index === null || String(index).trim() === '') return size;
  const numeric = Number(index);
  if (!Number.isInteger(numeric)) return null;
  return numeric;
}

/**
 * Reports a rejected command without mutating the state.
 *
 * @param {{ values: unknown[] }} state
 * @param {string} key
 * @param {Record<string, string | number>} [params]
 * @param {string} [msg]
 * @returns {{ state: { values: unknown[] }, steps: DsStep[], error: { key: string, params?: Record<string, string | number>, msg?: string } }}
 */
export function failure(state, key, params, msg) {
  return { state, steps: [], error: { key, params, msg } };
}
