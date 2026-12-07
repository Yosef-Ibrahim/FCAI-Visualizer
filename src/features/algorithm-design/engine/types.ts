import type { Step } from '../../../domain/algorithms/Step';

export interface InspectedCell {
  row: number;
  col: number;
  rowLabel?: string;
  colLabel?: string;
  value?: number | string | null;
}

export interface DpPayload<TResult = unknown> {
  kind?: string;
  phase: string;
  dims: number;
  table: Array<Array<number | string | null>>;
  directions?: Array<Array<string | null>> | null;
  rowLabels: string[];
  colLabels: string[];
  activeCell?: [number, number] | null;
  dependencies?: Array<[number, number]>;
  traceback: Array<[number, number]>;
  recurrenceText?: string;
  summary?: string;
  result: TResult;
  [key: string]: unknown;
}

export interface OptimalComparison {
  greedyReachable: boolean;
  optimalReachable: boolean;
  greedyCount: number;
  greedyCoins: number[];
  optimalCount: number | null;
  optimalCoins: number[] | null;
  remaining: number;
  isOptimal: boolean;
}

export interface GreedyPayload<TItem = unknown, TAccepted = unknown> {
  kind: string;
  phase: string;
  items: TItem[];
  activeIndex: number | null;
  accepted: TAccepted[];
  rejected: number[];
  metrics: Record<string, unknown>;
  optimalComparison?: OptimalComparison | null;
  [key: string]: unknown;
}

export type DpStep<TResult = unknown> = Step & {
  msgKey?: string;
  msgParams?: Record<string, unknown>;
  dp: DpPayload<TResult>;
  greedy?: undefined;
};

export type GreedyStep<TItem = unknown, TAccepted = unknown> = Step & {
  msgKey?: string;
  msgParams?: Record<string, unknown>;
  dp?: undefined;
  greedy: GreedyPayload<TItem, TAccepted>;
};

export type AlgorithmDesignStep = Step & {
  msgKey?: string;
  msgParams?: Record<string, unknown>;
  dp?: DpPayload;
  greedy?: GreedyPayload;
};
