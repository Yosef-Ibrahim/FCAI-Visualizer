// @ts-check

// Plain-object adapters so the shared AlgorithmRegistry keeps exposing all
// seven schedulers without any class or module-level instantiation.

import {
  schedulingAlgoNames,
  schedulingCodeSnippets,
  schedulingComplexity,
  schedulingExplanations,
} from '../../data/schedulingData';
import { SCHEDULERS, SCHEDULER_IDS } from './engine/index.js';

/**
 * Builds the registry entry for one scheduler id.
 * @param {string} id
 */
export function createSchedulingAlgorithm(id) {
  const scheduler = SCHEDULERS[id];
  if (!scheduler) throw new Error(`Unknown scheduler "${id}"`);

  return {
    id,
    name: schedulingAlgoNames[id],
    category: 'scheduling',
    complexity: schedulingComplexity[id],
    codeSnippets: schedulingCodeSnippets[id],
    explanation: schedulingExplanations[id],
    getDefaultInput: () => scheduler.defaultInput(),
    generateSteps: (/** @type {any} */ input) => scheduler.generateSteps(input),
  };
}

/** Every scheduler, in tab order. */
export const schedulingAlgorithms = SCHEDULER_IDS.map(createSchedulingAlgorithm);
