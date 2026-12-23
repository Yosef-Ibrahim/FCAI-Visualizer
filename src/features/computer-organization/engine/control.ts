// ── Control guide (§4.4, Figures 4.17–4.18) ─────────────────────────────────
// Reads the nine control signals of one instruction for the UI, and maps each
// datapath block to the signals that drive it. Copy lives in i18n; this module
// only holds keys, values and the asserted/idle reading of each signal.

import { COMPONENTS } from '../utils/datapathGeometry';
import {
  CONTROL,
  FUNCT,
  aluControlOp,
  aluOpName,
  type ControlSignals,
  type InstructionKind,
} from './instructions';

/** The book's nine control lines, in the order of the control table. */
export const CONTROL_SIGNAL_KEYS = [
  'RegDst', 'ALUSrc', 'MemtoReg', 'RegWrite', 'MemRead', 'MemWrite', 'Branch', 'Jump', 'ALUOp',
] as const;

export type ControlSignalKey = (typeof CONTROL_SIGNAL_KEYS)[number];

export interface SignalReading {
  key: ControlSignalKey;
  /** Printed value: one bit, or the two ALUOp bits. */
  bits: string;
  /** True when the signal asks for its action (bit 1, or ALUOp not 00). */
  asserted: boolean;
}

/** Value of one control signal as the panel shows it. */
export function readSignal(control: ControlSignals, key: ControlSignalKey): SignalReading {
  if (key === 'ALUOp') {
    return { key, bits: control.ALUOp.toString(2).padStart(2, '0'), asserted: control.ALUOp !== 0 };
  }
  const bit = control[key];
  return { key, bits: String(bit), asserted: bit === 1 };
}

/** All nine readings for the control table, in table order. */
export function readSignals(control: ControlSignals): SignalReading[] {
  return CONTROL_SIGNAL_KEYS.map((key) => readSignal(control, key));
}

/** Control signals that drive each datapath block; blocks with none are absent. */
export const COMPONENT_SIGNALS: Record<string, ControlSignalKey[]> = {
  pcMux: ['Branch', 'Jump'],
  regDstMux: ['RegDst'],
  registers: ['RegWrite'],
  aluSrcMux: ['ALUSrc'],
  dmem: ['MemRead', 'MemWrite'],
  memToRegMux: ['MemtoReg'],
  branchAnd: ['Branch'],
  aluControl: ['ALUOp'],
  control: [...CONTROL_SIGNAL_KEYS],
};

/** Every block id in the diagram, so the inspector can label any of them. */
export const COMPONENT_IDS = COMPONENTS.map((node) => node.id);

/** The 4-bit ALU control code and the operation name for one instruction. */
export function aluControlSummary(kind: InstructionKind): { code: string; op: string } {
  const funct = FUNCT[kind as keyof typeof FUNCT] ?? 0;
  return {
    code: aluControlOp(CONTROL[kind], funct).toString(2).padStart(4, '0'),
    op: aluOpName(kind, funct),
  };
}
