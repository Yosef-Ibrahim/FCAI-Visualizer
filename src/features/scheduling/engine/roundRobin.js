// @ts-check

// ── Round Robin ─────────────────────────────────────────────────────────────
// Selection rule: FIFO order, at most one quantum per turn; a process that
// still has work returns to the tail of the queue.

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
  arrive: sameLine(4),
  idle: sameLine(6),
  dispatch: sameLine(9),
  run: sameLine(11),
  quantumExpire: sameLine(14),
  complete: sameLine(15),
  done: makeCodeLines(17, 16, 17, 17, 17),
};

/** @type {any} */
export const roundRobinStrategy = {
  id: 'round-robin',
  summaryLabel: 'Round Robin',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS['round-robin'][0].input),
  createQueues: () => [[]],
  readyQueues: (/** @type {any} */ ctx) => [
    {
      level: 0,
      label: 'Ready Queue',
      policy: `RR (q=${ctx.input.quantum})`,
      pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid),
    },
  ],
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized Round Robin scheduler (q=${ctx.input.quantum}) with ${ctx.simProcs.length} processes.`,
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
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p) => Math.min(p.remaining, ctx.input.quantum),
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    const slice = Math.min(p.remaining, ctx.input.quantum);
    return {
      msg: `Dispatched ${p.pid} at t=${ctx.time} with quantum q=${ctx.input.quantum} (remaining=${p.remaining}).`,
      msgKey: 'scheduling:steps.dispatchQuantum',
      msgParams: { pid: p.pid, time: ctx.time, quantum: ctx.input.quantum, remaining: p.remaining },
      codeLines: LINES.dispatch,
      formulaHint: `Slice = min(remaining=${p.remaining}, q=${ctx.input.quantum}) = ${slice}`,
    };
  },
  runStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  // Arrivals that happen exactly at the slice boundary must be queued before
  // the expired process returns to the tail.
  arrivalsAfterRun: true,
  afterRunArrivalArgs: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    runningPid: p.remaining > 0 ? p.pid : null,
  }),
  afterRun: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    if (p.remaining > 0) {
      p.state = 'ready';
      ctx.queues[0].push(p);
      ctx.running = null;
      ctx.push({
        msg: `${p.pid}'s time quantum expired at t=${ctx.time}; re-queued with remaining=${p.remaining}.`,
        msgKey: 'scheduling:steps.quantumExpire',
        msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
        codeLines: LINES.quantumExpire,
        phase: 'preempt',
        runningPid: null,
        highlightPid: p.pid,
        formulaHint: `Quantum expired: remaining(${p.pid}) = ${p.remaining} > 0 → tail of ready queue`,
      });
      return;
    }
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
export function generateRoundRobinSteps(input) {
  return runSimulation(input, roundRobinStrategy);
}
