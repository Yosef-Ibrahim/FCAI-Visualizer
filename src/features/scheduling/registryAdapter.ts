// @ts-check

// Plain-object adapters so the shared AlgorithmRegistry keeps exposing all
// seven schedulers without any class or module-level instantiation.

import {
  schedulingAlgoNames,
  schedulingCodeSnippets,
  schedulingComplexity,
  schedulingExplanations,
} from '../../data/schedulingData';
import { SCHEDULERS, SCHEDULER_IDS, isSchedulingAlgoId } from './engine/index';
import type { RawSchedulingInput, SchedulingAlgoId, SchedulingInput, SchedulingStep } from './engine/index';

export interface SchedulingRegistryEntry {
  id: SchedulingAlgoId;
  name: string;
  category: 'scheduling';
  complexity: (typeof schedulingComplexity)[SchedulingAlgoId];
  codeSnippets: (typeof schedulingCodeSnippets)[SchedulingAlgoId];
  explanation: (typeof schedulingExplanations)[SchedulingAlgoId];
  getDefaultInput: () => SchedulingInput;
  generateSteps: (input?: RawSchedulingInput) => SchedulingStep[];
}

/**
 * Builds the registry entry for one scheduler id.
 */
export function createSchedulingAlgorithm(id: string): SchedulingRegistryEntry {
  if (!isSchedulingAlgoId(id)) throw new Error(`Unknown scheduler "${id}"`);
  const scheduler = SCHEDULERS[id];

  return {
    id,
    name: schedulingAlgoNames[id],
    category: 'scheduling',
    complexity: schedulingComplexity[id],
    codeSnippets: schedulingCodeSnippets[id],
    explanation: schedulingExplanations[id],
    getDefaultInput: () => scheduler.defaultInput(),
    generateSteps: (input?: RawSchedulingInput) => scheduler.generateSteps(input),
  };
}

/** Every scheduler, in tab order. */
export const schedulingAlgorithms: SchedulingRegistryEntry[] = SCHEDULER_IDS.map(createSchedulingAlgorithm);
