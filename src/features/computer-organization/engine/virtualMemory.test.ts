import { describe, expect, it } from 'vitest';
import {
  PAGE_OFFSET_BITS,
  TLB_ENTRIES,
  VIRTUAL_MEMORY_STEPS,
  formatPa,
  formatPpn,
  formatVa,
  formatVpn,
  getVirtualMemoryStep,
  physicalAddress,
  splitVa,
} from './virtualMemory';

describe('virtual memory walkthrough (§5.7)', () => {
  it('uses a 12-bit page offset and a 20-bit VPN on a 32-bit address', () => {
    expect(PAGE_OFFSET_BITS).toBe(12);
    expect(splitVa(0x00403abc)).toEqual({ va: 0x00403abc, vpn: 0x00403, offset: 0xabc });
    expect(splitVa(0x00403048)).toEqual({ va: 0x00403048, vpn: 0x00403, offset: 0x048 });
    expect(splitVa(0x0050f100)).toEqual({ va: 0x0050f100, vpn: 0x0050f, offset: 0x100 });
  });

  it('translates the first access from 0x00403ABC to 0x000C2ABC', () => {
    const steps = VIRTUAL_MEMORY_STEPS;
    expect(steps[0].msgKey).toBe('virtualMemory.split');
    expect(steps[1]).toMatchObject({ kind: 'tlbMiss', tlbHit: false });
    expect(steps[2]).toMatchObject({ kind: 'pageWalk', ppn: 0x000c2, valid: true });
    expect(steps[3]).toMatchObject({ kind: 'tlbFill', ppn: 0x000c2 });
    expect(steps[4]).toMatchObject({ kind: 'physical', pa: 0x000c2abc });
    expect(formatPa(physicalAddress(0x000c2, 0xabc))).toBe('0x000C2ABC');
    expect(formatPpn(0x000c2)).toBe('0x000C2');
    expect(formatVa(0x00403abc)).toBe('0x00403ABC');
    expect(formatVpn(0x00403)).toBe('0x00403');
  });

  it('hits the TLB on the second access to the same page', () => {
    const hit = VIRTUAL_MEMORY_STEPS[5];
    expect(hit).toMatchObject({ kind: 'tlbHit', tlbHit: true, pa: 0x000c2048 });
    expect(hit.tlb).toHaveLength(TLB_ENTRIES);
    expect(hit.tlb.filter(Boolean)).toContainEqual({ vpn: 0x00403, ppn: 0x000c2 });
  });

  it('raises a page fault, loads frame 0x000D5 and retries', () => {
    expect(VIRTUAL_MEMORY_STEPS[8]).toMatchObject({
      kind: 'pageFault',
      pageFault: true,
      valid: false,
    });
    const load = VIRTUAL_MEMORY_STEPS[9];
    expect(load).toMatchObject({ kind: 'diskLoad', ppn: 0x000d5 });
    expect(load.tlb.filter(Boolean)).toContainEqual({ vpn: 0x0050f, ppn: 0x000d5 });
    const retry = VIRTUAL_MEMORY_STEPS[10];
    expect(retry).toMatchObject({ kind: 'physical', pa: 0x000d5100, retry: true });
  });

  it('looks states up by stable id', () => {
    expect(VIRTUAL_MEMORY_STEPS[0].id).toBe('virtual-memory:step-01');
    expect(VIRTUAL_MEMORY_STEPS.at(-1)!.id).toBe('virtual-memory:step-11');
    expect(getVirtualMemoryStep('virtual-memory:step-06')).toEqual(VIRTUAL_MEMORY_STEPS[5]);
  });
});
