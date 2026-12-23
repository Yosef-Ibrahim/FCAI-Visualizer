import { CircuitBoard, Cpu, Gauge, GitCompareArrows, GitFork, HardDrive, Layers, SlidersHorizontal, Waypoints } from 'lucide-react';

export const CO_COURSE_PATH = '/courses/computer-organization';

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

export const computerOrganizationTopics: ReadonlyArray<{
  id: ComputerOrganizationVisual;
  title: string;
  description: string;
  icon: typeof Cpu;
  tags: string[];
  section: string;
}> = [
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
