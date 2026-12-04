import { SortingAlgorithm } from './SortingAlgorithm';
import { quickSortStrategy } from './strategies/quickSort.js';
import { Step } from '../../../domain/algorithms/Step';

export class QuickSort extends SortingAlgorithm {
  constructor() {
    super('quick');
  }

  generateSteps(input) {
    return quickSortStrategy([...input]).map(s => new Step(s));
  }
}
