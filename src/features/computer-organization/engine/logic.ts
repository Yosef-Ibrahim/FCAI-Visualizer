// ── Logic design conventions (§4.2, Figures 4.3–4.4) ────────────────────────
// The two element families the chapter builds from, plus the edge-triggered
// clock loop of Figure 4.4: a register, a +4 combinational block, and a clock
// that writes D into Q only on the rising edge.

export type LogicElementId = 'and' | 'or' | 'adder' | 'alu' | 'mux' | 'register' | 'memory';
export type LogicElementKind = 'combinational' | 'state';

export interface LogicElement {
  id: LogicElementId;
  kind: LogicElementKind;
}

/** The elements the chapter's datapath is built from. */
export const LOGIC_ELEMENTS: readonly LogicElement[] = [
  { id: 'and', kind: 'combinational' },
  { id: 'or', kind: 'combinational' },
  { id: 'adder', kind: 'combinational' },
  { id: 'alu', kind: 'combinational' },
  { id: 'mux', kind: 'combinational' },
  { id: 'register', kind: 'state' },
  { id: 'memory', kind: 'state' },
];

/** Rising clock edges shown in the clocking walkthrough. */
export const CLOCK_EDGES = 4;
/** Increment the combinational block feeds back to the register. */
export const CLOCK_INCREMENT = 4;

export interface ClockStep {
  id: string;
  /** 1-based clock cycle. */
  cycle: number;
  /** 'before' = inputs settled, clock not yet risen; 'edge' = the rising edge wrote D into Q. */
  phase: 'before' | 'edge';
  /** Value on the register input D. */
  d: number;
  /** Value on the register output Q after this step. */
  q: number;
  msgKey: string;
  msgParams: Record<string, string | number>;
}

/**
 * Figure 4.4 in motion: the register holds Q, the +4 block puts Q + 4 on D,
 * and each rising clock edge copies D into Q. Nothing changes Q before an edge.
 */
export function clockTrace(
  start = 0,
  increment = CLOCK_INCREMENT,
  edges = CLOCK_EDGES,
): ClockStep[] {
  const steps: ClockStep[] = [];
  let q = start;
  for (let cycle = 1; cycle <= edges; cycle += 1) {
    const d = q + increment;
    steps.push({
      id: `clock${cycle}.before`,
      cycle,
      phase: 'before',
      d,
      q,
      msgKey: 'logic.steps.before',
      msgParams: { cycle, q, d },
    });
    q = d;
    steps.push({
      id: `clock${cycle}.edge`,
      cycle,
      phase: 'edge',
      d,
      q,
      msgKey: 'logic.steps.edge',
      msgParams: { cycle, q },
    });
  }
  return steps;
}
