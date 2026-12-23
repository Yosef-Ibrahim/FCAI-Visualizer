// ── Single-cycle datapath steps (§4.3, §4.4) ────────────────────────────────
// Each step lights the components and wires that carry a value during that
// phase, and reports the control signals the Control unit asserts. Pure data:
// the SVG scene only draws what a step names.

import {
  CONTROL,
  FUNCT,
  aluControlOp,
  aluOpName,
  iInstruction,
  jInstruction,
  jumpTarget,
  rInstruction,
  shiftInstruction,
  REG,
  type ControlSignals,
  type Instruction,
  type InstructionKind,
} from './instructions';

export type StageId = 'fetch' | 'decode' | 'execute' | 'memory' | 'writeback' | 'jump';

export interface DatapathStep {
  id: string;
  stage: StageId;
  activeComponents: string[];
  activeWires: string[];
  control: ControlSignals;
  /** Values that ride the wires, shown as labels on the active ones. */
  values: Record<string, string>;
  msgKey: string;
  msgParams: Record<string, string | number>;
}

export interface MachineState {
  pc: number;
  registers: Record<number, number>;
  memory: Record<number, number>;
}

/** Fixed sample values, so the numbers on the wires never drift. */
export const SAMPLE_STATE: MachineState = {
  pc: 0,
  registers: { 8: 0, 9: 0, 10: 9, 11: 17, 12: 0, 13: 99, 14: 0, 15: 0 },
  memory: { 13: 99, 17: 42 },
};

/** `add $t1, $t2, $t3` — the instruction the chapter opens with. */
export const SAMPLE_ADD = rInstruction('add', REG.t1, REG.t2, REG.t3);

export function step(
  key: string,
  stage: StageId,
  components: string[],
  wires: string[],
  instruction: Instruction,
  values: Record<string, string>,
  params: Record<string, string | number> = {},
  control: ControlSignals = CONTROL[instruction.kind],
): DatapathStep {
  return {
    id: `${instruction.kind}.${key}`,
    stage,
    activeComponents: components,
    activeWires: wires,
    control,
    values,
    msgKey: `steps.${key}`,
    msgParams: { text: instruction.text, ...params },
  };
}

/** The value the ALU produces for this instruction and sample state. */
export function aluResult(state: MachineState, instruction: Instruction): number {
  const control = CONTROL[instruction.kind];
  const a = state.registers[instruction.fields.rs] ?? 0;
  const b = instruction.kind === 'sll'
    ? instruction.fields.shamt
    : control.ALUSrc
      ? (instruction.immediate ?? 0)
      : (state.registers[instruction.fields.rt] ?? 0);

  switch (aluOpName(instruction.kind, instruction.fields.funct)) {
    case 'and': return a & b;
    case 'or': return a | b;
    case 'sub': return a - b;
    case 'slt': return a < b ? 1 : 0;
    case 'sll': return (state.registers[instruction.fields.rt] ?? 0) << b;
    default: return a + b;
  }
}

/** Where the result is written: rd for R-type, rt for lw/addi. */
function destination(instruction: Instruction, control: ControlSignals): number {
  return control.RegDst ? instruction.fields.rd : instruction.fields.rt;
}

/**
 * The full single-cycle walk for one instruction: fetch, decode, execute, then
 * whichever of memory / branch / jump / writeback that instruction performs.
 */
export function singleCycleSteps(
  instruction: Instruction,
  state: MachineState = SAMPLE_STATE,
): DatapathStep[] {
  const control = CONTROL[instruction.kind];
  const { rs, rt, rd } = instruction.fields;
  const a = state.registers[rs] ?? 0;
  const b = state.registers[rt] ?? 0;
  const alu = aluResult(state, instruction);
  const writeReg = destination(instruction, control);
  const aluControl = aluControlOp(control, instruction.fields.funct);
  const hex = `0x${instruction.word.toString(16).padStart(8, '0').toUpperCase()}`;

  const steps: DatapathStep[] = [
    step('fetch', 'fetch',
      ['pc', 'imem', 'pcAdder', 'pcMux'],
      ['pcToImem', 'pcToAdder', 'fourToAdder', 'adderToPcMux', 'pcMuxToPc'],
      instruction,
      { pc: String(state.pc), pcPlus4: String(state.pc + 4), instruction: hex },
      { pc: state.pc }),
    step('decode', 'decode',
      ['imem', 'control', 'registers', 'regDstMux'],
      ['imemToControl', 'imemToRs', 'imemToRt', 'imemToRd', 'rsToRegs', 'rtToRegs', 'regDstToRegs'],
      instruction,
      {
        opcode: String(instruction.fields.opcode),
        rs: `$t${rs - 8}`,
        rt: `$t${rt - 8}`,
        rd: `$t${rd - 8}`,
        valueRs: String(a),
        valueRt: String(b),
      },
      { opcode: instruction.fields.opcode }),
  ];

  // J-format has no register or ALU work: the target field goes straight to the PC.
  if (instruction.kind === 'j') {
    steps.push(step('jump', 'jump', ['imem', 'shiftLeft', 'pcMux'],
      ['imemToTarget', 'targetToShift', 'adderToPcMux', 'andToPcMux'],
      instruction,
      {
        target: String(jumpTarget(instruction)),
        pcPlus4: String(state.pc + 4),
        jumpAddress: String(jumpTarget(instruction) * 4),
      },
      { target: jumpTarget(instruction), address: jumpTarget(instruction) * 4 }));
    return steps;
  }

  if (instruction.format === 'I') {
    steps[1] = {
      ...steps[1],
      activeComponents: [...steps[1].activeComponents, 'signExtend'],
      activeWires: [...steps[1].activeWires, 'imemToImm', 'immToSignExtend'],
      values: { ...steps[1].values, immediate: String(instruction.immediate ?? 0) },
    };
  }

  const operandB = instruction.kind === 'sll'
    ? instruction.fields.shamt
    : control.ALUSrc ? (instruction.immediate ?? 0) : b;

  steps.push(step('execute', 'execute',
    ['registers', 'aluSrcMux', 'alu', 'aluControl'],
    ['rsToAlu', 'rtToAluSrc', 'aluSrcToAlu', 'aluOpToAluControl', 'aluControlToAlu', 'aluOut'],
    instruction,
    {
      operandA: String(a),
      operandB: String(operandB),
      aluResult: String(alu),
      aluControl: aluControl.toString(2).padStart(4, '0'),
      zero: String(alu === 0 ? 1 : 0),
    },
    {
      op: instruction.text.split(' ')[0],
      a,
      b: operandB,
      result: alu,
      aluControl: aluControl.toString(2).padStart(4, '0'),
    }));

  if (instruction.kind === 'lw') {
    steps.push(step('memoryLoad', 'memory', ['dmem'], ['aluToDmem', 'dmemRead'],
      instruction,
      { address: String(alu), readData: String(state.memory[alu] ?? 0) },
      { address: alu, data: state.memory[alu] ?? 0 }));
    steps.push(step('writebackLoad', 'writeback', ['memToRegMux', 'registers'],
      ['dmemToMemToReg', 'memToRegToRegs'],
      instruction,
      { writeReg: `$t${writeReg - 8}`, writeData: String(state.memory[alu] ?? 0) },
      { register: `$t${writeReg - 8}`, data: state.memory[alu] ?? 0 }));
  } else if (instruction.kind === 'sw') {
    steps.push(step('memoryStore', 'memory', ['dmem', 'registers'],
      ['aluToDmem', 'rtToDmem', 'dmemWrite'],
      instruction,
      { address: String(alu), writeData: String(b) },
      { address: alu, data: b }));
  } else if (instruction.kind === 'beq') {
    const taken = alu === 0;
    steps.push(step('branch', 'execute',
      ['alu', 'branchAnd', 'branchAdder', 'shiftLeft', 'pcMux'],
      ['zeroToAnd', 'branchToAnd', 'shiftToBranchAdder', 'adder4ToBranchAdder', 'branchAdderToPcMux', 'andToPcMux'],
      instruction,
      {
        target: String(state.pc + 4 + (instruction.immediate ?? 0) * 4),
        taken: taken ? '1' : '0',
        pcSrc: taken ? '1' : '0',
      },
      { target: state.pc + 4 + (instruction.immediate ?? 0) * 4, taken: taken ? 1 : 0 }));
  } else {
    steps.push(step('writebackAlu', 'writeback', ['memToRegMux', 'registers'],
      ['aluToMemToReg', 'memToRegToRegs'],
      instruction,
      { writeReg: `$t${writeReg - 8}`, writeData: String(alu) },
      { register: `$t${writeReg - 8}`, data: alu }));
  }

  return steps;
}

/** Every instruction the single-cycle visual offers, grouped by format. */
export const SINGLE_CYCLE_PROGRAMS: Record<InstructionKind, Instruction> = {
  add: rInstruction('add', REG.t1, REG.t2, REG.t3),
  sub: rInstruction('sub', REG.t1, REG.t2, REG.t3),
  and: rInstruction('and', REG.t1, REG.t2, REG.t3),
  or: rInstruction('or', REG.t1, REG.t2, REG.t3),
  slt: rInstruction('slt', REG.t1, REG.t2, REG.t3),
  sll: shiftInstruction(REG.t1, REG.t2, 2),
  lw: iInstruction('lw', REG.t4, REG.t2, 8),
  sw: iInstruction('sw', REG.t5, REG.t2, 4),
  beq: iInstruction('beq', REG.t3, REG.t2, 4),
  addi: iInstruction('addi', REG.t6, REG.t2, 5),
  j: jInstruction(1000),
};

/** Funct codes the R-type ALU decoder reads, exposed for the control table. */
export const R_FUNCTS = FUNCT;

export function stepsFor(kind: InstructionKind): DatapathStep[] {
  return singleCycleSteps(SINGLE_CYCLE_PROGRAMS[kind]);
}
