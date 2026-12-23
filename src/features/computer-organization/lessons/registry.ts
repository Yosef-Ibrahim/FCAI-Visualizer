// Registry of the interactive Computer Organization lessons. Every lesson
// exposes its complete state array and a lookup by stable step id, so the page
// and the URL resolve a step from its id, never from an array position.

import {
  CACHE_DIRECT_STEPS,
  CACHE_DIRECT_STEP_IDS,
  CACHE_ASSOC_STEPS,
  CACHE_ASSOC_STEP_IDS,
  getCacheDirectStep,
  getCacheAssociativeStep,
} from '../engine/cacheWalkthrough';
import {
  VIRTUAL_MEMORY_STEPS,
  VIRTUAL_MEMORY_STEP_IDS,
  getVirtualMemoryStep,
} from '../engine/virtualMemory';
import {
  INSTRUCTION_FORMATS_STEPS,
  INSTRUCTION_FORMATS_STEP_IDS,
  getInstructionFormatsStep,
} from '../engine/instructionFormats';
import { DRAM_STEPS, DRAM_STEP_IDS, getDramStep } from '../engine/dram';
import { IEEE754_STEPS, IEEE754_STEP_IDS, getIeee754Step } from '../engine/ieee754';
import {
  MEMORY_LAYOUT_STEPS,
  MEMORY_LAYOUT_STEP_IDS,
  getMemoryLayoutStep,
} from '../engine/memoryLayout';
import type { LessonId, LessonStepBase } from './types';

export interface LessonDefinition {
  id: LessonId;
  /** Chapter and section the example comes from. */
  section: string;
  steps: readonly LessonStepBase[];
  ids: readonly string[];
  getStep: (id: string) => LessonStepBase | undefined;
}

export const COMPUTER_ORGANIZATION_LESSONS: readonly LessonDefinition[] = [
  {
    id: 'cache-direct',
    section: '§5.3',
    steps: CACHE_DIRECT_STEPS,
    ids: CACHE_DIRECT_STEP_IDS,
    getStep: getCacheDirectStep,
  },
  {
    id: 'cache-associative',
    section: '§5.4',
    steps: CACHE_ASSOC_STEPS,
    ids: CACHE_ASSOC_STEP_IDS,
    getStep: getCacheAssociativeStep,
  },
  {
    id: 'virtual-memory',
    section: '§5.7',
    steps: VIRTUAL_MEMORY_STEPS,
    ids: VIRTUAL_MEMORY_STEP_IDS,
    getStep: getVirtualMemoryStep,
  },
  {
    id: 'instruction-formats',
    section: '§2.5',
    steps: INSTRUCTION_FORMATS_STEPS,
    ids: INSTRUCTION_FORMATS_STEP_IDS,
    getStep: getInstructionFormatsStep,
  },
  {
    id: 'dram',
    section: '§5.2',
    steps: DRAM_STEPS,
    ids: DRAM_STEP_IDS,
    getStep: getDramStep,
  },
  {
    id: 'ieee754',
    section: '§3.5',
    steps: IEEE754_STEPS,
    ids: IEEE754_STEP_IDS,
    getStep: getIeee754Step,
  },
  {
    id: 'memory-layout',
    section: '§2.3',
    steps: MEMORY_LAYOUT_STEPS,
    ids: MEMORY_LAYOUT_STEP_IDS,
    getStep: getMemoryLayoutStep,
  },
];

export const COMPUTER_ORGANIZATION_LESSON_IDS: readonly LessonId[] =
  COMPUTER_ORGANIZATION_LESSONS.map((lesson) => lesson.id);

export const LESSON_BY_ID: Record<LessonId, LessonDefinition> = Object.fromEntries(
  COMPUTER_ORGANIZATION_LESSONS.map((lesson) => [lesson.id, lesson]),
) as Record<LessonId, LessonDefinition>;
