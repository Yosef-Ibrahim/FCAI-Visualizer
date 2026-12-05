// @ts-check

// ── Shortest-Job-First ──────────────────────────────────────────────────────
// Selection rule: among admitted processes, the smallest burst (ties by arrival).

import {
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  cloneInput,
  compareArrivalOrder,
  makeCodeLines,
  recordGanttSlice,
  runSimulation,
  sameLine,
} from './simulationCore.js';

const LINES = {
  init: sameLine(1),
  arrive: sameLine(3),
  idle: sameLine(6),
  dispatch: sameLine(9),
  run: sameLine(10),
  complete: sameLine(11),
  done: makeCodeLines(14, 13, 14, 14, 14),
};

/** @param {any} a @param {any} b */
function compareBurstOrder(a, b) {
  return a.burst - b.burst || compareArrivalOrder(a, b);
}

/** @type {any} */
export const sjfStrategy = {
  id: 'sjf',
  summaryLabel: 'SJF',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.sjf[0].input),
  createQueues: () => [[]],
  readyQueues: (/** @type {any} */ ctx) => {
    ctx.queues[0].sort(compareBurstOrder);
    return [
      { level: 0, label: 'Ready Queue', policy: 'SJF', pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid) },
    ];
  },
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized SJF scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    ctx.queues[0].push(p);
    ctx.queues[0].sort(compareBurstOrder);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
  }),
  selectLevel: (/** @type {any} */ ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => {
    ctx.queues[level].sort(compareBurstOrder);
    return ctx.queues[level].shift();
  },
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p) => p.remaining,
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `Dispatched shortest job ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Shortest ready burst = ${p.burst} | Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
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
export function generateSjfSteps(input) {
  return runSimulation(input, sjfStrategy);
}
