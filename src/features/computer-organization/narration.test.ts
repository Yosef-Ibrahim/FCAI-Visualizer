// ── Every narration string, in every locale ─────────────────────────────────
// The {{delay}} bug reached production because a key was rendered from a bare
// string list: the caption interpolated, the step rail did not. This test walks
// every frame of every visual in every locale and fails on any placeholder that
// survives translation, so a key can never again be rendered without its values.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { TranslateFn } from '@/hooks/useT';
import { KINDS_BY_FORMAT, type InstructionKind } from './engine/instructions';
import { CONTROL_TRACE_KINDS, controlTrace } from './engine/pipelinedControl';
import { predictionRows } from './engine/controlHazards';
import { clockTrace } from './engine/logic';
import { localityTrace, type LocalityMode } from './engine/memoryHierarchy';
import { technologySteps } from './engine/memoryTechnologies';
import { stepsFor } from './engine/datapath';
import { PIPELINE_PROGRAM, compareBreakdown, hazardDiagrams, pipelineDiagram } from './engine/pipeline';
import { buildFrames, frameText, railText, statusText, type Frame } from './narration';
import { computerOrganizationVisuals } from './topics';

const LOCALES = ['en', 'ar', 'ja', 'zh'];
const KINDS: InstructionKind[] = [
  ...KINDS_BY_FORMAT.R,
  ...KINDS_BY_FORMAT.I,
  ...KINDS_BY_FORMAT.J,
  ...CONTROL_TRACE_KINDS,
];

type Bundle = Record<string, unknown>;

function readBundle(locale: string): Bundle {
  const path = new URL(`../../i18n/locales/${locale}/computerOrganization.json`, import.meta.url);
  return JSON.parse(readFileSync(path, 'utf8')) as Bundle;
}

/** Minimal i18next stand-in: dotted lookup plus {{placeholder}} interpolation. */
function makeT(bundle: Bundle): TranslateFn {
  return ((key: string, params?: Record<string, unknown>) => {
    const value = key
      .split('.')
      .reduce<unknown>((node, part) => (node && typeof node === 'object'
        ? (node as Bundle)[part]
        : undefined), bundle);
    if (typeof value !== 'string') return `«${key}»`;
    if (!params) return value;
    return value.replace(/{{(\w+)}}/g, (whole, name: string) =>
      (params[name] === undefined ? whole : String(params[name])));
  }) as TranslateFn;
}

/** Every frame the page can show, for every variant of every visual. */
function allFrames(visual: string, t: TranslateFn): Frame[] {
  const sources = {
    visual: visual as never,
    t,
    datapathSteps: KINDS.map((kind) => stepsFor(kind)).flat(),
    logicSteps: clockTrace(),
    controlSteps: CONTROL_TRACE_KINDS.map((kind) => controlTrace(kind)).flat(),
    hierarchySteps: (['temporal', 'spatial'] as LocalityMode[])
      .map((mode) => localityTrace(mode))
      .flat(),
    techSteps: technologySteps(),
    prediction: predictionRows(),
    hazards: hazardDiagrams(),
  };
  return buildFrames(sources);
}

describe('chapter 4 narration', () => {
  for (const locale of LOCALES) {
    it(`${locale}: no frame renders a bare placeholder`, () => {
      const bundle = readBundle(locale);
      const t = makeT(bundle);
      const problems: string[] = [];

      for (const visual of computerOrganizationVisuals.map((entry) => entry.id)) {
        const frames = allFrames(visual, t);
        expect(frames.length, `${visual} has no frames`).toBeGreaterThan(0);
        for (const [position, frame] of frames.entries()) {
          for (const [kind, text] of [
            ['frame', frameText(frame, t)],
            ['rail', railText(frame, t)],
            ['status', statusText(frame, t)],
          ] as const) {
            if (!text.trim()) problems.push(`${visual}[${position}] ${kind}: empty`);
            if (text.includes('{{')) problems.push(`${visual}[${position}] ${kind}: ${text}`);
            if (text.includes('«')) problems.push(`${visual}[${position}] ${kind}: missing key ${frame.key}`);
          }
        }
      }

      expect(problems).toEqual([]);
    });
  }

  it('hazards read a real cycle count, not a token', () => {
    const t = makeT(readBundle('en'));
    const hazards = hazardDiagrams();
    for (const hazard of hazards) {
      const frames = buildFrames({
        visual: 'hazards',
        t,
        datapathSteps: [],
        logicSteps: [],
        controlSteps: [],
        hierarchySteps: [],
        techSteps: [],
        prediction: [],
        hazards,
      });
      const frame = frames.find((entry) => entry.key === `hazards.${hazard.id}.note`);
      expect(frame?.params?.delay).toBe(hazard.delay);
      expect(frameText(frame, t)).toContain(String(hazard.delay));
      expect(frameText(frame, t)).not.toContain('{{');
    }
    // The stall and the control hazard each cost a cycle; forwarding costs none.
    expect(hazards.map((hazard) => hazard.delay)).toEqual([0, 1, 1]);
  });

  it('the comparison prices both designs from the same diagram', () => {
    const breakdown = compareBreakdown();
    const single = breakdown.rows.reduce((total, row) => total + row.singlePs, 0);
    expect(single).toBe(breakdown.totals.single.elapsedPs);
    expect(breakdown.hazardPs).toBe(breakdown.stallPs + breakdown.flushPs);
    // The pipeline total is the diagram's own cycle count, not a re-derivation.
    expect(breakdown.totals.pipelined.cycles).toBe(pipelineDiagram().cycles);
    expect(breakdown.rows).toHaveLength(PIPELINE_PROGRAM.length);
    expect(breakdown.bubbles).toHaveLength(pipelineDiagram().stalls);
  });
});
