import type { Step } from '../../../domain/algorithms/Step';
import { SearchingAlgorithm } from './SearchingAlgorithm';
import type { SearchingInput } from './SearchingAlgorithm';
import { genJumpSearchSteps } from '../../../algorithms/searching/searchingGenerators';

export class JumpSearch extends SearchingAlgorithm {
  constructor() {
    super('jump-search');
  }

  generateSteps({ arr, target }: SearchingInput): Step[] {
    return genJumpSearchSteps(arr, target);
  }
}
