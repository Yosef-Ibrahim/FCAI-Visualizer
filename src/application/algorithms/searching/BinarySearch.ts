import type { Step } from '../../../domain/algorithms/Step';
import { SearchingAlgorithm } from './SearchingAlgorithm';
import type { SearchingInput } from './SearchingAlgorithm';
import { genBinarySearchSteps } from '../../../algorithms/searching/searchingGenerators';

export class BinarySearch extends SearchingAlgorithm {
  constructor() {
    super('binary-search');
  }

  generateSteps({ arr, target }: SearchingInput): Step[] {
    return genBinarySearchSteps(arr, target);
  }
}
