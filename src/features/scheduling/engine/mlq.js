// @ts-check

// ── Multilevel Queue ────────────────────────────────────────────────────────
// Selection rule: Q0 (foreground, Round Robin) always beats Q1 (background,
// FCFS); a Q0 arrival preempts a running background process.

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
  idle: sameLine(7),
  dispatchQ0: sameLine(10),
  runQ0: sameLine(11),
  expireQ0: sameLine(13),
  completeQ0: makeCodeLines(13, 14, 13, 13, 13),
  dispatchQ1: makeCodeLines(15, 16, 15, 15, 15),
  runQ1: makeCodeLines(17, 18, 17, 17, 17),
  preemptQ1: makeCodeLines(19, 20, 19, 19, 19),
  completeQ1: makeCodeLines(19, 21, 19, 19, 19),
  done: sameLine(22),
};

/** @param {any} ctx @returns {number} */
function nextQ0ArrivalAfter(ctx) {
  for (let i = ctx.nextIdx; i < ctx.ordered.length; i += 1) {
    if (ctx.ordered[i].queue === 0) return ctx.ordered[i].arrival;
  }
  return Infinity;
}

/** @type {any} */
export const mlqStrategy = {
  id: 'mlq',
  summaryLabel: 'MLQ',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.mlq[0].input),
  createQueues: () => [[], []],
  readyQueues: (/** @type {any} */ ctx) => [
    {
      level: 0,
      label: 'Q0 Foreground',
      policy: `RR (q=${ctx.input.quantum})`,
      pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid),
    },
    {
      level: 1,
      label: 'Q1 Background',
      policy: 'FCFS',
      pids: ctx.queues[1].map((/** @type {any} */ p) => p.pid),
    },
  ],
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized Multilevel Queue scheduler (Q0 RR q=${ctx.input.quantum}, Q1 FCFS) with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    if (p.queue === 0) ctx.queues[0].push(p);
    else ctx.queues[1].push(p);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} and entered Q${p.queue}.`,
    msgKey: 'scheduling:steps.arriveQueue',
    msgParams: { pid: p.pid, time: p.arrival, queue: `Q${p.queue}` },
    codeLines: LINES.arrive,
  }),
  selectLevel: (/** @type {any} */ ctx) => {
    if (ctx.queues[0].length > 0) return 0;
    if (ctx.queues[1].length > 0) return 1;
    return -1;
  },
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => ctx.queues[level].shift(),
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    if (level === 0) return Math.min(p.remaining, ctx.input.quantum);
    return Math.min(p.remaining, nextQ0ArrivalAfter(ctx) - ctx.time);
  },
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, level, level === 1);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    if (level === 0) {
      const policy = `RR (q=${ctx.input.quantum})`;
      const slice = Math.min(p.remaining, ctx.input.quantum);
      return {
        msg: `Dispatched ${p.pid} from Q0 (${policy}) at t=${ctx.time}.`,
        msgKey: 'scheduling:steps.dispatchQueue',
        msgParams: { pid: p.pid, time: ctx.time, queue: 'Q0', policy },
        codeLines: LINES.dispatchQ0,
        activeQueueLevel: 0,
        formulaHint: `Q0 Foreground (RR q=${ctx.input.quantum}) > Q1 Background (FCFS) | Slice = ${slice}`,
      };
    }
    return {
      msg: `Dispatched ${p.pid} from Q1 (FCFS) at t=${ctx.time} because Q0 is empty.`,
      msgKey: 'scheduling:steps.dispatchQueue',
      msgParams: { pid: p.pid, time: ctx.time, queue: 'Q1', policy: 'FCFS' },
      codeLines: LINES.dispatchQ1,
      activeQueueLevel: 1,
      formulaHint: `Q0 empty → dispatch Q1 Background (FCFS) | Response(${p.pid}) = ${p.response}`,
    };
  },
  runStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} in Q${level} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: level === 0 ? LINES.runQ0 : LINES.runQ1,
    activeQueueLevel: level,
  }),
  arrivalsAfterRun: true,
  afterRunArrivalArgs: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => ({
    runningPid: p.remaining > 0 ? p.pid : null,
    activeQueueLevel: p.remaining > 0 ? level : null,
  }),
  afterRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    if (p.remaining === 0) {
      ctx.completeRunning(p);
      return;
    }
    p.state = 'ready';
    ctx.running = null;

    if (level === 0) {
      ctx.queues[0].push(p);
      ctx.push({
        msg: `${p.pid}'s Q0 quantum expired at t=${ctx.time}; re-queued in Q0 (remaining=${p.remaining}).`,
        msgKey: 'scheduling:steps.quantumExpire',
        msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
        codeLines: LINES.expireQ0,
        phase: 'preempt',
        runningPid: null,
        activeQueueLevel: null,
        highlightPid: p.pid,
      });
      return;
    }

    ctx.queues[1].unshift(p);
    const incomingPid = ctx.queues[0][0] ? ctx.queues[0][0].pid : 'Q0';
    const reason = 'higher-priority Q0 foreground arrival';
    ctx.push({
      msg: `${incomingPid} preempted ${p.pid} at t=${ctx.time} (${reason}).`,
      msgKey: 'scheduling:steps.preempt',
      msgParams: { currentPid: p.pid, incomingPid, time: ctx.time, reason },
      codeLines: LINES.preemptQ1,
      phase: 'preempt',
      runningPid: null,
      activeQueueLevel: null,
      highlightPid: incomingPid,
      formulaHint: `Fixed priority Q0 > Q1: ${incomingPid} preempts ${p.pid}`,
    });
  },
  completeStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => ({
    msg: `${p.pid} completed at t=${p.finishTime} (TAT=${p.turnaround}, WT=${p.waiting}, RT=${p.response}).`,
    msgKey: 'scheduling:steps.complete',
    msgParams: {
      pid: p.pid,
      finish: p.finishTime,
      turnaround: p.turnaround,
      waiting: p.waiting,
      response: p.response,
    },
    codeLines: level === 0 ? LINES.completeQ0 : LINES.completeQ1,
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
export function generateMlqSteps(input) {
  return runSimulation(input, mlqStrategy);
}
