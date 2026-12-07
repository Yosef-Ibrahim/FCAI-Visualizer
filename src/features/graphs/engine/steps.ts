// @ts-check

// ── Shared step helpers ─────────────────────────────────────────────────────
// Every graph engine returns `Step[]` with the legacy `graph` payload Compare
// and the canvas renderer already understand: `nodes` is a list of ids and
// `edges` a list of `[from, to, weight]` tuples.

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */

/**
 * @typedef {Object} GraphStep
 * @property {Record<string, unknown>} graph Playback payload (`nodes`, `edges`, `visited`, …).
 * @property {string} msg Legacy English narration.
 * @property {string} [msgKey] Translated narration key.
 * @property {Record<string, string | number>} msgParams
 * @property {number} codeLine
 * @property {Record<string, number>} codeLines
 */

/**
 * @param {EngineInput} input
 * @returns {Map<number, { to: number, weight: number }[]>}
 */
export function adjacency(input) {
  /** @type {Map<number, { to: number, weight: number }[]>} */
  const map = new Map<number, Array<{ to: number; weight: number }>>(input.nodes.map((node: number) => [node, []]));
  for (const [from, to, rawWeight] of input.edges) {
    const weight = typeof rawWeight === 'number' && Number.isFinite(rawWeight) ? rawWeight : 1;
    const source = map.get(from) as Array<{ to: number; weight: number }>;
    const target = map.get(to) as Array<{ to: number; weight: number }>;
    if (!source || !target) continue;
    source.push({ to, weight });
    if (!input.directed) target.push({ to: from, weight });
  }
  return map;
}

/**
 * @param {EngineInput} input
 * @param {Record<string, unknown>} state
 * @param {{ msg: string, msgKey?: string, msgParams?: Record<string, string | number>, codeLine?: number }} message
 * @returns {GraphStep}
 */
export function makeStep(input, state, message) {
  const line = message.codeLine ?? -1;
  return {
    graph: {
      nodes: [...input.nodes],
      edges: input.edges.map(([from, to, weight]) => [from, to, weight]),
      directed: Boolean(input.directed),
      ...state,
    },
    msg: message.msg,
    msgKey: message.msgKey,
    msgParams: message.msgParams ?? {},
    codeLine: line,
    codeLines: line >= 0
      ? { js: line, python: line, cpp: line, java: line, csharp: line }
      : {},
  };
}

/**
 * @param {EngineInput} input
 * @param {number | undefined} requested
 * @returns {number}
 */
export function resolveStart(input, requested) {
  const candidate = requested ?? input.start;
  if (input.nodes.includes(candidate)) return candidate;
  return input.nodes[0] ?? 0;
}

/**
 * Orders neighbours by id so every run of the same graph is deterministic.
 *
 * @param {{ to: number, weight: number }[] | undefined} list
 * @returns {{ to: number, weight: number }[]}
 */
export function sortedNeighbours(list) {
  return [...(list ?? [])].sort((a, b) => a.to - b.to);
}

/**
 * @param {number} value
 * @returns {string}
 */
export function displayDistance(value) {
  return Number.isFinite(value) ? String(value) : '∞';
}
