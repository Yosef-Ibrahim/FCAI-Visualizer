// ── Pipelining, hazards and the single-cycle comparison (§4.5–§4.8, §4.10) ──
// Cycles stay cycles here. Elapsed time is derived separately as
// cycles × clock period, so the two never get mixed up in the UI.

import { REG, iInstruction, rInstruction } from './instructions';

export const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'] as const;
export type Stage = (typeof STAGES)[number];

/** The chapter's single-cycle clock is set by its slowest instruction. */
export const SINGLE_CYCLE_PERIOD_PS = 800;
/** Five equal stages: 800 / 5 = 160 ps per cycle. */
export const PIPELINE_PERIOD_PS = 160;

export type BubbleKind = 'stall' | 'flush';

export interface PipelineRow {
  index: number;
  text: string;
  /** Stage occupying each cycle, or null for a bubble / not yet issued. */
  cells: Array<Stage | null>;
  /** True when the row is a bubble rather than a real instruction. */
  bubble: boolean;
  /** Which bubble this is; only set when `bubble` is true. */
  bubbleKind?: BubbleKind;
  /** True when this instruction takes its operand from the forwarding path. */
  forwarded?: boolean;
}

export interface PipelineDiagram {
  rows: PipelineRow[];
  cycles: number;
  stalls: number;
}

/** The teaching program: a load-use hazard followed by a taken branch. */
export const PIPELINE_PROGRAM = [
  iInstruction('lw', REG.t4, REG.t2, 8),
  rInstruction('add', REG.t1, REG.t4, REG.t3),
  iInstruction('sw', REG.t5, REG.t2, 4),
  iInstruction('beq', REG.t3, REG.t4, 4),
];

export interface PipelineOptions {
  /** 'forward' carries the load result to the ALU; 'stall' inserts a bubble. */
  dataHazard: 'forward' | 'stall';
  /** A taken branch resolves in ID and flushes the instruction fetched behind it. */
  branchFlush: boolean;
}

/** The stated hardware assumptions: full forwarding, one load-use stall, branch in ID. */
export const DEFAULT_OPTIONS: PipelineOptions = { dataHazard: 'stall', branchFlush: true };

/** Does instruction `next` read a register that `previous` writes? */
function readsWritten(previous: { kind: string; fields: { rt: number; rs?: number } }, next: { fields: { rs: number; rt: number } }): boolean {
  const dest = previous.kind === 'add' || previous.kind === 'lw' ? previous.fields.rt : -1;
  return dest >= 0 && (next.fields.rs === dest || next.fields.rt === dest);
}

/**
 * Build the classic five-stage occupancy chart. Without forwarding, every
 * back-to-back producer/consumer pair costs one stall; with forwarding only a
 * load-use pair does, because a load's data arrives at the end of MEM.
 */
export function pipelineDiagram(
  program = PIPELINE_PROGRAM,
  options: PipelineOptions = DEFAULT_OPTIONS,
): PipelineDiagram {
  const rows: PipelineRow[] = [];
  let delay = 0;
  let stalls = 0;
  let lastCycle = 0;

  const place = (cells: Array<Stage | null>, at: number, stage: Stage) => {
    cells[at] = stage;
    lastCycle = Math.max(lastCycle, at);
  };

  for (let index = 0; index < program.length; index += 1) {
    const instruction = program[index];
    const previous = program[index - 1];
    const start = index + delay;
    const reads = previous ? readsWritten(previous, instruction) : false;
    const forwarded = reads && options.dataHazard === 'forward';
    const stallsHere = reads && options.dataHazard === 'stall';

    const cells: Array<Stage | null> = [];
    if (stallsHere) {
      // The consumer holds an extra cycle in ID, so EX..WB move one cycle right.
      place(cells, start, 'IF');
      place(cells, start + 1, 'ID');
      place(cells, start + 2, 'ID');
      place(cells, start + 3, 'EX');
      place(cells, start + 4, 'MEM');
      place(cells, start + 5, 'WB');
    } else {
      STAGES.forEach((stage, offset) => place(cells, start + offset, stage));
    }
    rows.push({ index: rows.length, text: instruction.text, cells, bubble: false, forwarded });

    if (stallsHere) {
      // The hole the held instruction leaves behind, moving EX -> MEM -> WB.
      const bubble: Array<Stage | null> = [];
      place(bubble, start + 2, 'EX');
      place(bubble, start + 3, 'MEM');
      place(bubble, start + 4, 'WB');
      rows.push({ index: rows.length, text: '', cells: bubble, bubble: true, bubbleKind: 'stall' });
      stalls += 1;
      delay += 1;
    }

    if (options.branchFlush && instruction.kind === 'beq') {
      // The instruction fetched behind a taken branch reaches IF, then is dropped.
      const bubble: Array<Stage | null> = [];
      place(bubble, start + 1, 'IF');
      rows.push({ index: rows.length, text: '', cells: bubble, bubble: true, bubbleKind: 'flush' });
      stalls += 1;
      delay += 1;
    }
  }

  const cycles = Math.max(lastCycle + 1, program.length + delay);
  for (const row of rows) {
    row.cells.length = cycles;
    for (let index = 0; index < cycles; index += 1) row.cells[index] ??= null;
  }
  return { rows, cycles, stalls };
}

export interface Timing {
  cycles: number;
  periodPs: number;
  elapsedPs: number;
}

export function timing(cycles: number, periodPs: number): Timing {
  return { cycles, periodPs, elapsedPs: cycles * periodPs };
}

export interface Comparison {
  single: Timing;
  pipelined: Timing;
  /** 5 stages on one clock: the best a pipeline can ever do. */
  idealSpeedup: number;
  actualSpeedup: number;
}

/** Same program both ways, at their own clock periods. */
export function compareImplementations(
  program = PIPELINE_PROGRAM,
  options: PipelineOptions = DEFAULT_OPTIONS,
): Comparison {
  const single = timing(program.length, SINGLE_CYCLE_PERIOD_PS);
  const pipelined = timing(pipelineDiagram(program, options).cycles, PIPELINE_PERIOD_PS);
  return {
    single,
    pipelined,
    idealSpeedup: SINGLE_CYCLE_PERIOD_PS / PIPELINE_PERIOD_PS,
    actualSpeedup: single.elapsedPs / pipelined.elapsedPs,
  };
}

/**
 * The same hazard shown three ways: the forwarded value, the stall bubble it
 * replaces, and the bubble a taken branch leaves behind. Each grid isolates one
 * mechanism, so only the bubble being taught appears.
 */
export interface HazardDiagram {
  id: 'forwarding' | 'stall' | 'control';
  diagram: PipelineDiagram;
  producer: string;
  consumer: string;
  register: string;
}

export function hazardDiagrams(program = PIPELINE_PROGRAM): HazardDiagram[] {
  const load = program[0];
  const user = program[1];
  const branch = program.find((instruction) => instruction.kind === 'beq');
  const pair = {
    producer: load.text,
    consumer: user.text,
    register: `$t${REG.t4 - 8}`,
  };
  return [
    { id: 'forwarding', diagram: pipelineDiagram(program, { dataHazard: 'forward', branchFlush: false }), ...pair },
    { id: 'stall', diagram: pipelineDiagram(program, { dataHazard: 'stall', branchFlush: false }), ...pair },
    {
      id: 'control',
      diagram: pipelineDiagram(program, { dataHazard: 'forward', branchFlush: true }),
      producer: branch?.text ?? 'beq',
      consumer: '',
      register: 'PC',
    },
  ];
}
