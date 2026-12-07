import { SortingAlgorithm } from './SortingAlgorithm';
import { radixSortStrategy } from './strategies/radixSort';
import { Step } from '../../../domain/algorithms/Step';

export class RadixSort extends SortingAlgorithm {
  constructor() {
    super('radix');
  }

  getDefaultInput(size = 20) {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 900) + 100);
  }

  generateSteps(input: number[]): Step[] {
    return radixSortStrategy([...input]).map(s => new Step(s));
  }
}
