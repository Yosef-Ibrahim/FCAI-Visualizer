import { SortingAlgorithm } from './SortingAlgorithm';
import { countingSortStrategy } from './strategies/countingSort';
import { Step } from '../../../domain/algorithms/Step';

export class CountingSort extends SortingAlgorithm {
  constructor() {
    super('counting');
  }

  getDefaultInput(size = 20) {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 15) + 1);
  }

  generateSteps(input: number[]): Step[] {
    return countingSortStrategy([...input]).map(s => new Step(s));
  }
}
