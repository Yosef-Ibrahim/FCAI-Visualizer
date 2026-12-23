import { describe, expect, it } from 'vitest';
import { CONTROL, KINDS_BY_FORMAT, REG, aluControlOp, decodeWord } from './instructions';
import { SAMPLE_ADD, SAMPLE_STATE, aluResult, singleCycleSteps, stepsFor } from './datapath';
import { COMPONENT_IDS, COMPONENT_SIGNALS, CONTROL_SIGNAL_KEYS, aluControlSummary, readSignals } from './control';

describe('instruction fields', () => {
  it('decodes add $t1, $t2, $t3 as 0 / 10 / 11 / 9 / 0 / 32', () => {
    const { fields } = SAMPLE_ADD;
    expect([
      fields.opcode,
      fields.rs,
      fields.rt,
      fields.rd,
      fields.shamt,
      fields.funct,
    ]).toEqual([0, 10, 11, 9, 0, 32]);
  });

  it('round-trips the machine word through the bit fields', () => {
    expect(SAMPLE_ADD.word).toBe(0x014b4820);
    expect(decodeWord(SAMPLE_ADD.word)).toEqual(SAMPLE_ADD.fields);
  });
});

describe('control signals', () => {
  it('asserts the add row from the chapter', () => {
    expect(CONTROL.add).toEqual({
      RegDst: 1, ALUSrc: 0, MemtoReg: 0, RegWrite: 1,
      MemRead: 0, MemWrite: 0, Branch: 0, Jump: 0, ALUOp: 2,
    });
  });

  it('gives lw, sw and beq their own rows', () => {
    expect(CONTROL.lw).toMatchObject({ RegDst: 0, ALUSrc: 1, MemtoReg: 1, RegWrite: 1, MemRead: 1, MemWrite: 0, Branch: 0, ALUOp: 0 });
    expect(CONTROL.sw).toMatchObject({ RegWrite: 0, MemRead: 0, MemWrite: 1, ALUOp: 0 });
    expect(CONTROL.beq).toMatchObject({ RegWrite: 0, MemWrite: 0, Branch: 1, ALUOp: 1 });
  });

  it('turns ALUOp plus funct into the 4-bit ALU code', () => {
    expect(aluControlOp(CONTROL.add, 32).toString(2).padStart(4, '0')).toBe('0010');
    expect(aluControlOp(CONTROL.lw, 0).toString(2).padStart(4, '0')).toBe('0010');
    expect(aluControlOp(CONTROL.beq, 0).toString(2).padStart(4, '0')).toBe('0110');
  });
});

describe('datapath values', () => {
  it('computes the register sum for add', () => {
    const a = SAMPLE_STATE.registers[REG.t2];
    const b = SAMPLE_STATE.registers[REG.t3];
    expect(a).toBe(9);
    expect(b).toBe(17);
    expect(aluResult(SAMPLE_STATE, SAMPLE_ADD)).toBe(a + b);
    expect(aluResult(SAMPLE_STATE, SAMPLE_ADD)).toBe(26);
  });

  it('computes the effective address for lw and sw', () => {
    const lw = stepsFor('lw');
    const memoryStep = lw.find((step) => step.id === 'lw.memoryLoad');
    expect(memoryStep?.values.address).toBe('17');
    expect(memoryStep?.values.readData).toBe('42');
  });

  it('resolves the branch target and reports not taken', () => {
    const branch = stepsFor('beq').at(-1);
    expect(branch?.values.taken).toBe('0');
    expect(branch?.values.pcSrc).toBe('0');
    expect(branch?.values.target).toBe('20');
  });
});

describe('step order', () => {
  it('walks add as fetch, decode, execute, writeback', () => {
    expect(singleCycleSteps(SAMPLE_ADD).map((step) => step.stage)).toEqual([
      'fetch', 'decode', 'execute', 'writeback',
    ]);
  });

  it('inserts the memory stage for lw and sw', () => {
    expect(stepsFor('lw').map((step) => step.stage)).toEqual([
      'fetch', 'decode', 'execute', 'memory', 'writeback',
    ]);
    expect(stepsFor('sw').map((step) => step.stage)).toEqual([
      'fetch', 'decode', 'execute', 'memory',
    ]);
  });

  it('keeps every step drawable and narrated', () => {
    for (const kind of KINDS_BY_FORMAT.R.concat(KINDS_BY_FORMAT.I, KINDS_BY_FORMAT.J)) {
      for (const step of stepsFor(kind)) {
        expect(step.activeComponents.length, step.id).toBeGreaterThan(0);
        expect(step.activeWires.length, step.id).toBeGreaterThan(0);
        expect(step.msgKey.startsWith('steps.'), step.id).toBe(true);
        expect(Object.keys(step.control)).toHaveLength(9);
      }
    }
  });

  it('writes the ALU result into $t1 for add', () => {
    const last = stepsFor('add').at(-1);
    expect(last?.values.writeReg).toBe('$t1');
    expect(last?.values.writeData).toBe('26');
  });

  it('passes the placeholders the fetch and decode sentences read', () => {
    const [fetch, decode] = stepsFor('add');
    expect(fetch.msgParams).toMatchObject({ pc: 0 });
    expect(decode.msgParams).toMatchObject({ opcode: 0 });
  });
});

describe('control guide', () => {
  it('maps blocks to real signals and lists every block id', () => {
    for (const id of Object.keys(COMPONENT_SIGNALS)) {
      expect(COMPONENT_IDS).toContain(id);
      for (const key of COMPONENT_SIGNALS[id]) {
        expect(CONTROL_SIGNAL_KEYS).toContain(key);
      }
    }
    expect(COMPONENT_SIGNALS.control).toEqual([...CONTROL_SIGNAL_KEYS]);
  });

  it('reads nine signals and marks the asserted ones', () => {
    const readings = readSignals(CONTROL.add);
    expect(readings).toHaveLength(9);
    expect(readings.find((reading) => reading.key === 'RegWrite')).toMatchObject({ bits: '1', asserted: true });
    expect(readings.find((reading) => reading.key === 'ALUOp')).toMatchObject({ bits: '10', asserted: true });
    expect(readSignals(CONTROL.sw).find((reading) => reading.key === 'ALUOp')).toMatchObject({ bits: '00', asserted: false });
  });

  it('summarises the ALU control code and operation', () => {
    expect(aluControlSummary('add')).toEqual({ code: '0010', op: 'add' });
    expect(aluControlSummary('beq')).toEqual({ code: '0110', op: 'sub' });
    expect(aluControlSummary('sll')).toEqual({ code: '0011', op: 'sll' });
  });
});

describe('instruction formats', () => {
  it('groups the eleven instructions by format', () => {
    expect(KINDS_BY_FORMAT.R).toEqual(['add', 'sub', 'and', 'or', 'slt', 'sll']);
    expect(KINDS_BY_FORMAT.I).toEqual(['lw', 'sw', 'beq', 'addi']);
    expect(KINDS_BY_FORMAT.J).toEqual(['j']);
  });

  it('computes each R-format operation from the sample registers', () => {
    expect(stepsFor('add').at(-1)?.values.writeData).toBe('26');
    expect(stepsFor('sub').at(-1)?.values.writeData).toBe('-8');
    expect(stepsFor('and').at(-1)?.values.writeData).toBe('1');
    expect(stepsFor('or').at(-1)?.values.writeData).toBe('25');
    expect(stepsFor('slt').at(-1)?.values.writeData).toBe('1');
    expect(stepsFor('sll').at(-1)?.values.writeData).toBe('36');
  });

  it('gives every R-format instruction its own ALU control code', () => {
    const code = (kind: 'add' | 'sub' | 'and' | 'or' | 'slt' | 'sll') =>
      stepsFor(kind).find((entry) => entry.stage === 'execute')?.values.aluControl;
    expect(code('and')).toBe('0000');
    expect(code('or')).toBe('0001');
    expect(code('add')).toBe('0010');
    expect(code('sll')).toBe('0011');
    expect(code('sub')).toBe('0110');
    expect(code('slt')).toBe('0111');
  });

  it('writes addi into rt and asserts ALUSrc', () => {
    const steps = stepsFor('addi');
    expect(CONTROL.addi).toMatchObject({ RegDst: 0, ALUSrc: 1, RegWrite: 1, MemtoReg: 0 });
    expect(steps.at(-1)?.values).toMatchObject({ writeReg: '$t6', writeData: '14' });
  });

  it('walks a jump as fetch, decode, jump', () => {
    expect(stepsFor('j').map((entry) => entry.stage)).toEqual(['fetch', 'decode', 'jump']);
    expect(CONTROL.j.Jump).toBe(1);
    const jump = stepsFor('j').at(-1);
    expect(jump?.values.jumpAddress).toBe('4000');
  });
});
