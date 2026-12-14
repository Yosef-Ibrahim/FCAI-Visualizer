import { Cpu, Gauge, GitCompareArrows, Waypoints } from 'lucide-react';

export const CO_COURSE_PATH = '/courses/computer-organization';

export type ComputerOrganizationVisual = 'single-cycle' | 'pipeline' | 'hazards' | 'compare';

export const computerOrganizationTopics: ReadonlyArray<{
  id: ComputerOrganizationVisual;
  title: string;
  description: string;
  icon: typeof Cpu;
  tags: string[];
  section: string;
}> = [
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
    id: 'hazards',
    title: 'Data and Control Hazards',
    description: 'See one load-use hazard both as forwarding and as a stall, then flush the instruction behind a taken branch.',
    icon: Waypoints,
    tags: ['Forwarding', 'One-cycle stall', 'Branch flush'],
    section: '§4.7–4.8',
  },
  {
    id: 'compare',
    title: 'Single-Cycle vs Pipeline',
    description: 'Run the same program both ways and price the ideal speedup against what the hazards actually cost.',
    icon: GitCompareArrows,
    tags: ['Same program', 'Elapsed time', 'Hazard cost'],
    section: '§4.10',
  },
];
