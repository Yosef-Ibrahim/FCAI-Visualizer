// @ts-check

// ── Scheduler registry ──────────────────────────────────────────────────────
// Each scheduler is a plain object: an id, its default workload, a step
// generator and the code-line table its strategy emits. Nothing here is
// instantiated, so importing the map has no side effects.

import { fcfsStrategy, generateFcfsSteps } from './fcfs.js';
import { generateMlfqSteps, mlfqStrategy } from './mlfq.js';
import { generateMlqSteps, mlqStrategy } from './mlq.js';
import { generatePrioritySteps, priorityStrategy } from './priority.js';
import { generateRoundRobinSteps, roundRobinStrategy } from './roundRobin.js';
import { generateSjfSteps, sjfStrategy } from './sjf.js';
import { generateSrtfSteps, srtfStrategy } from './srtf.js';
import {
  SCHEDULING_PRESETS,
  cloneInput,
  normalizeSchedulingInput,
} from './simulationCore.js';

/** @typedef {import('./simulationCore.js').SchedulingAlgoId} SchedulingAlgoId */

/**
 * @typedef {Object} Scheduler
 * @property {string} id
 * @property {() => any} defaultInput
 * @property {(input: any) => import('../../../domain/algorithms/Step').Step[]} generateSteps
 * @property {any} strategy
 */

/** @type {Record<string, Scheduler>} */
const REGISTRY = {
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
export const SCHEDULERS = Object.freeze(REGISTRY);

/** Display order of the scheduler tabs. */
export const SCHEDULER_IDS = Object.freeze(Object.keys(REGISTRY));

/** Algorithms the deterministic comparison panel runs. */
export const COMPARABLE_IDS = Object.freeze(['fcfs', 'sjf', 'srtf', 'priority', 'round-robin']);

/** @param {string} id */
export function getScheduler(id) {
  return REGISTRY[id] ?? null;
}

/**
 * Generates the trace for one scheduler id and input.
 * @param {string} id
 * @param {any} input
 */
export function generateSteps(id, input) {
  const scheduler = getScheduler(id);
  if (!scheduler) throw new Error(`Unknown scheduler "${id}"`);
  return scheduler.generateSteps(input);
}

/**
 * Runs the five comparable schedulers over the same workload.
 * @param {Array<{pid: string, arrival: number, burst: number, priority?: number, queue?: number}>} processes
 * @param {{ quantum?: number, preemptive?: boolean }} [options]
 */
export function compareSchedulersOnWorkload(processes, { quantum = 4, preemptive = false } = {}) {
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
} from './simulationCore.js';
