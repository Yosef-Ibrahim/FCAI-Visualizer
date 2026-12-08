import type { AlgorithmComplexity, CodeSnippets } from './Algorithm';

export interface AlgorithmMetadataParams {
  id: string;
  name: string;
  category: string;
  description?: string;
  complexity?: AlgorithmComplexity;
  codeSnippets?: CodeSnippets;
  explanation?: string;
}

export class AlgorithmMetadata {
  id: string;
  name: string;
  category: string;
  description?: string;
  complexity?: AlgorithmComplexity;
  codeSnippets?: CodeSnippets;
  explanation?: string;

  constructor({
    id,
    name,
    category,
    description,
    complexity,
    codeSnippets,
    explanation,
  }: AlgorithmMetadataParams) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.description = description;
    this.complexity = complexity;
    this.codeSnippets = codeSnippets;
    this.explanation = explanation;
  }
}
