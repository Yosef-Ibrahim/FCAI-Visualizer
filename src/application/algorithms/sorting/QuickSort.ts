import { SortingAlgorithm } from './SortingAlgorithm';
import { quickSortStrategy } from './strategies/quickSort';
import { Step } from '../../../domain/algorithms/Step';

export class QuickSort extends SortingAlgorithm {
  constructor() {
    super('quick');
  }

  generateSteps(input: number[]): Step[] {
    return quickSortStrategy([...input]).map(s => new Step(s));
  }
}
