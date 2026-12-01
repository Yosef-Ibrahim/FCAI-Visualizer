import { SortingAlgorithm } from './SortingAlgorithm';
import { bubbleSortStrategy } from './strategies/bubbleSort.js';
import { Step } from '../../../domain/algorithms/Step';

export class BubbleSort extends SortingAlgorithm {
  constructor() {
    super('bubble');
  }

  generateSteps(input) {
    return bubbleSortStrategy([...input]).map(s => new Step(s));
  }
}
