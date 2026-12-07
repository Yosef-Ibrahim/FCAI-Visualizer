import { Algorithm } from '../../../domain/algorithms/Algorithm';
import type {
  AlgorithmComplexity,
  AlgorithmExplanation,
  CodeSnippets,
} from '../../../domain/algorithms/Algorithm';
import { complexity as allComplexity, explanations, algoNames, codeSnippets } from '../../../data/algorithmData';

export interface SearchingInput {
  arr: number[];
  target: number;
}

export class SearchingAlgorithm extends Algorithm {
  protected _id: string;
  protected _complexity: AlgorithmComplexity;
  protected _explanation: AlgorithmExplanation;
  protected _name: string;
  protected _snippets: CodeSnippets;

  constructor(id: string) {
    super();
    this._id = id;
    this._complexity = (allComplexity as Record<string, AlgorithmComplexity>)[id];
    this._explanation = (explanations as unknown as Record<string, AlgorithmExplanation>)[id];
    this._name = (algoNames as Record<string, string>)[id];
    this._snippets = (codeSnippets as unknown as Record<string, CodeSnippets>)[id];
  }

  get id(): string { return this._id; }
  get name(): string { return this._name; }
  get category(): string { return 'searching'; }
  get complexity(): AlgorithmComplexity { return this._complexity; }
  get codeSnippets(): CodeSnippets { return this._snippets; }
  get explanation(): AlgorithmExplanation { return this._explanation; }

  getDefaultInput(): SearchingInput {
    return {
      arr: Array.from({ length: 20 }, () => Math.floor(Math.random() * 90) + 10).sort((a, b) => a - b),
      target: Math.floor(Math.random() * 90) + 10,
    };
  }
}
