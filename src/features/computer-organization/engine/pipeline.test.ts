import { describe, expect, it } from 'vitest';
import {
  PIPELINE_PERIOD_PS,
  PIPELINE_PROGRAM,
  SINGLE_CYCLE_PERIOD_PS,
  STAGES,
  compareImplementations,
  hazardDiagrams,
  pipelineDiagram,
  timing,
} from './pipeline';

const bubbles = (diagram: ReturnType<typeof pipelineDiagram>) =>
  diagram.rows.filter((row) => row.bubble);

describe('clock and elapsed time', () => {
  it('keeps cycles and seconds separate', () => {
    expect(timing(4, SINGLE_CYCLE_PERIOD_PS)).toEqual({
      cycles: 4,
      periodPs: 800,
      elapsedPs: 3200,
    });
  });

  it('splits the single-cycle clock across five stages', () => {
    expect(PIPELINE_PERIOD_PS).toBe(SINGLE_CYCLE_PERIOD_PS / STAGES.length);
  });
});

describe('pipeline occupancy', () => {
  it('moves each instruction one stage per cycle', () => {
    const lw = pipelineDiagram().rows[0];
    expect(lw.cells.slice(0, 5)).toEqual(['IF', 'ID', 'EX', 'MEM', 'WB']);
  });

  it('costs one stall for the load-use pair and one for the branch', () => {
    const diagram = pipelineDiagram();
    expect(diagram.stalls).toBe(2);
    expect(diagram.cycles).toBe(9);
  });

  it('shows the stall as a real bubble row', () => {
    const diagram = pipelineDiagram(PIPELINE_PROGRAM, { dataHazard: 'stall', branchFlush: false });
    const stallRows = bubbles(diagram);
    expect(stallRows).toHaveLength(1);
    expect(stallRows[0].bubbleKind).toBe('stall');
    // The bubble travels: EX, then MEM, then WB.
    expect(stallRows[0].cells.filter(Boolean)).toEqual(['EX', 'MEM', 'WB']);
  });

  it('needs no bubble for that pair when the value is forwarded', () => {
    const forwarded = pipelineDiagram(PIPELINE_PROGRAM, { dataHazard: 'forward', branchFlush: false });
    expect(bubbles(forwarded)).toHaveLength(0);
    const consumer = forwarded.rows[1];
    expect(consumer.forwarded).toBe(true);
    expect(consumer.cells.filter(Boolean)).toEqual(['IF', 'ID', 'EX', 'MEM', 'WB']);
  });

  it('holds the consumer one extra cycle in ID when it stalls', () => {
    const stalled = pipelineDiagram(PIPELINE_PROGRAM, { dataHazard: 'stall', branchFlush: false });
    const consumer = stalled.rows.find((row) => !row.bubble && row.text.startsWith('add'));
    expect(consumer?.cells.filter(Boolean)).toEqual(['IF', 'ID', 'ID', 'EX', 'MEM', 'WB']);
  });

  it('covers at most one stage per stage name in a real instruction row', () => {
    for (const row of pipelineDiagram().rows) {
      if (row.bubble) continue;
      const used = new Set(row.cells.filter(Boolean));
      expect(used.size).toBeLessThanOrEqual(STAGES.length);
    }
  });
});

describe('single-cycle versus pipeline', () => {
  it('reports the ideal five-way speedup', () => {
    expect(compareImplementations().idealSpeedup).toBe(5);
  });

  it('pays for the hazards in elapsed time', () => {
    const result = compareImplementations();
    expect(result.single).toEqual({ cycles: 4, periodPs: 800, elapsedPs: 3200 });
    expect(result.pipelined).toEqual({ cycles: 9, periodPs: 160, elapsedPs: 1440 });
    expect(result.actualSpeedup).toBeCloseTo(3200 / 1440, 5);
  });
});

describe('hazard diagrams', () => {
  it('shows the same pair forwarded and stalled', () => {
    const [forwarding, stall, control] = hazardDiagrams();
    expect(forwarding.id).toBe('forwarding');
    expect(stall.id).toBe('stall');
    expect(forwarding.producer).toBe(stall.producer);
    expect(forwarding.consumer).toBe(stall.consumer);
    expect(bubbles(forwarding.diagram)).toHaveLength(0);
    expect(bubbles(stall.diagram)).toHaveLength(1);
    expect(control.id).toBe('control');
  });

  it('draws the branch flush as a bubble rather than a sentence', () => {
    const control = hazardDiagrams()[2];
    const flushRows = bubbles(control.diagram);
    expect(flushRows).toHaveLength(1);
    expect(flushRows[0].bubbleKind).toBe('flush');
    expect(flushRows[0].cells.filter(Boolean)).toEqual(['IF']);
  });
});
