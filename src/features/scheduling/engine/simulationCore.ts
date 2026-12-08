// @ts-check

// ── Shared CPU scheduling simulation core ───────────────────────────────────
// Every scheduler in this folder is nothing but a selection rule: which ready
// process runs, when it may be preempted, how long a slice lasts and which
// queue it returns to. The event loop, snapshots, metrics and step emission
// live here exactly once.
//
// Step payloads keep the legacy `sched` shape so the Gantt, ready-queue and
// trace views (2D and 3D) read the same data.

import { createStep } from '../../../shared/step';
import type { Step } from '../../../shared/step';

export const MIN_PROCESSES = 1;
export const MAX_PROCESSES = 8;
export const MIN_BURST = 1;
export const MAX_BURST = 100;
export const MIN_QUANTUM = 1;
export const MAX_QUANTUM = 30;

export type SchedulingAlgoId = 'fcfs' | 'sjf' | 'srtf' | 'priority' | 'round-robin' | 'mlq' | 'mlfq';

export type ProcessInput = {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
  queue: number;
};

export type RawProcessInput = {
  pid?: unknown;
  arrival?: unknown;
  burst?: unknown;
  priority?: unknown;
  queue?: unknown;
};

export type SchedulingInput = {
  processes: ProcessInput[];
  quantum?: number;
  preemptive?: boolean;
  mlfqQuanta?: [number, number];
};

export type NormalizedSchedulingInput = {
  processes: ProcessInput[];
  quantum: number;
  preemptive: boolean;
  mlfqQuanta: [number, number];
};

export type RawSchedulingInput =
  | {
      processes?: ReadonlyArray<RawProcessInput>;
      quantum?: unknown;
      preemptive?: unknown;
      mlfqQuanta?: unknown;
    }
  | ReadonlyArray<RawProcessInput>
  | null
  | undefined;

export interface SchedulingPreset {
  id: string;
  labelKey: string;
  input: SchedulingInput;
}

export type ProcessState = 'new' | 'ready' | 'running' | 'done';

export interface SimProcess {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
  queue: number;
  remaining: number;
  startTime: number | null;
  finishTime: number | null;
  turnaround: number | null;
  waiting: number | null;
  response: number | null;
  state: ProcessState;
  origIndex: number;
  sliceLeft?: number;
}

export type ProcessSnapshot = {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
  queue: number;
  remaining: number;
  startTime: number | null;
  finishTime: number | null;
  turnaround: number | null;
  waiting: number | null;
  response: number | null;
  state: ProcessState;
};

export interface GanttSlice {
  pid: string;
  start: number;
  end: number;
  queueLevel: number | null;
}

export interface ReadyQueueSnapshot {
  level: number;
  label: string;
  policy: string;
  pids: string[];
}

export interface SchedulingMetrics {
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
  totalTime: number;
  busyTime: number;
}

export interface CodeLines {
  js: number;
  python: number;
  cpp: number;
  java: number;
  csharp: number;
  [key: string]: number;
}

export interface SchedPayload {
  time: number;
  phase: string;
  runningPid: string | null;
  activeQueueLevel: number | null;
  readyQueues: ReadyQueueSnapshot[];
  gantt: GanttSlice[];
  processes: ProcessSnapshot[];
  metrics: SchedulingMetrics;
  highlightPid: string | null;
  formulaHint: string;
}

export interface SchedulingStep extends Step {
  msg: string;
  msgKey: string;
  msgParams: Record<string, unknown>;
  codeLine: number;
  codeLines: CodeLines;
  sched: SchedPayload;
}

export interface SchedStepPartialSpec {
  msg?: string;
  msgKey: string;
  msgParams?: Record<string, unknown>;
  codeLines: CodeLines;
  phase?: string;
  runningPid?: string | null;
  activeQueueLevel?: number | null;
  highlightPid?: string | null;
  formulaHint?: string;
}

export interface SchedStepSpec extends SchedStepPartialSpec {
  time: number;
  phase: string;
  readyQueues?: ReadyQueueSnapshot[];
  gantt?: GanttSlice[];
  simProcs: SimProcess[];
  busyTime: number;
  contextSwitches: number;
}

export interface SimulationContext {
  input: NormalizedSchedulingInput;
  simProcs: SimProcess[];
  ordered: SimProcess[];
  steps: SchedulingStep[];
  gantt: GanttSlice[];
  time: number;
  busyTime: number;
  contextSwitches: number;
  lastRunningPid: string | null;
  nextIdx: number;
  completed: number;
  running: SimProcess | null;
  runningLevel: number;
  queues: SimProcess[][];
  push: (spec: SchedStepPartialSpec & { phase: string }) => void;
  completeRunning: (p: SimProcess) => void;
}

export interface SchedulingStrategy {
  id: SchedulingAlgoId;
  summaryLabel: string;
  LINES: Record<string, CodeLines> & { done: CodeLines };
  defaultInput: SchedulingInput;
  createQueues: () => SimProcess[][];
  readyQueues: (ctx: SimulationContext) => ReadyQueueSnapshot[];
  initStep: (ctx: SimulationContext) => SchedStepPartialSpec;
  admit: (ctx: SimulationContext, p: SimProcess) => void;
  arriveStep: (ctx: SimulationContext, p: SimProcess) => SchedStepPartialSpec;
  preempt?: (ctx: SimulationContext) => SchedStepPartialSpec | null;
  selectLevel: (ctx: SimulationContext) => number;
  take: (ctx: SimulationContext, level: number) => SimProcess | undefined;
  sliceLength: (ctx: SimulationContext, p: SimProcess, level: number) => number;
  consumeAllowance?: (ctx: SimulationContext, p: SimProcess, level: number, slice: number) => void;
  recordRun: (ctx: SimulationContext, p: SimProcess, level: number, start: number, end: number) => void;
  dispatchStep: (ctx: SimulationContext, p: SimProcess, level: number) => SchedStepPartialSpec;
  runStep: (ctx: SimulationContext, p: SimProcess, level: number, start: number, end: number) => SchedStepPartialSpec;
  arrivalsAfterRun?: boolean;
  afterRunArrivalArgs?: (
    ctx: SimulationContext,
    p: SimProcess,
    level: number,
  ) => { runningPid?: string | null; activeQueueLevel?: number | null };
  afterRun: (ctx: SimulationContext, p: SimProcess, level: number) => void;
  completeStep: (ctx: SimulationContext, p: SimProcess, level: number) => SchedStepPartialSpec;
  idleStep: (ctx: SimulationContext, start: number, end: number) => SchedStepPartialSpec;
}

export interface RandomWorkloadOptions {
  rng?: () => number;
  quantum?: number;
  preemptive?: boolean;
  mlfqQuanta?: [number, number];
}

function makeProc(pid: string, arrival: number, burst: number, priority = 1, queue = 0): ProcessInput {
  return { pid, arrival, burst, priority, queue };
}

export const SCHEDULING_PRESETS: Record<SchedulingAlgoId, SchedulingPreset[]> = {
  fcfs: [
    {
      id: 'fcfsSlide11',
      labelKey: 'presets.fcfsSlide11',
      input: {
        processes: [
          makeProc('P1', 0, 24),
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
        ],
      },
    },
    {
      id: 'fcfsConvoy',
      labelKey: 'presets.fcfsConvoy',
      input: {
        processes: [
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
          makeProc('P1', 0, 24),
        ],
      },
    },
    {
      id: 'fcfsIdle',
      labelKey: 'presets.fcfsIdle',
      input: {
        processes: [
          makeProc('P1', 0, 4),
          makeProc('P2', 6, 3),
          makeProc('P3', 7, 2),
        ],
      },
    },
  ],
  sjf: [
    {
      id: 'sjfSlide19',
      labelKey: 'presets.sjfSlide19',
      input: {
        processes: [
          makeProc('P1', 0, 7),
          makeProc('P2', 2, 4),
          makeProc('P3', 4, 1),
          makeProc('P4', 5, 4),
        ],
      },
    },
    {
      id: 'sjfSlide14',
      labelKey: 'presets.sjfSlide14',
      input: {
        processes: [
          makeProc('P1', 0, 6),
          makeProc('P2', 0, 8),
          makeProc('P3', 0, 7),
          makeProc('P4', 0, 3),
        ],
      },
    },
  ],
  srtf: [
    {
      id: 'srtfSlide20',
      labelKey: 'presets.srtfSlide20',
      input: {
        processes: [
          makeProc('P1', 0, 7),
          makeProc('P2', 2, 4),
          makeProc('P3', 4, 1),
          makeProc('P4', 5, 4),
        ],
      },
    },
    {
      id: 'srtfSlide21',
      labelKey: 'presets.srtfSlide21',
      input: {
        processes: [
          makeProc('P1', 0, 8),
          makeProc('P2', 1, 4),
          makeProc('P3', 2, 9),
          makeProc('P4', 3, 5),
        ],
      },
    },
  ],
  priority: [
    {
      id: 'prioSlide23',
      labelKey: 'presets.prioSlide23',
      input: {
        processes: [
          makeProc('P1', 0, 10, 3),
          makeProc('P2', 0, 1, 1),
          makeProc('P3', 0, 2, 4),
          makeProc('P4', 0, 1, 5),
          makeProc('P5', 0, 5, 2),
        ],
        preemptive: false,
      },
    },
    {
      id: 'prioPreemptive',
      labelKey: 'presets.prioPreemptive',
      input: {
        processes: [
          makeProc('P1', 0, 8, 3),
          makeProc('P2', 1, 4, 1),
          makeProc('P3', 2, 3, 2),
          makeProc('P4', 4, 2, 4),
        ],
        preemptive: true,
      },
    },
  ],
  'round-robin': [
    {
      id: 'rrSlide25',
      labelKey: 'presets.rrSlide25',
      input: {
        processes: [
          makeProc('P1', 0, 24),
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
        ],
        quantum: 4,
      },
    },
    {
      id: 'rrSlide26',
      labelKey: 'presets.rrSlide26',
      input: {
        processes: [
          makeProc('P1', 0, 53),
          makeProc('P2', 0, 17),
          makeProc('P3', 0, 68),
          makeProc('P4', 0, 24),
        ],
        quantum: 20,
      },
    },
    {
      id: 'rrSlide39',
      labelKey: 'presets.rrSlide39',
      input: {
        processes: [
          makeProc('P1', 0, 10),
          makeProc('P2', 0, 29),
          makeProc('P3', 0, 3),
          makeProc('P4', 0, 7),
          makeProc('P5', 0, 12),
        ],
        quantum: 10,
      },
    },
  ],
  mlq: [
    {
      id: 'mlqDefault',
      labelKey: 'presets.mlqDefault',
      input: {
        processes: [
          makeProc('P1', 0, 8, 1, 0),
          makeProc('P2', 1, 6, 1, 1),
          makeProc('P3', 2, 5, 1, 0),
          makeProc('P4', 3, 4, 1, 1),
          makeProc('P5', 6, 3, 1, 0),
        ],
        quantum: 4,
      },
    },
  ],
  mlfq: [
    {
      id: 'mlfqSlide32',
      labelKey: 'presets.mlfqSlide32',
      input: {
        processes: [
          makeProc('P1', 0, 26),
          makeProc('P2', 2, 6),
          makeProc('P3', 5, 12),
          makeProc('P4', 10, 4),
        ],
        mlfqQuanta: [8, 16],
      },
    },
  ],
};

function toClampedInt(value: unknown, fallback: number, min: number, max = Number.MAX_SAFE_INTEGER): number {
  if (value === '' || value === null || value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const rounded = Math.round(parsed);
  if (rounded < min) return min;
  if (max !== undefined && rounded > max) return max;
  return rounded;
}

function isProcessArray(input: RawSchedulingInput): input is ReadonlyArray<RawProcessInput> {
  return Array.isArray(input);
}

/**
 * Clamps a raw scheduling workload into the ranges every engine expects.
 */
export function normalizeSchedulingInput(input?: RawSchedulingInput): NormalizedSchedulingInput {
  const inputObj = input && !isProcessArray(input) ? input : undefined;
  const rawList: ReadonlyArray<RawProcessInput> = isProcessArray(input)
    ? input
    : Array.isArray(inputObj?.processes)
      ? inputObj.processes
      : [];

  const sliced = rawList.slice(0, MAX_PROCESSES);
  const usedPids = new Set<string>();

  const processes: ProcessInput[] = sliced.map((raw, idx) => {
    const basePid =
      typeof raw?.pid === 'string' && raw.pid.trim().length > 0
        ? raw.pid.trim()
        : `P${idx + 1}`;
    let pid = basePid;
    let suffix = 2;
    while (usedPids.has(pid)) {
      pid = `${basePid}_${suffix}`;
      suffix += 1;
    }
    usedPids.add(pid);

    return {
      pid,
      arrival: toClampedInt(raw?.arrival, 0, 0),
      burst: toClampedInt(raw?.burst, 1, MIN_BURST, MAX_BURST),
      priority: toClampedInt(raw?.priority, 1, 1),
      queue: toClampedInt(raw?.queue, 0, 0, 1),
    };
  });

  if (processes.length < MIN_PROCESSES) {
    processes.push(makeProc('P1', 0, 4, 1, 0));
  }

  const quantum = toClampedInt(inputObj?.quantum, 4, MIN_QUANTUM, MAX_QUANTUM);
  const preemptive = Boolean(inputObj?.preemptive);
  const rawQuanta: unknown[] = Array.isArray(inputObj?.mlfqQuanta) ? inputObj.mlfqQuanta : [];
  const mlfqQuanta: [number, number] = [
    toClampedInt(rawQuanta[0], 8, MIN_QUANTUM, MAX_QUANTUM),
    toClampedInt(rawQuanta[1], 16, MIN_QUANTUM, MAX_QUANTUM),
  ];

  return { processes, quantum, preemptive, mlfqQuanta };
}

/** Deep copy of a scheduling input (the only clone helper in the feature). */
export function cloneInput<T extends SchedulingInput>(input: T): T {
  const mlfqQuanta: [number, number] | undefined = input.mlfqQuanta
    ? [input.mlfqQuanta[0], input.mlfqQuanta[1]]
    : undefined;
  return {
    ...input,
    processes: (input.processes || []).map((p) => ({ ...p })),
    ...(mlfqQuanta ? { mlfqQuanta } : {}),
  };
}

export function createSimProcesses(normalizedProcesses: ProcessInput[]): SimProcess[] {
  return normalizedProcesses.map((p, origIndex) => ({
    pid: p.pid,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority,
    queue: p.queue,
    remaining: p.burst,
    startTime: null,
    finishTime: null,
    turnaround: null,
    waiting: null,
    response: null,
    state: 'new',
    origIndex,
  }));
}

export function compareArrivalOrder(a: SimProcess, b: SimProcess): number {
  return a.arrival - b.arrival || a.origIndex - b.origIndex;
}

/**
 * Records a Gantt slice, optionally merging it into an adjacent identical one.
 */
export function recordGanttSlice(
  gantt: GanttSlice[],
  pid: string,
  start: number,
  end: number,
  queueLevel: number | null = null,
  mergeAdjacent = false,
): void {
  if (end <= start) return;
  const last = gantt[gantt.length - 1];
  if (
    mergeAdjacent &&
    last &&
    last.pid === pid &&
    last.end === start &&
    (last.queueLevel ?? null) === (queueLevel ?? null)
  ) {
    last.end = end;
    return;
  }
  gantt.push({ pid, start, end, queueLevel: queueLevel ?? null });
}

export function computeMetrics(
  simProcs: SimProcess[],
  time: number,
  busyTime: number,
  contextSwitches: number,
): SchedulingMetrics {
  const completed = simProcs.filter((p) => p.finishTime !== null);
  const started = simProcs.filter((p) => p.startTime !== null);

  const avgWaiting =
    completed.length > 0
      ? completed.reduce((sum, p) => sum + (p.waiting ?? 0), 0) / completed.length
      : 0;
  const avgTurnaround =
    completed.length > 0
      ? completed.reduce((sum, p) => sum + (p.turnaround ?? 0), 0) / completed.length
      : 0;
  const avgResponse =
    started.length > 0
      ? started.reduce((sum, p) => sum + (p.response ?? 0), 0) / started.length
      : 0;
  const cpuUtilization = time > 0 ? (busyTime / time) * 100 : 0;
  const throughput = time > 0 ? completed.length / time : 0;

  return {
    avgWaiting,
    avgTurnaround,
    avgResponse,
    cpuUtilization,
    throughput,
    contextSwitches,
    totalTime: time,
    busyTime,
  };
}

export function snapshotProcesses(simProcs: SimProcess[]): ProcessSnapshot[] {
  return simProcs.map((p) => ({
    pid: p.pid,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority,
    queue: p.queue,
    remaining: p.remaining,
    startTime: p.startTime,
    finishTime: p.finishTime,
    turnaround: p.turnaround,
    waiting: p.waiting,
    response: p.response,
    state: p.state,
  }));
}

export function snapshotReadyQueues(readyQueues: ReadyQueueSnapshot[]): ReadyQueueSnapshot[] {
  return readyQueues.map((q) => ({
    level: q.level,
    label: q.label,
    policy: q.policy,
    pids: [...q.pids],
  }));
}

export function snapshotGantt(gantt: GanttSlice[]): GanttSlice[] {
  return gantt.map((seg) => ({
    pid: seg.pid,
    start: seg.start,
    end: seg.end,
    queueLevel: seg.queueLevel ?? null,
  }));
}

export function buildCompletionFormula(p: SimProcess): string {
  return (
    `Turnaround(${p.pid}) = ${p.finishTime} - ${p.arrival} = ${p.turnaround} | ` +
    `Waiting(${p.pid}) = ${p.finishTime} - (${p.arrival} + ${p.burst}) = ${p.waiting} | ` +
    `Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`
  );
}

export function buildSummaryFormula(
  metrics: Pick<SchedulingMetrics, 'avgWaiting' | 'avgTurnaround' | 'avgResponse' | 'cpuUtilization'>,
): string {
  return (
    `Avg Waiting = ${formatMetric(metrics.avgWaiting)} | ` +
    `Avg Turnaround = ${formatMetric(metrics.avgTurnaround)} | ` +
    `Avg Response = ${formatMetric(metrics.avgResponse)} | ` +
    `CPU Util = ${formatMetric(metrics.cpuUtilization)}%`
  );
}

/**
 * Single number formatter used by the engines and the UI.
 */
export function formatMetric(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

export function makeCodeLines(js: number, python: number, cpp: number, java: number, csharp: number): CodeLines {
  return { js, python, cpp, java, csharp };
}

export function sameLine(line: number): CodeLines {
  return { js: line, python: line, cpp: line, java: line, csharp: line };
}

function randInt(min: number, max: number, rng: () => number = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Builds a random workload that every scheduler can consume.
 */
export function generateRandomWorkload(
  algoId = 'fcfs',
  count = 4,
  options: RandomWorkloadOptions = {},
): NormalizedSchedulingInput {
  const rng = typeof options.rng === 'function' ? options.rng : Math.random;
  const safeCount = Math.min(MAX_PROCESSES, Math.max(2, Math.floor(Number(count) || 4)));
  const isMlfq = algoId === 'mlfq';
  const isMlq = algoId === 'mlq';

  let arrival = 0;
  const processes: ProcessInput[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    if (i > 0) {
      arrival += randInt(0, 3, rng);
    }
    const burst = isMlfq
      ? (i === 0 ? randInt(16, 28, rng) : randInt(3, 18, rng))
      : randInt(2, 12, rng);
    const priority = randInt(1, Math.max(4, safeCount), rng);
    let queue = 0;
    if (isMlq) {
      if (i === 0) queue = 0;
      else if (i === 1) queue = 1;
      else queue = randInt(0, 1, rng);
    }
    processes.push(makeProc(`P${i + 1}`, arrival, burst, priority, queue));
  }

  return {
    processes,
    quantum: options.quantum ?? 4,
    preemptive: Boolean(options.preemptive),
    mlfqQuanta: options.mlfqQuanta ?? [8, 16],
  };
}

/**
 * Creates one immutable step.
 */
export function createSchedStep({
  msg = '',
  msgKey,
  msgParams = {},
  codeLines,
  time,
  phase,
  runningPid = null,
  activeQueueLevel = null,
  readyQueues = [],
  gantt = [],
  simProcs,
  busyTime,
  contextSwitches,
  highlightPid = null,
  formulaHint = '',
}: SchedStepSpec): SchedulingStep {
  const metrics = computeMetrics(simProcs, time, busyTime, contextSwitches);
  return createStep({
    msg,
    msgKey,
    msgParams,
    codeLine: codeLines.js,
    codeLines: { ...codeLines },
    sched: {
      time,
      phase,
      runningPid,
      activeQueueLevel,
      readyQueues: snapshotReadyQueues(readyQueues),
      gantt: snapshotGantt(gantt),
      processes: snapshotProcesses(simProcs),
      metrics,
      highlightPid,
      formulaHint,
    },
  }) as SchedulingStep;
}

/**
 * Runs a scheduler strategy over a workload and returns its trace.
 *
 * A strategy owns only its selection rule plus its code-line table; the loop,
 * idle handling, context counting, snapshots and metrics are shared.
 */
export function runSimulation(rawInput: RawSchedulingInput, strategy: SchedulingStrategy): SchedulingStep[] {
  const input = normalizeSchedulingInput(rawInput ?? strategy.defaultInput);
  const simProcs = createSimProcesses(input.processes);
  const ordered = [...simProcs].sort(compareArrivalOrder);

  const ctx: SimulationContext = {
    input,
    simProcs,
    ordered,
    steps: [],
    gantt: [],
    time: 0,
    busyTime: 0,
    contextSwitches: 0,
    lastRunningPid: null,
    nextIdx: 0,
    completed: 0,
    running: null,
    runningLevel: 0,
    queues: strategy.createQueues(),
    push: () => {},
    completeRunning: () => {},
  };

  const readyQueues = (): ReadyQueueSnapshot[] => strategy.readyQueues(ctx);
  ctx.push = (spec) => {
    ctx.steps.push(createSchedStep({
      ...spec,
      readyQueues: readyQueues(),
      gantt: ctx.gantt,
      simProcs,
      busyTime: ctx.busyTime,
      contextSwitches: ctx.contextSwitches,
      time: ctx.time,
    }));
  };

  const enqueueArrivals = (extra: { runningPid?: string | null; activeQueueLevel?: number | null } = {}): void => {
    while (ctx.nextIdx < ordered.length && ordered[ctx.nextIdx].arrival <= ctx.time) {
      const p = ordered[ctx.nextIdx++];
      p.state = 'ready';
      strategy.admit(ctx, p);
      ctx.push({
        ...strategy.arriveStep(ctx, p),
        phase: 'arrive',
        ...('runningPid' in extra ? { runningPid: extra.runningPid } : {}),
        ...('activeQueueLevel' in extra ? { activeQueueLevel: extra.activeQueueLevel } : {}),
        highlightPid: p.pid,
      });
    }
  };

  ctx.completeRunning = (p) => {
    p.finishTime = ctx.time;
    p.turnaround = p.finishTime - p.arrival;
    p.waiting = p.turnaround - p.burst;
    p.state = 'done';
    ctx.completed += 1;
    ctx.running = null;
    ctx.push({
      ...strategy.completeStep(ctx, p, ctx.runningLevel),
      phase: 'complete',
      highlightPid: p.pid,
    });
  };

  ctx.push({ ...strategy.initStep(ctx), phase: 'init' });

  while (ctx.completed < simProcs.length) {
    enqueueArrivals();

    const preemption = strategy.preempt?.(ctx);
    if (preemption) ctx.push({ ...preemption, phase: 'preempt' });

    if (!ctx.running) {
      const level = strategy.selectLevel(ctx);
      if (level === -1) {
        const nextTime = ordered[ctx.nextIdx].arrival;
        const idleStart = ctx.time;
        recordGanttSlice(ctx.gantt, 'IDLE', idleStart, nextTime, null, true);
        ctx.time = nextTime;
        ctx.push({
          ...strategy.idleStep(ctx, idleStart, nextTime),
          phase: 'idle',
        });
        continue;
      }

      const taken = strategy.take(ctx, level);
      if (!taken) continue;
      ctx.running = taken;
      ctx.runningLevel = level;
      if (ctx.lastRunningPid !== null && ctx.lastRunningPid !== taken.pid) {
        ctx.contextSwitches += 1;
      }
      ctx.lastRunningPid = taken.pid;
      taken.state = 'running';
      if (taken.startTime === null) {
        taken.startTime = ctx.time;
        taken.response = ctx.time - taken.arrival;
      }

      ctx.push({
        ...strategy.dispatchStep(ctx, taken, level),
        phase: 'dispatch',
        runningPid: taken.pid,
        highlightPid: taken.pid,
      });
    }

    const p = ctx.running;
    if (!p) continue;
    const level = ctx.runningLevel;
    const slice = strategy.sliceLength(ctx, p, level);
    const start = ctx.time;
    const end = start + slice;

    strategy.recordRun(ctx, p, level, start, end);
    ctx.busyTime += slice;
    ctx.time = end;
    p.remaining -= slice;
    strategy.consumeAllowance?.(ctx, p, level, slice);

    ctx.push({
      ...strategy.runStep(ctx, p, level, start, end),
      phase: 'run',
      runningPid: p.pid,
      highlightPid: p.pid,
    });

    if (strategy.arrivalsAfterRun && strategy.afterRunArrivalArgs) {
      enqueueArrivals(strategy.afterRunArrivalArgs(ctx, p, level));
    }

    strategy.afterRun(ctx, p, level);
  }

  const doneStep = createSchedStep({
    msgKey: 'scheduling:steps.done',
    msgParams: {},
    codeLines: strategy.LINES.done,
    time: ctx.time,
    phase: 'done',
    readyQueues: readyQueues(),
    gantt: ctx.gantt,
    simProcs,
    busyTime: ctx.busyTime,
    contextSwitches: ctx.contextSwitches,
  });
  const m = doneStep.sched.metrics;
  doneStep.msg = `${strategy.summaryLabel} complete: Avg Wait=${formatMetric(m.avgWaiting)}, Avg TAT=${formatMetric(m.avgTurnaround)}, Avg Response=${formatMetric(m.avgResponse)}, CPU Util=${formatMetric(m.cpuUtilization)}%.`;
  doneStep.msgParams = {
    avgWaiting: formatMetric(m.avgWaiting),
    avgTurnaround: formatMetric(m.avgTurnaround),
    avgResponse: formatMetric(m.avgResponse),
    cpuUtilization: formatMetric(m.cpuUtilization),
  };
  doneStep.sched.formulaHint = buildSummaryFormula(m);
  ctx.steps.push(doneStep);

  return ctx.steps;
}
