import { SortingAlgorithm } from './SortingAlgorithm';
import { insertionSortStrategy } from './strategies/insertionSort';
import { Step } from '../../../domain/algorithms/Step';

export class InsertionSort extends SortingAlgorithm {
  constructor() {
    super('insertion');
  }

  generateSteps(input: number[]): Step[] {
    return insertionSortStrategy([...input]).map(s => new Step(s));
  }
}
