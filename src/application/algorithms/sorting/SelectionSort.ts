import { SortingAlgorithm } from './SortingAlgorithm';
import { selectionSortStrategy } from './strategies/selectionSort';
import { Step } from '../../../domain/algorithms/Step';

export class SelectionSort extends SortingAlgorithm {
  constructor() {
    super('selection');
  }

  generateSteps(input: number[]): Step[] {
    return selectionSortStrategy([...input]).map(s => new Step(s));
  }
}
