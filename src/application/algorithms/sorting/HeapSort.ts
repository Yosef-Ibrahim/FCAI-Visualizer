import { SortingAlgorithm } from './SortingAlgorithm';
import { heapSortStrategy } from './strategies/heapSort';
import { Step } from '../../../domain/algorithms/Step';

export class HeapSort extends SortingAlgorithm {
  constructor() {
    super('heap');
  }

  generateSteps(input: number[]): Step[] {
    return heapSortStrategy([...input]).map(s => new Step(s));
  }
}
