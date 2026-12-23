import { describe, expect, it } from 'vitest';
import { CLOCK_EDGES, CLOCK_INCREMENT, LOGIC_ELEMENTS, clockTrace } from './logic';

describe('logic elements', () => {
  it('lists five combinational elements and two state elements', () => {
    const combinational = LOGIC_ELEMENTS.filter((element) => element.kind === 'combinational');
    const state = LOGIC_ELEMENTS.filter((element) => element.kind === 'state');
    expect(combinational.map((element) => element.id)).toEqual(['and', 'or', 'adder', 'alu', 'mux']);
    expect(state.map((element) => element.id)).toEqual(['register', 'memory']);
  });
});

describe('edge-triggered clock loop', () => {
  it('runs before-edge and edge steps for every cycle', () => {
    const steps = clockTrace();
    expect(steps).toHaveLength(CLOCK_EDGES * 2);
    expect(steps.slice(0, 4).map((step) => `${step.cycle}.${step.phase}`)).toEqual([
      '1.before', '1.edge', '2.before', '2.edge',
    ]);
  });

  it('changes Q only on the rising edge', () => {
    const steps = clockTrace();
    expect(steps.map((step) => step.q)).toEqual([0, 4, 4, 8, 8, 12, 12, 16]);
    expect(steps[0]).toMatchObject({ phase: 'before', q: 0, d: 4 });
    expect(steps[1]).toMatchObject({ phase: 'edge', q: 4, d: 4 });
  });

  it('puts the registered value plus the increment on D', () => {
    for (const step of clockTrace(10, CLOCK_INCREMENT, 3)) {
      if (step.phase === 'before') expect(step.d).toBe(step.q + CLOCK_INCREMENT);
      else expect(step.q).toBe(step.d);
    }
  });

  it('narrates every step with logic keys', () => {
    for (const step of clockTrace()) {
      expect(step.msgKey.startsWith('logic.steps.'), step.id).toBe(true);
      expect(step.msgParams.cycle).toBe(step.cycle);
    }
  });
});
