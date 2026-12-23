// ── Virtual memory (§5.7, Figures 5.25–5.26) ────────────────────────────────
// A 32-bit virtual address splits into a 20-bit virtual page number (VPN) and a
// 12-bit page offset (4 KiB pages). The TLB is a small four-entry cache of
// translations; on a TLB miss the page table supplies the 18-bit physical page
// number (PPN), and the unchanged offset forms the physical address. A PTE
// with valid = 0 raises a page fault: the OS copies the page from disk into a
// free frame, records the translation, and retries the access.
//
// The trace touches two mapped virtual pages and one unmapped page:
// 0x00403ABC → 0x000C2ABC, 0x00403048 → 0x000C2048 (same page, TLB hit),
// and 0x0050F100 → page fault → frame 0x000D5 → 0x000D5100.

import {
  buildStepMap,
  lessonStepId,
  type LessonId,
  type LessonStepBase,
} from '../lessons/types';

export const VIRTUAL_MEMORY_ID: LessonId = 'virtual-memory';
export const VA_BITS = 32;
export const VPN_BITS = 20;
export const PAGE_OFFSET_BITS = 12;
export const PPN_BITS = 18;
export const PAGE_SIZE = 1 << PAGE_OFFSET_BITS;
export const TLB_ENTRIES = 4;

export interface TlbEntry {
  vpn: number;
  ppn: number;
}

export type VirtualMemoryKind =
  | 'split'
  | 'tlbMiss'
  | 'pageWalk'
  | 'tlbFill'
  | 'physical'
  | 'tlbHit'
  | 'pageFault'
  | 'diskLoad';

export interface VirtualMemoryStep extends LessonStepBase {
  kind: VirtualMemoryKind;
  /** Virtual address accessed on this step. */
  va: number;
  vpn: number;
  offset: number;
  /** Physical page number when it is known. */
  ppn: number | null;
  /** Physical address when it is known. */
  pa: number | null;
  /** TLB contents after this step (four slots, empty slots are null). */
  tlb: Array<TlbEntry | null>;
  tlbHit: boolean;
  pageFault: boolean;
  /** Valid bit read from the page table, or null when no PTE was read. */
  valid: boolean | null;
  /** True for the retried access after the page fault was handled. */
  retry: boolean;
}

const hex = (value: number, digits: number): string =>
  `0x${value.toString(16).toUpperCase().padStart(digits, '0')}`;

export const formatVa = (value: number): string => hex(value, 8);
export const formatVpn = (value: number): string => hex(value, 5);
export const formatOffset = (value: number): string => hex(value, 3);
export const formatPpn = (value: number): string => hex(value, 5);
export const formatPa = (value: number): string => hex(value, 8);

/** Maps a virtual address to its virtual page number and page offset. */
export function splitVa(va: number): { va: number; vpn: number; offset: number } {
  return {
    va,
    vpn: va >>> PAGE_OFFSET_BITS,
    offset: va & (PAGE_SIZE - 1),
  };
}

/** Physical address = physical page number in the upper bits + unchanged offset. */
export function physicalAddress(ppn: number, offset: number): number {
  return ((ppn << PAGE_OFFSET_BITS) | offset) >>> 0;
}

function buildSteps(): VirtualMemoryStep[] {
  const tlb: Array<TlbEntry | null> = [
    { vpn: 0x0010a, ppn: 0x000a1 },
    { vpn: 0x00234, ppn: 0x000b7 },
    null,
    null,
  ];
  const snapshot = (): Array<TlbEntry | null> =>
    tlb.map((entry) => (entry ? { ...entry } : null));
  const steps: VirtualMemoryStep[] = [];

  const push = (step: Omit<VirtualMemoryStep, 'id' | 'index'>): void => {
    const index = steps.length + 1;
    steps.push({ ...step, id: lessonStepId(VIRTUAL_MEMORY_ID, index), index });
  };

  // ── Access 1: 0x00403ABC, TLB miss then a valid page table entry ─────────
  const first = splitVa(0x00403abc);
  push({
    kind: 'split',
    ...first,
    ppn: null,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: null,
    retry: false,
    msgKey: 'virtualMemory.split',
    msgParams: {
      va: formatVa(first.va),
      vpn: formatVpn(first.vpn),
      offset: formatOffset(first.offset),
    },
  });
  push({
    kind: 'tlbMiss',
    ...first,
    ppn: null,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: null,
    retry: false,
    msgKey: 'virtualMemory.tlbMiss',
    msgParams: { vpn: formatVpn(first.vpn) },
  });

  const firstPpn = 0x000c2;
  push({
    kind: 'pageWalk',
    ...first,
    ppn: firstPpn,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: true,
    retry: false,
    msgKey: 'virtualMemory.pageWalk',
    msgParams: { vpn: formatVpn(first.vpn), ppn: formatPpn(firstPpn) },
  });

  tlb[2] = { vpn: first.vpn, ppn: firstPpn };
  push({
    kind: 'tlbFill',
    ...first,
    ppn: firstPpn,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: true,
    retry: false,
    msgKey: 'virtualMemory.tlbFill',
    msgParams: { vpn: formatVpn(first.vpn), ppn: formatPpn(firstPpn) },
  });

  const firstPa = physicalAddress(firstPpn, first.offset);
  push({
    kind: 'physical',
    ...first,
    ppn: firstPpn,
    pa: firstPa,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: true,
    retry: false,
    msgKey: 'virtualMemory.physical',
    msgParams: {
      ppn: formatPpn(firstPpn),
      offset: formatOffset(first.offset),
      pa: formatPa(firstPa),
    },
  });

  // ── Access 2: 0x00403048, same page, so the TLB hits ─────────────────────
  const second = splitVa(0x00403048);
  const secondPa = physicalAddress(firstPpn, second.offset);
  push({
    kind: 'tlbHit',
    ...second,
    ppn: firstPpn,
    pa: secondPa,
    tlb: snapshot(),
    tlbHit: true,
    pageFault: false,
    valid: true,
    retry: false,
    msgKey: 'virtualMemory.tlbHit',
    msgParams: {
      va: formatVa(second.va),
      vpn: formatVpn(second.vpn),
      offset: formatOffset(second.offset),
      ppn: formatPpn(firstPpn),
      pa: formatPa(secondPa),
    },
  });

  // ── Access 3: 0x0050F100, TLB miss, PTE valid = 0, page fault ────────────
  const third = splitVa(0x0050f100);
  push({
    kind: 'split',
    ...third,
    ppn: null,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: null,
    retry: false,
    msgKey: 'virtualMemory.split',
    msgParams: {
      va: formatVa(third.va),
      vpn: formatVpn(third.vpn),
      offset: formatOffset(third.offset),
    },
  });
  push({
    kind: 'tlbMiss',
    ...third,
    ppn: null,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: null,
    retry: false,
    msgKey: 'virtualMemory.tlbMiss',
    msgParams: { vpn: formatVpn(third.vpn) },
  });
  push({
    kind: 'pageFault',
    ...third,
    ppn: null,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: true,
    valid: false,
    retry: false,
    msgKey: 'virtualMemory.pageFault',
    msgParams: { vpn: formatVpn(third.vpn) },
  });

  const frame = 0x000d5;
  tlb[3] = { vpn: third.vpn, ppn: frame };
  push({
    kind: 'diskLoad',
    ...third,
    ppn: frame,
    pa: null,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: true,
    retry: false,
    msgKey: 'virtualMemory.diskLoad',
    msgParams: { vpn: formatVpn(third.vpn), ppn: formatPpn(frame) },
  });

  const thirdPa = physicalAddress(frame, third.offset);
  push({
    kind: 'physical',
    ...third,
    ppn: frame,
    pa: thirdPa,
    tlb: snapshot(),
    tlbHit: false,
    pageFault: false,
    valid: true,
    retry: true,
    msgKey: 'virtualMemory.physical',
    msgParams: {
      ppn: formatPpn(frame),
      offset: formatOffset(third.offset),
      pa: formatPa(thirdPa),
    },
  });

  return steps;
}

export const VIRTUAL_MEMORY_STEPS: readonly VirtualMemoryStep[] = buildSteps();
export const VIRTUAL_MEMORY_BY_ID: Record<string, VirtualMemoryStep> = buildStepMap(VIRTUAL_MEMORY_STEPS);
export const VIRTUAL_MEMORY_STEP_IDS: readonly string[] = VIRTUAL_MEMORY_STEPS.map((step) => step.id);

export function getVirtualMemoryStep(id: string): VirtualMemoryStep | undefined {
  return VIRTUAL_MEMORY_BY_ID[id];
}
