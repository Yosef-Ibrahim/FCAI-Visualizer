// ── Pipelined control (§4.6, Figures 4.46–4.51) ─────────────────────────────
// The same nine control lines from §4.4, grouped by the pipeline stage that
// uses them. The walkthrough moves one instruction across five cycles so the
// groups can be seen riding in the pipeline registers (IF/ID, ID/EX, EX/MEM,
// MEM/WB) until their stage consumes them.

import { readSignal, type ControlSignalKey, type SignalReading } from './control';
import { SINGLE_CYCLE_PROGRAMS } from './datapath';
import { CONTROL, type InstructionKind } from './instructions';
import type { Stage } from './pipeline';

export type ControlGroupId = 'ID' | 'EX' | 'MEM' | 'WB';

/**
 * §4.6 splits the control lines into stage groups. Jump is resolved in ID from
 * the instruction word; the EX, MEM and WB groups travel in pipeline registers.
 */
export const CONTROL_GROUPS: Record<ControlGroupId, readonly ControlSignalKey[]> = {
  ID: ['Jump'],
  EX: ['RegDst', 'ALUOp', 'ALUSrc'],
  MEM: ['Branch', 'MemRead', 'MemWrite'],
  WB: ['MemtoReg', 'RegWrite'],
};

/** Instructions used for the pipelined-control walkthrough (no jump). */
export const CONTROL_TRACE_KINDS: readonly InstructionKind[] = ['lw', 'sw', 'add', 'beq'];

export type PipelineRegisterId = 'IF/ID' | 'ID/EX' | 'EX/MEM' | 'MEM/WB';
export const PIPELINE_REGISTERS: readonly PipelineRegisterId[] = ['IF/ID', 'ID/EX', 'EX/MEM', 'MEM/WB'];

export interface HeldGroup {
  group: ControlGroupId;
  readings: SignalReading[];
}

export interface PipelineRegisterState {
  register: PipelineRegisterId;
  /** True while the walked instruction sits in this register. */
  holds: boolean;
  groups: HeldGroup[];
}

export interface PipelinedControlStep {
  id: string;
  /** 1-based cycle number, 1..5. */
  cycle: number;
  stage: Stage;
  /** Group the stage reads in this cycle, or null in IF. */
  consumes: ControlGroupId | null;
  /** Assembled text of the walked instruction. */
  text: string;
  /** Pipeline register contents after this cycle's edge. */
  registers: PipelineRegisterState[];
  msgKey: string;
  msgParams: Record<string, string | number>;
}

/** Signal readings for one group under a given instruction. */
export function groupReadings(kind: InstructionKind, group: ControlGroupId): SignalReading[] {
  return CONTROL_GROUPS[group].map((key) => readSignal(CONTROL[kind], key));
}

/** "RegDst=0, ALUOp=00, ALUSrc=1" — printed in the step narration. */
export function readingsLabel(readings: readonly SignalReading[]): string {
  return readings.map((reading) => `${reading.key}=${reading.bits}`).join(', ');
}

const STAGE_ORDER: readonly Stage[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const CONSUMES: Record<Stage, ControlGroupId | null> = { IF: null, ID: 'ID', EX: 'EX', MEM: 'MEM', WB: 'WB' };
const STEP_KEY: Record<Stage, string> = {
  IF: 'pipelinedControl.steps.fetch',
  ID: 'pipelinedControl.steps.decode',
  EX: 'pipelinedControl.steps.execute',
  MEM: 'pipelinedControl.steps.memory',
  WB: 'pipelinedControl.steps.writeback',
};

/** Where the walked instruction sits after each cycle edge (after WB it is gone). */
const REGISTER_BY_CYCLE: readonly (PipelineRegisterId | null)[] = ['IF/ID', 'ID/EX', 'EX/MEM', 'MEM/WB', null];

/** Groups carried in a register: ID creates EX/MEM/WB, then one leaves per stage. */
const GROUPS_IN_REGISTER: Record<PipelineRegisterId, ControlGroupId[]> = {
  'IF/ID': [],
  'ID/EX': ['EX', 'MEM', 'WB'],
  'EX/MEM': ['MEM', 'WB'],
  'MEM/WB': ['WB'],
};

/** One instruction, five cycles: one step per stage, with its register state. */
export function controlTrace(kind: InstructionKind): PipelinedControlStep[] {
  const text = SINGLE_CYCLE_PROGRAMS[kind].text;
  return STAGE_ORDER.map((stage, offset) => {
    const register = REGISTER_BY_CYCLE[offset];
    const registers: PipelineRegisterState[] = PIPELINE_REGISTERS.map((id) => ({
      register: id,
      holds: id === register,
      groups: id === register
        ? GROUPS_IN_REGISTER[id].map((group) => ({ group, readings: groupReadings(kind, group) }))
        : [],
    }));
    const params: Record<string, string | number> = stage === 'EX' || stage === 'MEM' || stage === 'WB'
      ? { text, signals: readingsLabel(groupReadings(kind, stage)) }
      : { text };
    return {
      id: `${kind}.${stage}`,
      cycle: offset + 1,
      stage,
      consumes: CONSUMES[stage],
      text,
      registers,
      msgKey: STEP_KEY[stage],
      msgParams: params,
    };
  });
}
