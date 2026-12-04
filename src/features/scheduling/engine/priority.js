// @ts-check

// ── Priority scheduling ─────────────────────────────────────────────────────
// Selection rule: the smallest priority number wins (1 is highest). When the
// input asks for preemption, a higher-priority arrival takes the CPU.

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
function comparePriorityOrder(a, b) {
  return a.priority - b.priority || compareArrivalOrder(a, b);
}

/** @param {any} input */
function policyLabel(input) {
  return input.preemptive ? 'Priority (Preemptive)' : 'Priority';
}

/** @type {any} */
export const priorityStrategy = {
  id: 'priority',
  summaryLabel: 'Priority Scheduling',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.priority[0].input),
  createQueues: () => [[]],
  readyQueues: (/** @type {any} */ ctx) => {
    ctx.queues[0].sort(comparePriorityOrder);
    return [
      {
        level: 0,
        label: 'Ready Queue',
        policy: policyLabel(ctx.input),
        pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid),
      },
    ];
  },
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized ${policyLabel(ctx.input)} scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    ctx.queues[0].push(p);
    ctx.queues[0].sort(comparePriorityOrder);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}, priority=${p.priority}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
    runningPid: ctx.running ? ctx.running.pid : null,
  }),
  preempt: (/** @type {any} */ ctx) => {
    if (!ctx.input.preemptive || !ctx.running) return null;
    const queue = ctx.queues[0];
    queue.sort(comparePriorityOrder);
    if (queue.length === 0) return null;
    const challenger = queue[0];
    const prev = ctx.running;
    if (!(challenger.priority < prev.priority)) return null;

    const reason = `higher priority (${challenger.priority} < ${prev.priority})`;
    prev.state = 'ready';
    queue.push(prev);
    queue.sort(comparePriorityOrder);
    ctx.running = null;
    return {
      msg: `${challenger.pid} preempted ${prev.pid} at t=${ctx.time} (${reason}).`,
      msgKey: 'scheduling:steps.preempt',
      msgParams: { currentPid: prev.pid, incomingPid: challenger.pid, time: ctx.time, reason },
      codeLines: LINES.preempt,
      runningPid: null,
      highlightPid: challenger.pid,
      formulaHint: `Preempt: priority(${challenger.pid})=${challenger.priority} < priority(${prev.pid})=${prev.priority}`,
    };
  },
  selectLevel: (/** @type {any} */ ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => {
    ctx.queues[level].sort(comparePriorityOrder);
    return ctx.queues[level].shift();
  },
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    if (!ctx.input.preemptive) return p.remaining;
    const nextArrival = ctx.nextIdx < ctx.ordered.length ? ctx.ordered[ctx.nextIdx].arrival : Infinity;
    return Math.min(p.remaining, nextArrival - ctx.time);
  },
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, true);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `Dispatched ${p.pid} at t=${ctx.time} (priority=${p.priority}).`,
    msgKey: 'scheduling:steps.dispatchPriority',
    msgParams: { pid: p.pid, time: ctx.time, priority: p.priority },
    codeLines: LINES.dispatch,
    formulaHint: `Highest priority = ${p.priority} (smaller is higher) | Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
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
export function generatePrioritySteps(input) {
  return runSimulation(input, priorityStrategy);
}
