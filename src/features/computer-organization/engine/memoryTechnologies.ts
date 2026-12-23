// ── Memory technologies (§5.2, typical 2012 values) ─────────────────────────
// The four technologies a memory hierarchy is built from: SRAM for caches,
// DRAM for main memory, flash for secondary storage in mobile devices, and
// magnetic disk for the largest, slowest level in servers. Access times and
// prices come from the chapter's table; the log scale places them on one axis.

export type MemoryTechnologyId = 'sram' | 'dram' | 'flash' | 'disk';

export interface MemoryTechnology {
  id: MemoryTechnologyId;
  /** Typical access time range in nanoseconds. */
  minAccessNs: number;
  maxAccessNs: number;
  /** Typical price range in dollars per GiB in 2012. */
  minCostPerGiB: number;
  maxCostPerGiB: number;
  /** True for SRAM and DRAM: contents need power to stay. */
  volatile: boolean;
}

/** Table row order in §5.2: fastest and most expensive first. */
export const MEMORY_TECHNOLOGIES: readonly MemoryTechnology[] = [
  { id: 'sram', minAccessNs: 0.5, maxAccessNs: 2.5, minCostPerGiB: 500, maxCostPerGiB: 1000, volatile: true },
  { id: 'dram', minAccessNs: 50, maxAccessNs: 70, minCostPerGiB: 10, maxCostPerGiB: 20, volatile: true },
  { id: 'flash', minAccessNs: 5000, maxAccessNs: 50000, minCostPerGiB: 0.75, maxCostPerGiB: 1, volatile: false },
  { id: 'disk', minAccessNs: 5_000_000, maxAccessNs: 20_000_000, minCostPerGiB: 0.05, maxCostPerGiB: 0.1, volatile: false },
];

/** Disk rotation speeds the book quotes (revolutions per minute). */
export const DISK_RPMS = [5400, 10000, 15000] as const;

/** Log scale bounds for the access-time chart: 0.1 ns up to 100 ms. */
export const LOG_MIN_NS = 0.1;
export const LOG_MAX_NS = 100_000_000;

function trimNumber(value: number): string {
  return String(Number(value.toFixed(2)));
}

/** Formats the access-time range in the unit that keeps the number short. */
export function formatAccessTime(tech: MemoryTechnology): string {
  const { minAccessNs, maxAccessNs } = tech;
  if (maxAccessNs < 1_000) {
    return `${trimNumber(minAccessNs)}–${trimNumber(maxAccessNs)} ns`;
  }
  if (maxAccessNs < 1_000_000) {
    return `${trimNumber(minAccessNs / 1_000)}–${trimNumber(maxAccessNs / 1_000)} µs`;
  }
  return `${trimNumber(minAccessNs / 1_000_000)}–${trimNumber(maxAccessNs / 1_000_000)} ms`;
}

/** Formats the 2012 price range per GiB as printed in the book's table. */
export function formatCostRange(tech: MemoryTechnology): string {
  const { minCostPerGiB, maxCostPerGiB } = tech;
  const cents = minCostPerGiB < 1 || maxCostPerGiB < 1;
  const low = cents ? minCostPerGiB.toFixed(2) : String(Math.round(minCostPerGiB));
  const high = cents ? maxCostPerGiB.toFixed(2) : String(Math.round(maxCostPerGiB));
  return `$${low}–$${high}`;
}

/** Position of a time in nanoseconds on the log chart, 0 to 100. */
export function logPercent(ns: number): number {
  const clamped = Math.max(LOG_MIN_NS, Math.min(LOG_MAX_NS, ns));
  const low = Math.log10(LOG_MIN_NS);
  const high = Math.log10(LOG_MAX_NS);
  return ((Math.log10(clamped) - low) / (high - low)) * 100;
}

/** Average rotational latency in milliseconds: half a turn at `rpm`. */
export function rotationLatencyMs(rpm: number): number {
  return (0.5 * 60 * 1000) / rpm;
}

export interface TechnologyStep {
  id: MemoryTechnologyId;
  /** Position in the row, 1-based. */
  index: number;
  msgKey: string;
  msgParams: Record<string, string | number>;
}

/** One walkthrough step per technology, with its formatted table values. */
export function technologySteps(): TechnologyStep[] {
  return MEMORY_TECHNOLOGIES.map((tech, position) => ({
    id: tech.id,
    index: position + 1,
    msgKey: `memoryTechnologies.steps.${tech.id}`,
    msgParams: { access: formatAccessTime(tech), cost: formatCostRange(tech) },
  }));
}
