import { describe, expect, it } from 'vitest';
import {
  DISK_RPMS,
  LOG_MAX_NS,
  LOG_MIN_NS,
  MEMORY_TECHNOLOGIES,
  formatAccessTime,
  formatCostRange,
  logPercent,
  rotationLatencyMs,
  technologySteps,
} from './memoryTechnologies';

describe('memory technology table', () => {
  it('lists SRAM, DRAM, flash and disk in the book order', () => {
    expect(MEMORY_TECHNOLOGIES.map((tech) => tech.id)).toEqual(['sram', 'dram', 'flash', 'disk']);
  });

  it('gets slower and cheaper at every step down the table', () => {
    for (let i = 1; i < MEMORY_TECHNOLOGIES.length; i += 1) {
      const previous = MEMORY_TECHNOLOGIES[i - 1];
      const current = MEMORY_TECHNOLOGIES[i];
      expect(current.minAccessNs).toBeGreaterThan(previous.maxAccessNs);
      expect(current.maxCostPerGiB).toBeLessThan(previous.minCostPerGiB);
    }
  });

  it('keeps SRAM and DRAM volatile and flash and disk nonvolatile', () => {
    expect(MEMORY_TECHNOLOGIES.filter((tech) => tech.volatile).map((tech) => tech.id)).toEqual([
      'sram',
      'dram',
    ]);
  });

  it('formats the access time in ns, µs or ms', () => {
    const [sram, dram, flash, disk] = MEMORY_TECHNOLOGIES;
    expect(formatAccessTime(sram)).toBe('0.5–2.5 ns');
    expect(formatAccessTime(dram)).toBe('50–70 ns');
    expect(formatAccessTime(flash)).toBe('5–50 µs');
    expect(formatAccessTime(disk)).toBe('5–20 ms');
  });

  it('formats the 2012 price per GiB', () => {
    const [sram, dram, flash, disk] = MEMORY_TECHNOLOGIES;
    expect(formatCostRange(sram)).toBe('$500–$1000');
    expect(formatCostRange(dram)).toBe('$10–$20');
    expect(formatCostRange(flash)).toBe('$0.75–$1.00');
    expect(formatCostRange(disk)).toBe('$0.05–$0.10');
  });
});

describe('log scale chart positions', () => {
  it('maps the scale ends to 0 and 100', () => {
    expect(logPercent(LOG_MIN_NS)).toBe(0);
    expect(logPercent(LOG_MAX_NS)).toBe(100);
  });

  it('clamps values outside the scale and grows with time', () => {
    expect(logPercent(1e-6)).toBe(0);
    expect(logPercent(1e12)).toBe(100);
    expect(logPercent(100_000)).toBeGreaterThan(logPercent(100));
    expect(logPercent(100)).toBeGreaterThan(logPercent(1));
  });
});

describe('disk rotational latency', () => {
  it('is half a rotation at 5400, 10000 and 15000 RPM', () => {
    expect(DISK_RPMS).toEqual([5400, 10000, 15000]);
    expect(rotationLatencyMs(5400)).toBeCloseTo(30_000 / 5400, 6);
    expect(rotationLatencyMs(10_000)).toBeCloseTo(3, 6);
    expect(rotationLatencyMs(15_000)).toBeCloseTo(2, 6);
  });
});

describe('technology walkthrough steps', () => {
  it('gives one narrated step per technology with its table values', () => {
    const steps = technologySteps();
    expect(steps.map((step) => step.id)).toEqual(['sram', 'dram', 'flash', 'disk']);
    expect(steps.map((step) => step.index)).toEqual([1, 2, 3, 4]);
    for (const step of steps) {
      expect(step.msgKey).toBe(`memoryTechnologies.steps.${step.id}`);
      expect(String(step.msgParams.access)).toContain(' ');
      expect(String(step.msgParams.cost)).toContain('$');
    }
  });
});
