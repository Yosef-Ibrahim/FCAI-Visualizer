// ── Instruction formats (§2.5, Figures 2.4–2.6) ─────────────────────────────
// Every MIPS instruction is 32 bits. The opcode (bits 31–26) picks the format:
//   R: op rs rt rd shamt funct  (add $s1,$s2,$s3 = 0x02538820)
//   I: op rs rt immediate       (lw $t0,32($s3)  = 0x8E680020)
//   J: op address               (j 10000         = 0x08002710)
// The trace lays one example of each format out field by field, decodes the
// word 0x00AF8020 back to add $s0,$a1,$t7, and works out the jump target.

import {
  buildStepMap,
  lessonStepId,
  type LessonId,
  type LessonStepBase,
} from '../lessons/types';

export const INSTRUCTION_FORMATS_ID: LessonId = 'instruction-formats';
export const INSTRUCTION_BITS = 32;

export type InstructionFormatKind = 'R' | 'I' | 'J';
export type InstructionFieldId =
  | 'op'
  | 'rs'
  | 'rt'
  | 'rd'
  | 'shamt'
  | 'funct'
  | 'imm'
  | 'address';

export interface InstructionField {
  id: InstructionFieldId;
  /** Bit range in the 32-bit word, most significant bit first (31 is the MSB). */
  hi: number;
  lo: number;
  width: number;
  value: number;
  bits: string;
  /** Register name such as `$s1` when the field is a register number. */
  register: string | null;
}

export type InstructionFormatsKind =
  | 'rLayout'
  | 'rDecode'
  | 'iLayout'
  | 'iStore'
  | 'jLayout'
  | 'jTarget';

export interface InstructionFormatsStep extends LessonStepBase {
  kind: InstructionFormatsKind;
  format: InstructionFormatKind;
  assembly: string;
  fields: InstructionField[];
  binary: string;
  hex: string;
  /** Jump target worked out from PC + 4, only on the jTarget step. */
  pc: number | null;
  pcPlus4: number | null;
  target: number | null;
}

export const REGISTER_NAMES: Readonly<Record<number, string>> = {
  0: '$zero',
  1: '$at',
  2: '$v0',
  3: '$v1',
  4: '$a0',
  5: '$a1',
  6: '$a2',
  7: '$a3',
  8: '$t0',
  9: '$t1',
  10: '$t2',
  11: '$t3',
  12: '$t4',
  13: '$t5',
  14: '$t6',
  15: '$t7',
  16: '$s0',
  17: '$s1',
  18: '$s2',
  19: '$s3',
  20: '$s4',
  21: '$s5',
  22: '$s6',
  23: '$s7',
  24: '$t8',
  25: '$t9',
  26: '$k0',
  27: '$k1',
  28: '$gp',
  29: '$sp',
  30: '$fp',
  31: '$ra',
};

export function registerName(value: number): string {
  return REGISTER_NAMES[value] ?? `$${value}`;
}

function fieldBits(value: number, width: number): string {
  return (value >>> 0).toString(2).padStart(width, '0').slice(-width);
}

function makeField(
  id: InstructionFieldId,
  hi: number,
  lo: number,
  value: number,
  isRegister = false,
): InstructionField {
  const width = hi - lo + 1;
  return {
    id,
    hi,
    lo,
    width,
    value,
    bits: fieldBits(value, width),
    register: isRegister ? registerName(value) : null,
  };
}

function assemble(fields: InstructionField[]): { binary: string; hex: string } {
  const chars = Array.from({ length: INSTRUCTION_BITS }, () => '0');
  for (const field of fields) {
    const start = INSTRUCTION_BITS - 1 - field.hi;
    for (let offset = 0; offset < field.bits.length; offset += 1) {
      chars[start + offset] = field.bits[offset];
    }
  }
  const binary = chars.join('');
  const hex = `0x${parseInt(binary, 2).toString(16).toUpperCase().padStart(8, '0')}`;
  return { binary, hex };
}

function rFields(op: number, rs: number, rt: number, rd: number, shamt: number, funct: number) {
  return [
    makeField('op', 31, 26, op),
    makeField('rs', 25, 21, rs, true),
    makeField('rt', 20, 16, rt, true),
    makeField('rd', 15, 11, rd, true),
    makeField('shamt', 10, 6, shamt),
    makeField('funct', 5, 0, funct),
  ];
}

function iFields(op: number, rs: number, rt: number, imm: number) {
  return [
    makeField('op', 31, 26, op),
    makeField('rs', 25, 21, rs, true),
    makeField('rt', 20, 16, rt, true),
    makeField('imm', 15, 0, imm),
  ];
}

function jFields(op: number, address: number) {
  return [makeField('op', 31, 26, op), makeField('address', 25, 0, address)];
}

/** Splits a 32-bit machine word back into R-format fields. */
export function decodeR(word: number): InstructionField[] {
  return rFields(
    (word >>> 26) & 0x3f,
    (word >>> 21) & 0x1f,
    (word >>> 16) & 0x1f,
    (word >>> 11) & 0x1f,
    (word >>> 6) & 0x1f,
    word & 0x3f,
  );
}

/** Jump target = upper 4 bits of PC + 4, then the 26-bit address field × 4. */
export function jumpTarget(pc: number, address: number): number {
  const pcPlus4 = (pc + 4) >>> 0;
  return (((pcPlus4 & 0xf0000000) | ((address << 2) >>> 0)) >>> 0);
}

function buildSteps(): InstructionFormatsStep[] {
  const steps: InstructionFormatsStep[] = [];

  const push = (
    kind: InstructionFormatsKind,
    format: InstructionFormatKind,
    assembly: string,
    fields: InstructionField[],
    msgParams: Record<string, string | number>,
    extra: { pc?: number; pcPlus4?: number; target?: number } = {},
  ): void => {
    const index = steps.length + 1;
    const { binary, hex } = assemble(fields);
    steps.push({
      id: lessonStepId(INSTRUCTION_FORMATS_ID, index),
      index,
      kind,
      format,
      assembly,
      fields,
      binary,
      hex,
      pc: extra.pc ?? null,
      pcPlus4: extra.pcPlus4 ?? null,
      target: extra.target ?? null,
      msgKey: `instructionFormats.${kind}`,
      msgParams,
    });
  };

  // 1. R-format layout: add $s1,$s2,$s3
  push(
    'rLayout',
    'R',
    'add $s1,$s2,$s3',
    rFields(0, 18, 19, 17, 0, 32),
    { assembly: 'add $s1,$s2,$s3', hex: '0x02538820', op: 0, funct: 32 },
  );

  // 2. Decode the machine word 0x00AF8020 back to an R-format instruction.
  push(
    'rDecode',
    'R',
    `add ${registerName(16)},${registerName(5)},${registerName(15)}`,
    decodeR(0x00af8020),
    { word: '0x00AF8020', assembly: 'add $s0,$a1,$t7', funct: 32 },
  );

  // 3. I-format layout: lw $t0,32($s3)
  push(
    'iLayout',
    'I',
    'lw $t0,32($s3)',
    iFields(35, 19, 8, 32),
    { assembly: 'lw $t0,32($s3)', hex: '0x8E680020', op: 35, imm: 32 },
  );

  // 4. I-format store: sw $s1,100($s2)
  push(
    'iStore',
    'I',
    'sw $s1,100($s2)',
    iFields(43, 18, 17, 100),
    { assembly: 'sw $s1,100($s2)', hex: '0xAE510064', op: 43, imm: 100 },
  );

  // 5. J-format layout: j 10000
  push(
    'jLayout',
    'J',
    'j 10000',
    jFields(2, 10000),
    { assembly: 'j 10000', hex: '0x08002710', op: 2, address: 10000 },
  );

  // 6. Jump target: PC = 0x00400000, PC + 4 = 0x00400004, address 10000.
  const pc = 0x00400000;
  const pcPlus4 = (pc + 4) >>> 0;
  const target = jumpTarget(pc, 10000);
  push(
    'jTarget',
    'J',
    'j 10000',
    jFields(2, 10000),
    {
      assembly: 'j 10000',
      pc: '0x00400000',
      pcPlus4: '0x00400004',
      address: 10000,
      shifted: '0x00009C40',
      target: '0x00009C40',
    },
    { pc, pcPlus4, target },
  );

  return steps;
}

export const INSTRUCTION_FORMATS_STEPS: readonly InstructionFormatsStep[] = buildSteps();
export const INSTRUCTION_FORMATS_BY_ID: Record<string, InstructionFormatsStep> = buildStepMap(
  INSTRUCTION_FORMATS_STEPS,
);
export const INSTRUCTION_FORMATS_STEP_IDS: readonly string[] = INSTRUCTION_FORMATS_STEPS.map(
  (step) => step.id,
);

export function getInstructionFormatsStep(id: string): InstructionFormatsStep | undefined {
  return INSTRUCTION_FORMATS_BY_ID[id];
}
