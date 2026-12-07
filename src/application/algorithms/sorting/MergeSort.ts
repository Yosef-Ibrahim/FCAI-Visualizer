import { SortingAlgorithm } from './SortingAlgorithm';
import { mergeSortStrategy } from './strategies/mergeSort';
import { Step } from '../../../domain/algorithms/Step';

export class MergeSort extends SortingAlgorithm {
  constructor() {
    super('merge');
  }

  generateSteps(input: number[]): Step[] {
    return mergeSortStrategy([...input]).map(s => new Step(s));
  }
}
