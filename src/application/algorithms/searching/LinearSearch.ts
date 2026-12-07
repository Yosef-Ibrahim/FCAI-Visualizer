import type { Step } from '../../../domain/algorithms/Step';
import { SearchingAlgorithm } from './SearchingAlgorithm';
import type { SearchingInput } from './SearchingAlgorithm';
import { genLinearSearchSteps } from '../../../algorithms/searching/searchingGenerators';

export class LinearSearch extends SearchingAlgorithm {
  constructor() {
    super('linear-search');
  }

  generateSteps({ arr, target }: SearchingInput): Step[] {
    return genLinearSearchSteps(arr, target);
  }
}
