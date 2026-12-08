// @ts-check

// ── First-Come, First-Served ────────────────────────────────────────────────
// Selection rule: the head of the FIFO ready queue, run to completion.

import {
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  cloneInput,
  makeCodeLines,
  recordGanttSlice,
  runSimulation,
  sameLine,
} from './simulationCore';
import type { RawSchedulingInput, SchedulingStep, SchedulingStrategy } from './simulationCore';

const LINES = {
  init: sameLine(2),
  arrive: sameLine(3),
  idle: sameLine(5),
  dispatch: sameLine(7),
  run: sameLine(8),
  complete: sameLine(9),
  done: makeCodeLines(12, 11, 12, 12, 12),
};

export const fcfsStrategy: SchedulingStrategy = {
  id: 'fcfs',
  summaryLabel: 'FCFS',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.fcfs[0].input),
  createQueues: () => [[]],
  readyQueues: (ctx) => [
    { level: 0, label: 'Ready Queue', policy: 'FCFS', pids: ctx.queues[0].map((p) => p.pid) },
  ],
  initStep: (ctx) => ({
    msg: `Initialized FCFS scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (ctx, p) => {
    ctx.queues[0].push(p);
  },
  arriveStep: (_ctx, p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
  }),
  selectLevel: (ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (ctx, level) => ctx.queues[level].shift(),
  sliceLength: (_ctx, p) => p.remaining,
  recordRun: (ctx, p, _level, start, end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (ctx, p) => ({
    msg: `Dispatched ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
  }),
  runStep: (_ctx, p, _level, start, end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  afterRun: (ctx, p) => {
    ctx.completeRunning(p);
  },
  completeStep: (_ctx, p) => ({
    msg: `${p.pid} completed at t=${p.finishTime} (TAT=${p.turnaround}, WT=${p.waiting}, RT=${p.response}).`,
    msgKey: 'scheduling:steps.complete',
    msgParams: {
      pid: p.pid,
      finish: p.finishTime,
      turnaround: p.turnaround,
      waiting: p.waiting,
      response: p.response,
    },
    codeLines: LINES.complete,
    formulaHint: buildCompletionFormula(p),
  }),
  idleStep: (_ctx, start, end) => ({
    msg: `CPU idle from t=${start} to t=${end} waiting for next arrival.`,
    msgKey: 'scheduling:steps.idle',
    msgParams: { start, end },
    codeLines: LINES.idle,
  }),
};

export function generateFcfsSteps(input?: RawSchedulingInput): SchedulingStep[] {
  return runSimulation(input, fcfsStrategy);
}
