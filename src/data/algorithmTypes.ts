/**
 * Shapes shared by the algorithm catalog in `data/algorithmData` and the
 * feature registry adapters. Plain types only — no class owns this data.
 */

export interface AlgorithmComplexity {
  time?: {
    best?: string;
    average?: string;
    worst?: string;
  };
  space?: string;
  best?: string;
  average?: string;
  worst?: string;
  [key: string]: unknown;
}

export type CodeSnippets = Record<string, string | string[]>;

export type AlgorithmExplanation =
  | string
  | {
    title?: string;
    summary?: string;
    body?: string;
    keyPoints?: string[];
    formulas?: string[];
    pros?: string[];
    cons?: string[];
    [key: string]: unknown;
  };
