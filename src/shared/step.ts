export type CodeLinesMap = Record<string, number | number[]>;

export interface StepParams {
  arr?: number[];
  compare?: number[] | null;
  swap?: number[] | null;
  sorted?: number[] | null;
  current?: number | number[] | null;
  found?: number | number[] | boolean | null;
  msg?: string | null;
  codeLine?: number | null;
  codeLines?: CodeLinesMap | null;
  [key: string]: unknown;
}

/**
 * One playback unit. Every visualizer emits a list of these and the page only
 * moves an index through it; category-specific payloads (graph, tree, ds, data,
 * dp, greedy, …) ride along as extra keys.
 */
export interface Step {
  arr?: number[];
  compare?: number[] | null;
  swap?: number[] | null;
  sorted?: number[] | null;
  current?: number | number[] | null;
  found?: number | number[] | boolean | null;
  msg?: string;
  codeLine?: number;
  codeLines?: CodeLinesMap | null;
  [key: string]: unknown;
}

/**
 * Builds a step, filling the optional playback fields with the same defaults
 * the visualizers rely on (the code panel reads `codeLine === -1` as "no line").
 */
export function createStep({
  arr,
  compare,
  swap,
  sorted,
  current,
  found,
  msg,
  codeLine,
  codeLines,
  ...extra
}: StepParams = {}): Step {
  return {
    arr,
    compare: compare ?? null,
    swap: swap ?? null,
    sorted: sorted ?? null,
    current: current ?? null,
    found: found ?? null,
    msg: msg ?? '',
    codeLine: codeLine ?? -1,
    codeLines: codeLines ?? null,
    ...extra,
  };
}
