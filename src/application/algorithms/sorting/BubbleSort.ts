import { SortingAlgorithm } from './SortingAlgorithm';
import { bubbleSortStrategy } from './strategies/bubbleSort';
import { Step } from '../../../domain/algorithms/Step';

export class BubbleSort extends SortingAlgorithm {
  constructor() {
    super('bubble');
  }

  generateSteps(input: number[]): Step[] {
    return bubbleSortStrategy([...input]).map(s => new Step(s));
  }
}
