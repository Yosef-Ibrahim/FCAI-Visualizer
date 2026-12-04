import { SortingAlgorithm } from './SortingAlgorithm';
import { heapSortStrategy } from './strategies/heapSort.js';
import { Step } from '../../../domain/algorithms/Step';

export class HeapSort extends SortingAlgorithm {
  constructor() {
    super('heap');
  }

  generateSteps(input) {
    return heapSortStrategy([...input]).map(s => new Step(s));
  }
}
