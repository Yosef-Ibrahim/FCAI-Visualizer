// @ts-check

// ── Scheduler registry ──────────────────────────────────────────────────────
// Each scheduler is a plain object: an id, its default workload, a step
// generator and the code-line table its strategy emits. Nothing here is
// instantiated, so importing the map has no side effects.

import { fcfsStrategy, generateFcfsSteps } from './fcfs';
import { generateMlfqSteps, mlfqStrategy } from './mlfq';
import { generateMlqSteps, mlqStrategy } from './mlq';
import { generatePrioritySteps, priorityStrategy } from './priority';
import { generateRoundRobinSteps, roundRobinStrategy } from './roundRobin';
import { generateSjfSteps, sjfStrategy } from './sjf';
import { generateSrtfSteps, srtfStrategy } from './srtf';
import {
  SCHEDULING_PRESETS,
  cloneInput,
  normalizeSchedulingInput,
} from './simulationCore';
import type {
  RawProcessInput,
  RawSchedulingInput,
  SchedulingAlgoId,
  SchedulingInput,
  SchedulingStep,
  SchedulingStrategy,
} from './simulationCore';

export interface Scheduler {
  id: SchedulingAlgoId;
  defaultInput: () => SchedulingInput;
  generateSteps: (input?: RawSchedulingInput) => SchedulingStep[];
  strategy: SchedulingStrategy;
}

export interface ComparisonRow {
  id: SchedulingAlgoId;
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
  totalTime: number;
}

const REGISTRY: Record<SchedulingAlgoId, Scheduler> = {
  fcfs: {
    id: 'fcfs',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.fcfs[0].input),
    generateSteps: generateFcfsSteps,
    strategy: fcfsStrategy,
  },
  sjf: {
    id: 'sjf',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.sjf[0].input),
    generateSteps: generateSjfSteps,
    strategy: sjfStrategy,
  },
  srtf: {
    id: 'srtf',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.srtf[0].input),
    generateSteps: generateSrtfSteps,
    strategy: srtfStrategy,
  },
  priority: {
    id: 'priority',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.priority[0].input),
    generateSteps: generatePrioritySteps,
    strategy: priorityStrategy,
  },
  'round-robin': {
    id: 'round-robin',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS['round-robin'][0].input),
    generateSteps: generateRoundRobinSteps,
    strategy: roundRobinStrategy,
  },
  mlq: {
    id: 'mlq',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.mlq[0].input),
    generateSteps: generateMlqSteps,
    strategy: mlqStrategy,
  },
  mlfq: {
    id: 'mlfq',
    defaultInput: () => cloneInput(SCHEDULING_PRESETS.mlfq[0].input),
    generateSteps: generateMlfqSteps,
    strategy: mlfqStrategy,
  },
};

/** Frozen scheduler map used by the page, the store and the registry adapter. */
export const SCHEDULERS: Readonly<Record<SchedulingAlgoId, Scheduler>> = Object.freeze(REGISTRY);

/** Display order of the scheduler tabs. */
export const SCHEDULER_IDS: readonly SchedulingAlgoId[] = Object.freeze(
  Object.keys(REGISTRY) as SchedulingAlgoId[],
);

/** Algorithms the deterministic comparison panel runs. */
export const COMPARABLE_IDS: readonly SchedulingAlgoId[] = Object.freeze([
  'fcfs',
  'sjf',
  'srtf',
  'priority',
  'round-robin',
]);

export function isSchedulingAlgoId(id: string): id is SchedulingAlgoId {
  return Object.prototype.hasOwnProperty.call(REGISTRY, id);
}

export function getScheduler(id: string): Scheduler | null {
  return isSchedulingAlgoId(id) ? REGISTRY[id] : null;
}

/**
 * Generates the trace for one scheduler id and input.
 */
export function generateSteps(id: string, input?: RawSchedulingInput): SchedulingStep[] {
  const scheduler = getScheduler(id);
  if (!scheduler) throw new Error(`Unknown scheduler "${id}"`);
  return scheduler.generateSteps(input);
}

/**
 * Runs the five comparable schedulers over the same workload.
 */
export function compareSchedulersOnWorkload(
  processes: ReadonlyArray<RawProcessInput>,
  { quantum = 4, preemptive = false }: { quantum?: number; preemptive?: boolean } = {},
): ComparisonRow[] {
  const baseInput = normalizeSchedulingInput({ processes, quantum, preemptive });

  return COMPARABLE_IDS.map((id) => {
    const steps = generateSteps(id, baseInput);
    const finalMetrics = steps[steps.length - 1].sched.metrics;
    return {
      id,
      avgWaiting: finalMetrics.avgWaiting,
      avgTurnaround: finalMetrics.avgTurnaround,
      avgResponse: finalMetrics.avgResponse,
      cpuUtilization: finalMetrics.cpuUtilization,
      throughput: finalMetrics.throughput,
      contextSwitches: finalMetrics.contextSwitches,
      totalTime: finalMetrics.totalTime,
    };
  });
}

export type {
  CodeLines,
  GanttSlice,
  NormalizedSchedulingInput,
  ProcessInput,
  ProcessSnapshot,
  ProcessState,
  RandomWorkloadOptions,
  RawProcessInput,
  RawSchedulingInput,
  ReadyQueueSnapshot,
  SchedPayload,
  SchedStepPartialSpec,
  SchedStepSpec,
  SchedulingAlgoId,
  SchedulingInput,
  SchedulingMetrics,
  SchedulingPreset,
  SchedulingStep,
  SchedulingStrategy,
  SimProcess,
  SimulationContext,
} from './simulationCore';

export {
  MAX_BURST,
  MAX_PROCESSES,
  MAX_QUANTUM,
  MIN_BURST,
  MIN_PROCESSES,
  MIN_QUANTUM,
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  buildSummaryFormula,
  cloneInput,
  computeMetrics,
  createSimProcesses,
  createSchedStep,
  formatMetric,
  generateRandomWorkload,
  normalizeSchedulingInput,
  recordGanttSlice,
  runSimulation,
  snapshotGantt,
  snapshotProcesses,
  snapshotReadyQueues,
} from './simulationCore';
