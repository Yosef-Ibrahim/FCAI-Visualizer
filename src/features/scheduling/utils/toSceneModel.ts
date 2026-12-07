// @ts-check

// Pure projection from a scheduling Step into plain scene data. The 3D
// components only map this model to meshes; nothing here imports three.js, so
// the mapping is testable in Node and the 2D and 3D views read the same step.

import { getProcColorHex, getProcColorIndex } from './procColor';

/** World units per time unit along the timeline (X). */
export const TIME_SCALE = 1;

/** World height of one remaining-burst unit. */
export const HEIGHT_UNIT = 0.2;

/** Smallest visible block height. */
export const MIN_BLOCK_HEIGHT = 0.55;

/** Distance between queue lanes along Z. */
export const LANE_PITCH = 2.8;

/** Distance of the ready-queue lane in front of the nearest timeline lane. */
export const QUEUE_GAP = 2.6;

/** How far past the last slice the finished shelf sits. */
export const SHELF_GAP = 2.5;

/** Depth of every timeline block along Z. */
export const SLICE_DEPTH = 1.4;

/** Edge of a waiting cube in the ready lane. */
export const CUBE_SIZE = 0.8;

/** Neutral colour for idle slices. */
const IDLE_COLOR = '#5b6673';

export interface SceneLane {
  level: number;
  label: string;
  policy: string;
  z: number;
}

export interface SceneSlice {
  id: string;
  pid: string;
  start: number;
  end: number;
  duration: number;
  queueLevel: number;
  lane: number;
  x: number;
  width: number;
  z: number;
  height: number;
  color: string;
  colorIndex: number;
  idle: boolean;
}

export interface SceneQueueItem {
  pid: string;
  level: number;
  index: number;
  x: number;
  z: number;
  color: string;
  colorIndex: number;
  remaining: number;
}

export interface SceneRunning {
  pid: string;
  level: number;
  x: number;
  z: number;
  height: number;
  color: string;
  colorIndex: number;
  remaining: number;
}

export interface SceneFinishedItem {
  pid: string;
  index: number;
  x: number;
  y: number;
  z: number;
  color: string;
  colorIndex: number;
  turnaround: number | null;
  waiting: number | null;
}

export interface SceneModel {
  time: number;
  totalEnd: number;
  laneCount: number;
  lanes: SceneLane[];
  slices: SceneSlice[];
  queue: SceneQueueItem[];
  running: SceneRunning | null;
  finished: SceneFinishedItem[];
}

export interface SceneGanttInput {
  pid: string;
  start: number;
  end: number;
  queueLevel?: number | null;
}

export interface SceneReadyQueueInput {
  level?: number;
  label?: string;
  policy?: string;
  pids?: string[];
}

export interface SceneProcessInput {
  pid: string;
  burst?: number;
  remaining?: number;
  state?: string;
  turnaround?: number | null;
  waiting?: number | null;
}

export interface SceneSchedInput {
  time?: number;
  runningPid?: string | null;
  activeQueueLevel?: number | null;
  readyQueues?: SceneReadyQueueInput[];
  gantt?: SceneGanttInput[];
  processes?: SceneProcessInput[];
}

export type SceneStepInput =
  | (SceneSchedInput & { sched?: never })
  | { sched: SceneSchedInput | null | undefined }
  | null
  | undefined;

function laneZ(index: number, count: number): number {
  return ((count - 1) / 2 - index) * LANE_PITCH;
}

function isIdle(pid: string): boolean {
  return !pid || String(pid).toUpperCase() === 'IDLE';
}

/**
 * Merges adjacent slices that belong to the same process and queue, so a tiny
 * Round Robin quantum does not produce hundreds of identical blocks.
 */
function mergeSlices(gantt: ReadonlyArray<SceneGanttInput>): Array<{
  pid: string;
  start: number;
  end: number;
  queueLevel: number | null;
}> {
  const merged: Array<{ pid: string; start: number; end: number; queueLevel: number | null }> = [];
  for (const seg of gantt) {
    if (!seg || typeof seg.start !== 'number' || typeof seg.end !== 'number') continue;
    if (seg.end <= seg.start) continue;
    const queueLevel = typeof seg.queueLevel === 'number' ? seg.queueLevel : null;
    const last = merged[merged.length - 1];
    if (last && last.pid === seg.pid && last.queueLevel === queueLevel && last.end === seg.start) {
      last.end = seg.end;
      continue;
    }
    merged.push({ pid: seg.pid, start: seg.start, end: seg.end, queueLevel });
  }
  return merged;
}

/**
 * Projects a scheduling step into the plain model the 3D scene renders.
 */
export function toSceneModel(step: SceneStepInput, schedulerId = 'fcfs'): SceneModel {
  const sched: SceneSchedInput = !step
    ? {}
    : 'sched' in step
      ? (step.sched ?? {})
      : step;
  const time = Number(sched.time) || 0;
  const readyQueues = Array.isArray(sched.readyQueues) ? sched.readyQueues : [];
  const processes = Array.isArray(sched.processes) ? sched.processes : [];

  const lanes: SceneLane[] = readyQueues.length > 0
    ? readyQueues.map((q, index) => ({
      level: typeof q.level === 'number' ? q.level : index,
      label: q.label || `Q${index}`,
      policy: q.policy || '',
      z: laneZ(index, readyQueues.length),
    }))
    : [{ level: 0, label: 'Ready Queue', policy: schedulerId === 'round-robin' ? 'RR' : '', z: 0 }];

  const laneZForLevel = (level: number): number => {
    const match = lanes.find((lane) => lane.level === level);
    return match ? match.z : laneZ(level, lanes.length);
  };

  const merged = mergeSlices(Array.isArray(sched.gantt) ? sched.gantt : []);

  const remainingNow: Record<string, number> = {};
  const burstByPid: Record<string, number> = {};
  const slicesByPid: Record<string, Array<{ start: number; end: number }>> = {};
  for (const proc of processes) {
    remainingNow[proc.pid] = Number(proc.remaining) || 0;
    burstByPid[proc.pid] = Number(proc.burst) || 0;
  }
  for (const seg of merged) {
    if (isIdle(seg.pid)) continue;
    (slicesByPid[seg.pid] ??= []).push({ start: seg.start, end: seg.end });
  }

  /**
   * Remaining burst at the slice start: the original burst minus every slice
   * that already ran before it. This is what makes SJF/SRTF choices visible.
   */
  const remainingAtStart = (pid: string, start: number): number => {
    const before = (slicesByPid[pid] ?? [])
      .filter((other) => other.end <= start)
      .reduce((sum, other) => sum + (other.end - other.start), 0);
    return Math.max(0, (burstByPid[pid] ?? 0) - before);
  };

  const slices: SceneSlice[] = merged.map((seg, index) => {
    const idle = isIdle(seg.pid);
    const queueLevel = seg.queueLevel ?? 0;
    const duration = seg.end - seg.start;
    const remaining = idle ? 0 : remainingAtStart(seg.pid, seg.start);
    const height = idle
      ? MIN_BLOCK_HEIGHT
      : Math.max(MIN_BLOCK_HEIGHT, remaining * HEIGHT_UNIT);

    return {
      id: `${seg.pid}-${queueLevel}-${seg.start}-${seg.end}-${index}`,
      pid: seg.pid,
      start: seg.start,
      end: seg.end,
      duration,
      queueLevel,
      lane: queueLevel,
      x: seg.start * TIME_SCALE,
      width: Math.max(duration * TIME_SCALE, 0.08),
      z: idle ? laneZForLevel(0) : laneZForLevel(queueLevel),
      height,
      color: idle ? IDLE_COLOR : getProcColorHex(seg.pid),
      colorIndex: idle ? 0 : getProcColorIndex(seg.pid),
      idle,
    };
  });

  const procByPid: Record<string, SceneProcessInput> = Object.fromEntries(
    processes.map((proc) => [proc.pid, proc]),
  );
  const frontZ = laneZForLevel(lanes[0]?.level ?? 0) + QUEUE_GAP;

  const queue: SceneQueueItem[] = [];
  readyQueues.forEach((q, laneIndex) => {
    const level = typeof q.level === 'number' ? q.level : laneIndex;
    const pids = Array.isArray(q.pids) ? q.pids : [];
    pids.forEach((pid) => {
      const position = queue.length;
      queue.push({
        pid,
        level,
        index: position,
        x: (time + 0.9 + position * 1.15) * TIME_SCALE,
        z: level === (lanes[0]?.level ?? 0) ? frontZ : laneZForLevel(level) + 1.1,
        color: getProcColorHex(pid),
        colorIndex: getProcColorIndex(pid),
        remaining: Number(procByPid[pid]?.remaining) || 0,
      });
    });
  });

  const runningPid = sched.runningPid ?? null;
  const running: SceneRunning | null = runningPid
    ? {
      pid: runningPid,
      level: typeof sched.activeQueueLevel === 'number' ? sched.activeQueueLevel : 0,
      x: time * TIME_SCALE,
      z: laneZForLevel(typeof sched.activeQueueLevel === 'number' ? sched.activeQueueLevel : 0),
      height: Math.max(MIN_BLOCK_HEIGHT, (Number(procByPid[runningPid]?.remaining) || 0) * HEIGHT_UNIT),
      color: getProcColorHex(runningPid),
      colorIndex: getProcColorIndex(runningPid),
      remaining: Number(procByPid[runningPid]?.remaining) || 0,
    }
    : null;

  const totalEnd = slices.reduce((max, slice) => Math.max(max, slice.end), time);

  const finished: SceneFinishedItem[] = processes
    .filter((proc) => proc.state === 'done')
    .map((proc, index) => ({
      pid: proc.pid,
      index,
      x: (totalEnd + SHELF_GAP) * TIME_SCALE,
      y: 0.45 + index * 0.85,
      z: 0,
      color: getProcColorHex(proc.pid),
      colorIndex: getProcColorIndex(proc.pid),
      turnaround: proc.turnaround ?? null,
      waiting: proc.waiting ?? null,
    }));

  return {
    time,
    totalEnd,
    laneCount: lanes.length,
    lanes,
    slices,
    queue,
    running,
    finished,
  };
}
