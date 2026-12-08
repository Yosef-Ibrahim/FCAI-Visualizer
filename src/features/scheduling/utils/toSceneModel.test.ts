import { describe, expect, it } from 'vitest';
import { SCHEDULERS, SCHEDULING_PRESETS } from '../engine/index';
import {
  HEIGHT_UNIT,
  LANE_PITCH,
  MIN_BLOCK_HEIGHT,
  QUEUE_GAP,
  SHELF_GAP,
  toSceneModel,
} from './toSceneModel';
import type { SceneSchedInput } from './toSceneModel';
import { getProcColorHex } from './procColor';

function stepFromSched(sched: SceneSchedInput) {
  return { sched };
}

function baseSched(overrides: Partial<SceneSchedInput> = {}): SceneSchedInput {
  return {
    time: 6,
    runningPid: 'P2',
    activeQueueLevel: null,
    readyQueues: [{ level: 0, label: 'Ready Queue', policy: 'FCFS', pids: ['P3'] }],
    gantt: [
      { pid: 'P1', start: 0, end: 4, queueLevel: null },
      { pid: 'P2', start: 4, end: 6, queueLevel: null },
    ],
    processes: [
      { pid: 'P1', burst: 4, remaining: 0, state: 'done', turnaround: 4, waiting: 0 },
      { pid: 'P2', burst: 5, remaining: 3, state: 'running', turnaround: null, waiting: null },
      { pid: 'P3', burst: 2, remaining: 2, state: 'ready', turnaround: null, waiting: null },
    ],
    ...overrides,
  };
}

describe('toSceneModel', () => {
  it('maps executed slices to timeline positions, widths and start-of-slice heights', () => {
    const model = toSceneModel(stepFromSched(baseSched()));

    expect(model.time).toBe(6);
    expect(model.totalEnd).toBe(6);
    expect(model.slices).toHaveLength(2);

    const [first, second] = model.slices;
    expect(first).toMatchObject({ pid: 'P1', start: 0, end: 4, x: 0, width: 4, z: 0, idle: false });
    expect(first.height).toBeCloseTo(4 * HEIGHT_UNIT, 6);
    expect(first.color).toBe(getProcColorHex('P1'));

    expect(second).toMatchObject({ pid: 'P2', start: 4, end: 6, x: 4, width: 2 });
    expect(second.height).toBeCloseTo(5 * HEIGHT_UNIT, 6);
  });

  it('merges adjacent slices owned by the same process and queue level', () => {
    const model = toSceneModel(stepFromSched(baseSched({
      gantt: [
        { pid: 'P1', start: 0, end: 2, queueLevel: null },
        { pid: 'P1', start: 2, end: 4, queueLevel: null },
      ],
    })));

    expect(model.slices).toHaveLength(1);
    expect(model.slices[0]).toMatchObject({ start: 0, end: 4, width: 4 });
  });

  it('keeps idle slices as neutral floor blocks', () => {
    const model = toSceneModel(stepFromSched(baseSched({
      time: 3,
      runningPid: null,
      gantt: [{ pid: 'IDLE', start: 0, end: 3, queueLevel: null }],
      readyQueues: [{ level: 0, label: 'Ready Queue', policy: 'FCFS', pids: [] }],
    })));

    expect(model.slices[0]).toMatchObject({ idle: true, height: MIN_BLOCK_HEIGHT, z: 0 });
    expect(model.slices[0].colorIndex).toBe(0);
  });

  it('places the running block on the CPU pad at the current time', () => {
    const model = toSceneModel(stepFromSched(baseSched()));

    expect(model.running).toMatchObject({ pid: 'P2', x: 6, z: 0 });
    expect(model.running?.height).toBeCloseTo(3 * HEIGHT_UNIT, 6);
  });

  it('orders the ready queue after the pad and stacks finished processes on the shelf', () => {
    const model = toSceneModel(stepFromSched(baseSched({
      readyQueues: [{ level: 0, label: 'Ready Queue', policy: 'FCFS', pids: ['P3', 'P4'] }],
      processes: [
        ...(baseSched().processes ?? []),
        { pid: 'P4', burst: 2, remaining: 2, state: 'ready', turnaround: null, waiting: null },
      ],
    })));

    expect(model.queue.map((cube) => cube.pid)).toEqual(['P3', 'P4']);
    expect(model.queue[0].x).toBeLessThan(model.queue[1].x);
    expect(model.queue[0].z).toBeCloseTo(QUEUE_GAP, 6);

    expect(model.finished).toHaveLength(1);
    expect(model.finished[0]).toMatchObject({
      pid: 'P1',
      x: 6 + SHELF_GAP,
      y: 0.45,
      turnaround: 4,
      waiting: 0,
    });
  });

  it('defaults to one lane when a scheduler has no ready-queue snapshot', () => {
    const model = toSceneModel(stepFromSched({ time: 0 }), 'fcfs');

    expect(model.slices).toEqual([]);
    expect(model.queue).toEqual([]);
    expect(model.running).toBeNull();
    expect(model.laneCount).toBe(1);
    expect(model.lanes[0].z).toBe(0);
  });

  it('builds parallel lanes for MLFQ and assigns demoted slices to their queue lane', () => {
    const steps = SCHEDULERS.mlfq.generateSteps(SCHEDULING_PRESETS.mlfq[0].input);
    const finalModel = toSceneModel(steps[steps.length - 1], 'mlfq');

    expect(finalModel.laneCount).toBe(3);
    expect(finalModel.lanes.map((lane) => lane.level)).toEqual([0, 1, 2]);
    expect(finalModel.lanes[0].z).toBeCloseTo(LANE_PITCH, 6);
    expect(finalModel.lanes[2].z).toBeCloseTo(-LANE_PITCH, 6);

    const p1Slices = finalModel.slices.filter((slice) => slice.pid === 'P1');
    const byQueue = Object.fromEntries(p1Slices.map((slice) => [slice.queueLevel, slice.z]));
    expect(byQueue[0]).toBeCloseTo(finalModel.lanes[0].z, 6);
    expect(byQueue[1]).toBeCloseTo(finalModel.lanes[1].z, 6);
    expect(byQueue[2]).toBeCloseTo(finalModel.lanes[2].z, 6);
    expect(finalModel.finished).toHaveLength(4);
  });
});
