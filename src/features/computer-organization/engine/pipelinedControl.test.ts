import { describe, expect, it } from 'vitest';
import { CONTROL_SIGNAL_KEYS } from './control';
import {
  CONTROL_GROUPS,
  CONTROL_TRACE_KINDS,
  PIPELINE_REGISTERS,
  controlTrace,
  groupReadings,
  readingsLabel,
} from './pipelinedControl';

describe('control groups', () => {
  it('covers all nine control lines exactly once', () => {
    const grouped = Object.values(CONTROL_GROUPS).flat();
    expect(grouped).toHaveLength(CONTROL_SIGNAL_KEYS.length);
    expect(new Set(grouped)).toEqual(new Set(CONTROL_SIGNAL_KEYS));
  });

  it('keeps the book’s EX, MEM and WB groups', () => {
    expect(CONTROL_GROUPS.EX).toEqual(['RegDst', 'ALUOp', 'ALUSrc']);
    expect(CONTROL_GROUPS.MEM).toEqual(['Branch', 'MemRead', 'MemWrite']);
    expect(CONTROL_GROUPS.WB).toEqual(['MemtoReg', 'RegWrite']);
  });
});

describe('pipelined control trace', () => {
  it('walks one instruction through five cycles', () => {
    const steps = controlTrace('lw');
    expect(steps.map((step) => step.stage)).toEqual(['IF', 'ID', 'EX', 'MEM', 'WB']);
    expect(steps.map((step) => step.cycle)).toEqual([1, 2, 3, 4, 5]);
    expect(steps.map((step) => step.consumes)).toEqual([null, 'ID', 'EX', 'MEM', 'WB']);
  });

  it('moves the instruction register by register with its control groups', () => {
    const held = controlTrace('lw').map((step) => step.registers
      .filter((register) => register.holds)
      .map((register) => `${register.register}:${register.groups.map((group) => group.group).join('+')}`)
      .join(','));
    expect(held).toEqual([
      'IF/ID:',
      'ID/EX:EX+MEM+WB',
      'EX/MEM:MEM+WB',
      'MEM/WB:WB',
      '',
    ]);
  });

  it('reads the lw values from the matching stage', () => {
    const label = (group: 'EX' | 'MEM' | 'WB') =>
      readingsLabel(groupReadings('lw', group));
    expect(label('EX')).toBe('RegDst=0, ALUOp=00, ALUSrc=1');
    expect(label('MEM')).toBe('Branch=0, MemRead=1, MemWrite=0');
    expect(label('WB')).toBe('MemtoReg=1, RegWrite=1');
  });

  it('narrates every step of each walked instruction', () => {
    for (const kind of CONTROL_TRACE_KINDS) {
      for (const step of controlTrace(kind)) {
        expect(step.msgKey.startsWith('pipelinedControl.steps.'), step.id).toBe(true);
        expect(step.registers).toHaveLength(PIPELINE_REGISTERS.length);
        expect(step.text.length).toBeGreaterThan(0);
      }
    }
  });

  it('prints the group readings for a step', () => {
    expect(readingsLabel(groupReadings('add', 'WB'))).toBe('MemtoReg=0, RegWrite=1');
  });
});
