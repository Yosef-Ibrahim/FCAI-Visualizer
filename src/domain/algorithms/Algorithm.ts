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

export type AlgorithmExplanation = string | { title?: string; summary?: string; body?: string; keyPoints?: string[]; formulas?: string[]; pros?: string[]; cons?: string[]; [key: string]: unknown };

export class Algorithm {
  constructor() {
    if (this.constructor === Algorithm) {
      throw new Error('Algorithm is abstract — extend it');
    }
  }

  get id(): string {
    throw new Error('Implement id getter');
  }

  get name(): string {
    throw new Error('Implement name getter');
  }

  get category(): string {
    throw new Error('Implement category getter');
  }

  get complexity(): AlgorithmComplexity {
    throw new Error('Implement complexity getter');
  }

  get codeSnippets(): CodeSnippets {
    throw new Error('Implement codeSnippets getter');
  }

  get explanation(): AlgorithmExplanation {
    throw new Error('Implement explanation getter');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateSteps(_input?: unknown): unknown[] {
    throw new Error('Implement generateSteps(input)');
  }

  getDefaultInput(): unknown {
    throw new Error('Implement getDefaultInput()');
  }
}
