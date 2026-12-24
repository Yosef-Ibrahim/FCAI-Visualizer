// ── Datapath geometry (§4.3) ────────────────────────────────────────────────
// Positions and labels follow Figure 4.17 of the book so the diagram reads the
// same way: PC on the left, instruction memory, registers, ALU, data memory on
// the right, the branch adder on top and the control unit at the bottom.
// Nothing measures the DOM; the scene projects this table straight into SVG.

export type Shape = 'box' | 'alu' | 'mux' | 'adder' | 'control';

export interface Pin {
  text: string;
  x: number;
  y: number;
  anchor?: 'start' | 'middle' | 'end';
}

export interface ComponentNode {
  id: string;
  /** Centre label, in the book's own words. */
  lines: string[];
  shape: Shape;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pin words drawn around the shape (Read address, Write data, …). */
  pins?: Pin[];
  /** Draws the centre label under the shape instead of inside it. */
  labelBelow?: boolean;
}

export interface WirePath {
  id: string;
  d: string;
  labelX: number;
  labelY: number;
}

export const DATAPATH_WIDTH = 1240;
export const DATAPATH_HEIGHT = 700;

export const COMPONENTS: readonly ComponentNode[] = [
  {
    id: 'pc', lines: ['PC'], shape: 'box', x: 40, y: 300, w: 54, h: 80,
  },
  {
    id: 'pcAdder', lines: ['Add'], shape: 'adder', x: 150, y: 118, w: 96, h: 56,
    pins: [{ text: '4', x: 118, y: 122, anchor: 'end' }],
  },
  {
    id: 'pcMux', lines: [], shape: 'mux', x: 1000, y: 100, w: 44, h: 68,
    pins: [
      { text: '0', x: 1022, y: 116, anchor: 'middle' },
      { text: '1', x: 1022, y: 156, anchor: 'middle' },
      { text: 'Mux', x: 1022, y: 138, anchor: 'middle' },
      { text: 'PCSrc', x: 976, y: 190, anchor: 'middle' },
    ],
  },
  {
    id: 'imem', lines: ['Instruction', 'memory'], shape: 'box', x: 150, y: 260, w: 130, h: 150,
    pins: [
      { text: 'Read', x: 156, y: 286, anchor: 'start' },
      { text: 'address', x: 156, y: 299, anchor: 'start' },
      { text: 'Instruction [31-0]', x: 286, y: 250, anchor: 'start' },
    ],
  },
  {
    id: 'regDstMux', lines: [], shape: 'mux', x: 330, y: 320, w: 40, h: 64,
    pins: [
      { text: '0', x: 350, y: 336, anchor: 'middle' },
      { text: '1', x: 350, y: 372, anchor: 'middle' },
      { text: 'Mux', x: 350, y: 356, anchor: 'middle' },
    ],
  },
  {
    id: 'registers', lines: ['Registers'], shape: 'box', x: 400, y: 250, w: 190, h: 172,
    pins: [
      { text: 'Read register 1', x: 406, y: 276, anchor: 'start' },
      { text: 'Read register 2', x: 406, y: 312, anchor: 'start' },
      { text: 'Write register', x: 406, y: 356, anchor: 'start' },
      { text: 'Write data', x: 406, y: 392, anchor: 'start' },
      { text: 'Read data 1', x: 584, y: 276, anchor: 'end' },
      { text: 'Read data 2', x: 584, y: 312, anchor: 'end' },
    ],
  },
  {
    id: 'aluSrcMux', lines: [], shape: 'mux', x: 600, y: 380, w: 40, h: 64,
    pins: [
      { text: '0', x: 620, y: 396, anchor: 'middle' },
      { text: '1', x: 620, y: 432, anchor: 'middle' },
      { text: 'Mux', x: 620, y: 416, anchor: 'middle' },
    ],
  },
  {
    id: 'alu', lines: ['ALU'], shape: 'alu', x: 680, y: 270, w: 104, h: 118,
    pins: [{ text: 'Zero', x: 786, y: 300, anchor: 'start' }],
  },
  {
    id: 'dmem', lines: ['Data', 'memory'], shape: 'box', x: 860, y: 370, w: 130, h: 150,
    pins: [
      { text: 'Address', x: 866, y: 396, anchor: 'start' },
      { text: 'Write data', x: 866, y: 496, anchor: 'start' },
      { text: 'Read data', x: 984, y: 396, anchor: 'end' },
      { text: 'MemRead', x: 924, y: 352, anchor: 'middle' },
      { text: 'MemWrite', x: 924, y: 534, anchor: 'middle' },
    ],
  },
  {
    id: 'memToRegMux', lines: [], shape: 'mux', x: 1040, y: 430, w: 40, h: 64,
    pins: [
      { text: '1', x: 1060, y: 446, anchor: 'middle' },
      { text: '0', x: 1060, y: 482, anchor: 'middle' },
      { text: 'Mux', x: 1060, y: 466, anchor: 'middle' },
    ],
  },
  {
    id: 'signExtend', lines: ['Sign-extend'], shape: 'box', x: 330, y: 470, w: 112, h: 54,
  },
  {
    id: 'shiftLeft', lines: ['Shift left 2'], shape: 'box', x: 480, y: 162, w: 112, h: 46,
  },
  {
    id: 'branchAdder', lines: ['Add'], shape: 'adder', x: 700, y: 92, w: 96, h: 56,
  },
  {
    id: 'branchAnd', lines: ['AND'], shape: 'box', x: 610, y: 208, w: 70, h: 46,
  },
  {
    id: 'control', lines: ['Control'], shape: 'control', x: 330, y: 560, w: 140, h: 72,
  },
  {
    id: 'aluControl', lines: ['ALU control'], shape: 'control', x: 640, y: 582, w: 138, h: 62,
  },
];

export const WIRES: readonly WirePath[] = [
  // PC → instruction memory, and the PC + 4 adder.
  { id: 'pcToImem', d: 'M 94 340 H 150', labelX: 122, labelY: 332 },
  { id: 'pcToAdder', d: 'M 60 300 V 146 H 150', labelX: 104, labelY: 138 },
  { id: 'fourToAdder', d: 'M 126 146 H 150', labelX: 134, labelY: 136 },
  { id: 'adderToPcMux', d: 'M 246 146 H 1000', labelX: 300, labelY: 138 },
  { id: 'pcMuxToPc', d: 'M 1044 134 H 1090 V 56 H 20 V 322 H 40', labelX: 210, labelY: 48 },

  // Instruction fields out of instruction memory.
  { id: 'imemToControl', d: 'M 280 250 V 596 H 330', labelX: 240, labelY: 242 },
  { id: 'imemToRs', d: 'M 280 300 H 400', labelX: 340, labelY: 292 },
  { id: 'imemToRt', d: 'M 280 330 H 400', labelX: 340, labelY: 322 },
  { id: 'imemToRd', d: 'M 280 368 H 330', labelX: 300, labelY: 360 },
  { id: 'regDstToRegs', d: 'M 370 352 H 400', labelX: 385, labelY: 344 },
  { id: 'imemToImm', d: 'M 280 398 V 497 H 330', labelX: 300, labelY: 490 },
  { id: 'immToSignExtend', d: 'M 280 404 V 497 H 330', labelX: 300, labelY: 508 },

  // Register operands into the ALU and the lower mux.
  { id: 'rsToRegs', d: 'M 280 312 H 400', labelX: 340, labelY: 304 },
  { id: 'rtToRegs', d: 'M 280 322 H 400', labelX: 340, labelY: 340 },
  { id: 'regsToAlu', d: 'M 590 290 H 680', labelX: 612, labelY: 282 },
  { id: 'rtToAluSrc', d: 'M 590 336 H 596 V 412 H 600', labelX: 592, labelY: 328 },
  { id: 'signExtendToAluSrc', d: 'M 442 497 H 560 V 412 H 600', labelX: 500, labelY: 489 },
  { id: 'aluSrcToAlu', d: 'M 640 412 H 660 V 386 H 680', labelX: 660, labelY: 404 },

  // ALU output to data memory and to the write-back mux.
  { id: 'aluOut', d: 'M 784 330 H 860', labelX: 822, labelY: 322 },
  { id: 'aluToDmem', d: 'M 784 330 H 830 V 410 H 860', labelX: 846, labelY: 402 },
  { id: 'aluToMemToReg', d: 'M 784 356 H 1010 V 462 H 1040', labelX: 900, labelY: 348 },
  { id: 'rtToDmem', d: 'M 590 372 H 620 V 492 H 860', labelX: 700, labelY: 484 },
  { id: 'dmemToMemToReg', d: 'M 990 392 H 1015 V 440 H 1040', labelX: 1002, labelY: 384 },
  { id: 'memToRegToRegs', d: 'M 1080 462 H 1120 V 660 H 370 V 396 H 400', labelX: 760, labelY: 672 },

  // Branch path.
  { id: 'shiftToBranchAdder', d: 'M 592 185 H 660 V 120 H 700', labelX: 630, labelY: 112 },
  { id: 'adder4ToBranchAdder', d: 'M 246 146 H 300 V 76 H 700 V 92', labelX: 520, labelY: 68 },
  { id: 'zeroToAnd', d: 'M 786 292 H 700 V 231 H 680', labelX: 720, labelY: 284 },
  { id: 'branchToAnd', d: 'M 470 596 H 560 V 231 H 610', labelX: 520, labelY: 223 },
  { id: 'andToPcMux', d: 'M 680 231 H 760 V 176 H 900 V 120 H 1000', labelX: 800, labelY: 168 },
  { id: 'branchAdderToPcMux', d: 'M 796 120 H 900 V 96 H 1000', labelX: 860, labelY: 88 },

  // Jump path (J-format): the target field shifted left by two.
  { id: 'imemToTarget', d: 'M 280 236 H 320 V 148 H 480 V 162', labelX: 400, labelY: 140 },
  { id: 'targetToShift', d: 'M 280 236 H 320 V 148 H 480 V 162', labelX: 420, labelY: 156 },

  // Control signals.
  { id: 'controlRegDst', d: 'M 330 586 H 300 V 352 H 330', labelX: 286, labelY: 344 },
  { id: 'controlRegWrite', d: 'M 470 586 H 508 V 430 H 470 V 400 H 470', labelX: 500, labelY: 578 },
  { id: 'controlAluSrc', d: 'M 470 606 H 600 V 444', labelX: 540, labelY: 598 },
  { id: 'controlMemRead', d: 'M 470 626 H 900 V 370', labelX: 700, labelY: 618 },
  { id: 'controlMemWrite', d: 'M 470 640 H 940 V 520', labelX: 700, labelY: 632 },
  { id: 'controlMemToReg', d: 'M 470 662 H 1060 V 494', labelX: 760, labelY: 654 },
  { id: 'controlBranch', d: 'M 470 672 H 520 V 231 H 610', labelX: 500, labelY: 664 },
  { id: 'controlJump', d: 'M 330 566 H 300 V 96 H 1000', labelX: 290, labelY: 88 },
  { id: 'aluOpToAluControl', d: 'M 470 620 H 640', labelX: 550, labelY: 612 },
  { id: 'aluControlToAlu', d: 'M 778 596 H 820 V 396 H 700', labelX: 800, labelY: 588 },
];

export const COMPONENT_BY_ID = new Map(COMPONENTS.map((node) => [node.id, node]));
