import { describe, expect, it } from 'vitest';
import {
  INSTRUCTION_FORMATS_STEPS,
  decodeR,
  getInstructionFormatsStep,
  jumpTarget,
  registerName,
} from './instructionFormats';

describe('MIPS instruction formats (§2.5)', () => {
  it('lays out add $s1,$s2,$s3 as 0x02538820', () => {
    const step = INSTRUCTION_FORMATS_STEPS[0];
    expect(step.format).toBe('R');
    expect(step.fields.map((field) => [field.id, field.hi, field.lo, field.value])).toEqual([
      ['op', 31, 26, 0],
      ['rs', 25, 21, 18],
      ['rt', 20, 16, 19],
      ['rd', 15, 11, 17],
      ['shamt', 10, 6, 0],
      ['funct', 5, 0, 32],
    ]);
    expect(step.hex).toBe('0x02538820');
    expect(step.fields.map((field) => field.register)).toEqual([null, '$s2', '$s3', '$s1', null, null]);
    expect(step.binary).toHaveLength(32);
  });

  it('decodes 0x00AF8020 back to add $s0,$a1,$t7', () => {
    const step = INSTRUCTION_FORMATS_STEPS[1];
    expect(step.assembly).toBe('add $s0,$a1,$t7');
    expect(decodeR(0x00af8020).map((field) => field.value)).toEqual([0, 5, 15, 16, 0, 32]);
    expect(registerName(5)).toBe('$a1');
    expect(registerName(15)).toBe('$t7');
    expect(registerName(16)).toBe('$s0');
  });

  it('lays out lw and sw in I-format', () => {
    const lw = INSTRUCTION_FORMATS_STEPS[2];
    expect(lw.format).toBe('I');
    expect(lw.hex).toBe('0x8E680020');
    expect(lw.fields.map((field) => [field.id, field.value])).toEqual([
      ['op', 35],
      ['rs', 19],
      ['rt', 8],
      ['imm', 32],
    ]);
    const sw = INSTRUCTION_FORMATS_STEPS[3];
    expect(sw.hex).toBe('0xAE510064');
    expect(sw.fields.map((field) => [field.id, field.value])).toEqual([
      ['op', 43],
      ['rs', 18],
      ['rt', 17],
      ['imm', 100],
    ]);
  });

  it('lays out j 10000 and computes its target', () => {
    const j = INSTRUCTION_FORMATS_STEPS[4];
    expect(j.format).toBe('J');
    expect(j.hex).toBe('0x08002710');
    expect(j.fields.map((field) => [field.id, field.value])).toEqual([
      ['op', 2],
      ['address', 10000],
    ]);
    const target = INSTRUCTION_FORMATS_STEPS[5];
    expect(target).toMatchObject({
      pc: 0x00400000,
      pcPlus4: 0x00400004,
      target: 0x00009c40,
    });
    expect(jumpTarget(0x00400004, 10000)).toBe(0x00009c40);
  });

  it('looks states up by stable id', () => {
    expect(INSTRUCTION_FORMATS_STEPS[0].id).toBe('instruction-formats:step-01');
    expect(getInstructionFormatsStep('instruction-formats:step-04')).toEqual(
      INSTRUCTION_FORMATS_STEPS[3],
    );
  });
});
