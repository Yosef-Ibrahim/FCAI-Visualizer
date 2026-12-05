// @ts-check

// ── Shortest-Remaining-Time-First ───────────────────────────────────────────
// Selection rule: the smallest remaining time wins, and a newly admitted
// process preempts the CPU as soon as it is strictly shorter.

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
  preempt: sameLine(10),
  run: sameLine(12),
  complete: sameLine(14),
  done: makeCodeLines(16, 15, 16, 16, 16),
};

/** @param {any} a @param {any} b */
function compareRemainingOrder(a, b) {
  return a.remaining - b.remaining || compareArrivalOrder(a, b);
}

/** @type {any} */
export const srtfStrategy = {
  id: 'srtf',
  summaryLabel: 'SRTF',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.srtf[0].input),
  createQueues: () => [[]],
  readyQueues: (/** @type {any} */ ctx) => {
    ctx.queues[0].sort(compareRemainingOrder);
    return [
      { level: 0, label: 'Ready Queue', policy: 'SRTF', pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid) },
    ];
  },
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized SRTF scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    ctx.queues[0].push(p);
    ctx.queues[0].sort(compareRemainingOrder);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
    runningPid: ctx.running ? ctx.running.pid : null,
  }),
  preempt: (/** @type {any} */ ctx) => {
    if (!ctx.running) return null;
    const queue = ctx.queues[0];
    queue.sort(compareRemainingOrder);
    if (queue.length === 0) return null;
    const challenger = queue[0];
    const prev = ctx.running;
    if (!(challenger.remaining < prev.remaining)) return null;

    const reason = `shorter remaining time (${challenger.remaining} < ${prev.remaining})`;
    prev.state = 'ready';
    queue.push(prev);
    queue.sort(compareRemainingOrder);
    ctx.running = null;
    return {
      msg: `${challenger.pid} preempted ${prev.pid} at t=${ctx.time} (${reason}).`,
      msgKey: 'scheduling:steps.preempt',
      msgParams: { currentPid: prev.pid, incomingPid: challenger.pid, time: ctx.time, reason },
      codeLines: LINES.preempt,
      runningPid: null,
      highlightPid: challenger.pid,
      formulaHint: `Preempt: remaining(${challenger.pid})=${challenger.remaining} < remaining(${prev.pid})=${prev.remaining}`,
    };
  },
  selectLevel: (/** @type {any} */ ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => {
    ctx.queues[level].sort(compareRemainingOrder);
    return ctx.queues[level].shift();
  },
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    const nextArrival = ctx.nextIdx < ctx.ordered.length ? ctx.ordered[ctx.nextIdx].arrival : Infinity;
    return Math.min(p.remaining, nextArrival - ctx.time);
  },
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, true);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `Dispatched ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Shortest remaining = ${p.remaining} | Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
  }),
  runStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  afterRun: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    if (p.remaining === 0) ctx.completeRunning(p);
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
export function generateSrtfSteps(input) {
  return runSimulation(input, srtfStrategy);
}
