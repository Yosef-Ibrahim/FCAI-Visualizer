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
} from './simulationCore.js';

const LINES = {
  init: sameLine(2),
  arrive: sameLine(3),
  idle: sameLine(5),
  dispatch: sameLine(7),
  run: sameLine(8),
  complete: sameLine(9),
  done: makeCodeLines(12, 11, 12, 12, 12),
};

/** @type {any} */
export const fcfsStrategy = {
  id: 'fcfs',
  summaryLabel: 'FCFS',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.fcfs[0].input),
  createQueues: () => [[]],
  readyQueues: (/** @type {any} */ ctx) => [
    { level: 0, label: 'Ready Queue', policy: 'FCFS', pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid) },
  ],
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized FCFS scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    ctx.queues[0].push(p);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
  }),
  selectLevel: (/** @type {any} */ ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => ctx.queues[level].shift(),
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p) => p.remaining,
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `Dispatched ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
  }),
  runStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  afterRun: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    ctx.completeRunning(p);
  },
  completeStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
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
  idleStep: (/** @type {any} */ ctx, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `CPU idle from t=${start} to t=${end} waiting for next arrival.`,
    msgKey: 'scheduling:steps.idle',
    msgParams: { start, end },
    codeLines: LINES.idle,
  }),
};

/** @param {any} input */
export function generateFcfsSteps(input) {
  return runSimulation(input, fcfsStrategy);
}
