import {
  Binary,
  Boxes,
  Calculator,
  CircuitBoard,
  Cpu,
  Gauge,
  GitCompareArrows,
  GitFork,
  HardDrive,
  Layers,
  MemoryStick,
  SlidersHorizontal,
  Table2,
  Waypoints,
} from 'lucide-react';
import type { LessonId } from './lessons/types';

export const CO_COURSE_PATH = '/courses/computer-organization';

/** Chapter 4–5 visuals rendered by `ComputerOrganizationPage`. */
export type ComputerOrganizationVisual =
  | 'logic'
  | 'single-cycle'
  | 'pipeline'
  | 'pipelined-control'
  | 'hazards'
  | 'branch-prediction'
  | 'compare'
  | 'memory-hierarchy'
  | 'memory-technologies';

/** Step-based lessons rendered by `ComputerOrganizationLessonPage`. */
export type ComputerOrganizationLessonId = LessonId;

export type ComputerOrganizationTopicId =
  | ComputerOrganizationVisual
  | ComputerOrganizationLessonId;

export interface ComputerOrganizationTopic {
  id: ComputerOrganizationTopicId;
  title: string;
  description: string;
  icon: typeof Cpu;
  tags: string[];
  section: string;
}

export const computerOrganizationVisuals: ReadonlyArray<
  ComputerOrganizationTopic & { id: ComputerOrganizationVisual }
> = [
  {
    id: 'logic',
    title: 'Logic Design Conventions',
    description: 'Tell combinational elements from state elements, then watch a rising clock edge update a register while the logic between edges settles.',
    icon: CircuitBoard,
    tags: ['Combinational vs state', 'Edge-triggered clock', 'Chapter 4 elements'],
    section: '§4.2',
  },
  {
    id: 'single-cycle',
    title: 'Single-Cycle Datapath',
    description: 'Follow add, lw, sw and beq across the whole datapath, with every control signal shown at its own value.',
    icon: Cpu,
    tags: ['add / lw / sw / beq', 'Control signals', 'ALU control'],
    section: '§4.3–4.4',
  },
  {
    id: 'pipeline',
    title: 'Five-Stage Pipeline',
    description: 'Move one program through IF, ID, EX, MEM and WB and compare throughput against a single instruction’s latency.',
    icon: Gauge,
    tags: ['5 stages', 'Occupancy grid', 'Clock period'],
    section: '§4.5–4.6',
  },
  {
    id: 'pipelined-control',
    title: 'Pipelined Control',
    description: 'See the nine control lines grouped by stage and carried with each instruction through the pipeline registers.',
    icon: SlidersHorizontal,
    tags: ['EX / MEM / WB groups', 'Pipeline registers', 'Nine signals'],
    section: '§4.6',
  },
  {
    id: 'hazards',
    title: 'Data and Control Hazards',
    description: 'See one load-use hazard both as forwarding and as a stall, then flush the instruction behind a taken branch.',
    icon: Waypoints,
    tags: ['Forwarding', 'One-cycle stall', 'Branch flush'],
    section: '§4.7–4.8',
  },
  {
    id: 'branch-prediction',
    title: 'Control Hazards and Branch Prediction',
    description: 'Price a taken branch when it resolves in MEM or in ID, then step a 1-bit and a 2-bit predictor through the book’s loop branch.',
    icon: GitFork,
    tags: ['Branch penalty', '1-bit predictor', '2-bit predictor'],
    section: '§4.8',
  },
  {
    id: 'compare',
    title: 'Single-Cycle vs Pipeline',
    description: 'Run the same program both ways and price the ideal speedup against what the hazards actually cost.',
    icon: GitCompareArrows,
    tags: ['Same program', 'Elapsed time', 'Hazard cost'],
    section: '§4.10',
  },
  {
    id: 'memory-hierarchy',
    title: 'Memory Hierarchy and Locality',
    description: 'See why caches exist: watch a trace hit or miss in a small upper level, and how temporal and spatial locality change the hit rate.',
    icon: Layers,
    tags: ['Temporal & spatial locality', 'Hit rate', 'Average access time'],
    section: '§5.1',
  },
  {
    id: 'memory-technologies',
    title: 'Memory Technologies',
    description: 'Compare SRAM, DRAM, flash and magnetic disk by access time and cost on a log scale, with the disk rotation delay worked out.',
    icon: HardDrive,
    tags: ['SRAM / DRAM / Flash / Disk', 'Access time & cost', 'Rotational latency'],
    section: '§5.2',
  },
];

export const computerOrganizationLessons: ReadonlyArray<
  ComputerOrganizationTopic & { id: ComputerOrganizationLessonId }
> = [
  {
    id: 'cache-direct',
    title: 'Direct-Mapped Caches',
    description: 'Split a 32-bit address into tag, index and offset with the arithmetic shown, then step 14 addresses through a 128-byte cache with 16-byte blocks: 6 hits, 8 misses and a 42.9% hit rate.',
    icon: Layers,
    tags: ['128 B cache · 16 B blocks', '14-address trace', '6 hits · 8 misses · 42.9%'],
    section: '§5.3',
  },
  {
    id: 'cache-associative',
    title: 'Set-Associative Caches',
    description: 'Regroup the same 8 blocks into 2-way and 4-way sets, replay the same 14 addresses, compare 8 / 6 / 5 misses and toggle the LRU view; AMAT, CPI and the three Cs close the walkthrough.',
    icon: Boxes,
    tags: ['Direct 8 · 2-way 6 · 4-way 5 misses', 'LRU view toggle', 'AMAT and CPI'],
    section: '§5.4',
  },
  {
    id: 'virtual-memory',
    title: 'Virtual Memory and the TLB',
    description: 'Split a virtual address into VPN and page offset, then follow the TLB lookup, the page table walk, a page fault and the retry until the physical address comes out.',
    icon: Waypoints,
    tags: ['32-bit VA, 4 KiB pages', 'TLB and page table', 'Page fault and retry'],
    section: '§5.7',
  },
  {
    id: 'instruction-formats',
    title: 'MIPS Instruction Formats',
    description: 'Lay out the 32 bits of R, I and J instructions field by field — add, lw, sw and j — decode 0x00AF8020 back to assembly, and work out the jump target.',
    icon: Binary,
    tags: ['R / I / J fields', 'Decode a machine word', 'Jump target'],
    section: '§2.5',
  },
  {
    id: 'dram',
    title: 'DRAM and the Row Buffer',
    description: 'Split an address into row and column, watch the row buffer open on a row miss and serve a 10 ns column hit, and total the elapsed time of the trace.',
    icon: MemoryStick,
    tags: ['Row and column bits', 'Row hit / row miss', '60 ns vs 10 ns'],
    section: '§5.2',
  },
  {
    id: 'ieee754',
    title: 'IEEE 754 Floating Point',
    description: 'Encode 0.75 as sign, exponent and fraction step by step in single and double precision, then unpack 0xC0A00000 back to −5.0.',
    icon: Calculator,
    tags: ['1 / 8 / 23 bits', '0.75 → 0x3F400000', 'Decode 0xC0A00000'],
    section: '§3.5',
  },
  {
    id: 'memory-layout',
    title: 'Memory Layout, Endianness and Alignment',
    description: 'Store one word big-endian and little-endian, address an int array with lw, and see padding and alignment grow a struct from 8 to 12 bytes.',
    icon: Table2,
    tags: ['Big vs little endian', 'Array offsets', 'Struct padding and alignment'],
    section: '§2.3',
  },
];

export const computerOrganizationTopics: ReadonlyArray<ComputerOrganizationTopic> = [
  ...computerOrganizationVisuals,
  ...computerOrganizationLessons,
];
