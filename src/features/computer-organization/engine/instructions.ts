// ── MIPS subset, grouped by format (R / I / J) ──────────────────────────────
// The instruction list follows the chapter's datapath: every R-type ALU op,
// the memory and branch instructions, addi, and the jump. Labels use the book's
// own words so the diagram reads like Figure 4.17.

export type InstructionFormat = 'R' | 'I' | 'J';

export type InstructionKind =
  | 'add' | 'sub' | 'and' | 'or' | 'slt' | 'sll'
  | 'lw' | 'sw' | 'beq' | 'addi'
  | 'j';

export const FORMAT_OF: Record<InstructionKind, InstructionFormat> = {
  add: 'R', sub: 'R', and: 'R', or: 'R', slt: 'R', sll: 'R',
  lw: 'I', sw: 'I', beq: 'I', addi: 'I',
  j: 'J',
};

export const KINDS_BY_FORMAT: Record<InstructionFormat, InstructionKind[]> = {
  R: ['add', 'sub', 'and', 'or', 'slt', 'sll'],
  I: ['lw', 'sw', 'beq', 'addi'],
  J: ['j'],
};

export const OPCODE = { lw: 35, sw: 43, beq: 4, addi: 8, j: 2 } as const;

/** R-type funct codes. */
export const FUNCT = { add: 32, sub: 34, and: 36, or: 37, slt: 42, sll: 0 } as const;

/** $t0..$t7 are registers 8..15. */
export const REG = { t0: 8, t1: 9, t2: 10, t3: 11, t4: 12, t5: 13, t6: 14, t7: 15 } as const;

export interface InstructionFields {
  opcode: number;
  rs: number;
  rt: number;
  rd: number;
  shamt: number;
  funct: number;
}

/** J-type target: bits 25-0 of the word. */
export function jumpTarget(instruction: Instruction): number {
  return instruction.word & 0x3ffffff;
}

export interface Instruction {
  kind: InstructionKind;
  format: InstructionFormat;
  /** Assembled text shown beside the datapath. */
  text: string;
  word: number;
  fields: InstructionFields;
  /** Sign-extended immediate, or null when the format has none. */
  immediate: number | null;
}

export interface ControlSignals {
  RegDst: 0 | 1;
  ALUSrc: 0 | 1;
  MemtoReg: 0 | 1;
  RegWrite: 0 | 1;
  MemRead: 0 | 1;
  MemWrite: 0 | 1;
  Branch: 0 | 1;
  Jump: 0 | 1;
  /** The book's ALUOp: 00 = lw/sw/addi, 01 = beq, 10 = R-type. */
  ALUOp: 0 | 1 | 2;
}

/** ALU control codes used by the chapter's decoder. */
export const ALU_CONTROL = {
  and: 0b0000,
  or: 0b0001,
  add: 0b0010,
  sll: 0b0011,
  sub: 0b0110,
  slt: 0b0111,
} as const;

const rType = { RegDst: 1, ALUSrc: 0, MemtoReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, Jump: 0, ALUOp: 2 } as const;

export const CONTROL: Record<InstructionKind, ControlSignals> = {
  add: { ...rType },
  sub: { ...rType },
  and: { ...rType },
  or: { ...rType },
  slt: { ...rType },
  // sll reads the shift amount from the immediate field, so ALUSrc is asserted.
  sll: { ...rType, ALUSrc: 1 },
  lw: { RegDst: 0, ALUSrc: 1, MemtoReg: 1, RegWrite: 1, MemRead: 1, MemWrite: 0, Branch: 0, Jump: 0, ALUOp: 0 },
  sw: { RegDst: 0, ALUSrc: 1, MemtoReg: 0, RegWrite: 0, MemRead: 0, MemWrite: 1, Branch: 0, Jump: 0, ALUOp: 0 },
  beq: { RegDst: 0, ALUSrc: 0, MemtoReg: 0, RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 1, Jump: 0, ALUOp: 1 },
  addi: { RegDst: 0, ALUSrc: 1, MemtoReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, Jump: 0, ALUOp: 0 },
  j: { RegDst: 0, ALUSrc: 0, MemtoReg: 0, RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 0, Jump: 1, ALUOp: 0 },
};

/** The ALU operation the control unit asks for. */
export function aluOpName(kind: InstructionKind, funct: number): keyof typeof ALU_CONTROL {
  const control = CONTROL[kind];
  if (control.ALUOp === 1) return 'sub';
  if (control.ALUOp === 2) {
    const match = (Object.entries(FUNCT) as Array<[keyof typeof FUNCT, number]>)
      .find(([, code]) => code === funct);
    return match ? (match[0] as keyof typeof ALU_CONTROL) : 'add';
  }
  return 'add';
}

/** ALU control bits (4) from ALUOp plus the funct field. */
export function aluControlOp(control: ControlSignals, funct: number): number {
  if (control.ALUOp === 2) {
    const entries = Object.entries(FUNCT) as Array<[keyof typeof FUNCT, number]>;
    const match = entries.find(([, code]) => code === funct);
    return match ? ALU_CONTROL[match[0] as keyof typeof ALU_CONTROL] : ALU_CONTROL.add;
  }
  if (control.ALUOp === 1) return ALU_CONTROL.sub;
  return ALU_CONTROL.add;
}

function word(opcode: number, rs: number, rt: number, rd: number, shamt: number, funct: number): number {
  return ((opcode << 26) | (rs << 21) | (rt << 16) | (rd << 11) | (shamt << 6) | funct) >>> 0;
}

function emptyFields(overrides: Partial<InstructionFields>): InstructionFields {
  return { opcode: 0, rs: 0, rt: 0, rd: 0, shamt: 0, funct: 0, ...overrides };
}

const tName = (register: number) => `$t${register - 8}`;

/** R-format: opcode 0, funct distinguishes the operation. */
export function rInstruction(kind: 'add' | 'sub' | 'and' | 'or' | 'slt', rd: number = REG.t1, rs: number = REG.t2, rt: number = REG.t3): Instruction {
  const funct = FUNCT[kind];
  const fields = emptyFields({ rs, rt, rd, funct });
  return {
    kind,
    format: 'R',
    text: `${kind} ${tName(rd)}, ${tName(rs)}, ${tName(rt)}`,
    word: word(0, rs, rt, rd, 0, funct),
    fields,
    immediate: null,
  };
}

/** sll $t1, $t2, 2 — shamt sits in the rt field position of the text. */
export function shiftInstruction(rd: number = REG.t1, rt: number = REG.t2, shamt = 2): Instruction {
  const fields = emptyFields({ rt, rd, shamt, funct: FUNCT.sll });
  return {
    kind: 'sll',
    format: 'R',
    text: `sll ${tName(rd)}, ${tName(rt)}, ${shamt}`,
    word: word(0, 0, rt, rd, shamt, FUNCT.sll),
    fields,
    immediate: shamt,
  };
}

export function iInstruction(kind: 'lw' | 'sw' | 'beq' | 'addi', rt: number, base: number, immediate: number): Instruction {
  const opcode = OPCODE[kind];
  const text = kind === 'beq' || kind === 'addi'
    ? `${kind} ${tName(base)}, ${tName(rt)}, ${immediate}`
    : `${kind} ${tName(rt)}, ${immediate}(${tName(base)})`;
  return {
    kind,
    format: 'I',
    text,
    word: word(opcode, base, rt, 0, 0, 0),
    fields: emptyFields({ opcode, rs: base, rt }),
    immediate,
  };
}

/** j 1000 — target is a word address; the datapath shifts it left by 2. */
export function jInstruction(target = 1000): Instruction {
  const fields = emptyFields({ opcode: OPCODE.j });
  return {
    kind: 'j',
    format: 'J',
    text: `j ${target}`,
    word: ((OPCODE.j << 26) | (target & 0x3ffffff)) >>> 0,
    fields,
    immediate: null,
  };
}

export function decodeWord(value: number): InstructionFields {
  const u = value >>> 0;
  return {
    opcode: u >>> 26,
    rs: (u >>> 21) & 0x1f,
    rt: (u >>> 16) & 0x1f,
    rd: (u >>> 11) & 0x1f,
    shamt: (u >>> 6) & 0x1f,
    funct: u & 0x3f,
  };
}
