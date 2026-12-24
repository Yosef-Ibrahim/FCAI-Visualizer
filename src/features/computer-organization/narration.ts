// ── Step narration for the chapter's visuals ────────────────────────────────
// One place turns (visual, step index) into a (key, params) pair. The status
// line and the step rail both read from here, so a string that needs
// interpolation cannot be rendered without its values. No formatting or
// counting happens here: the engines own every number.
import type { TranslateFn } from '@/hooks/useT';
import type { PredictionRow } from './engine/controlHazards';
import type { HazardDiagram } from './engine/pipeline';
import type { ComputerOrganizationVisual } from './topics';

/** Any engine step that carries an i18n key and its interpolation values. */
export interface KeyedStep {
  msgKey: string;
  msgParams?: Record<string, unknown> | null;
}

export interface Frame {
  key: string;
  params?: Record<string, unknown>;
  /** Short label for the rail; the full sentence belongs to the status line. */
  railKey?: string;
  railParams?: Record<string, unknown>;
  /**
   * What the live status line says. Defaults to the frame's own sentence; a
   * visual that prints that sentence beside its diagram (the hazards) puts a
   * label here instead, so the same sentence never appears twice.
   */
  statusKey?: string;
  statusParams?: Record<string, unknown>;
}

export interface FrameSources {
  visual: ComputerOrganizationVisual;
  t: TranslateFn;
  datapathSteps: readonly KeyedStep[];
  logicSteps: readonly KeyedStep[];
  controlSteps: readonly KeyedStep[];
  hierarchySteps: readonly KeyedStep[];
  techSteps: readonly KeyedStep[];
  prediction: readonly PredictionRow[];
  hazards: readonly HazardDiagram[];
}

function keyed(steps: readonly KeyedStep[]): Frame[] {
  return steps.map((step) => ({ key: step.msgKey, params: step.msgParams ?? undefined }));
}

function predictionFrame(row: PredictionRow, t: TranslateFn): Frame {
  return {
    key: 'branchPrediction.steps.row',
    params: {
      index: row.index,
      outcome: t(`branchPrediction.outcome.${row.outcome}`),
      onePredicted: t(`branchPrediction.outcome.${row.oneBit.predicted}`),
      oneResult: t(row.oneBit.hit ? 'branchPrediction.result.hit' : 'branchPrediction.result.miss'),
      oneBefore: row.oneBit.stateBefore,
      oneAfter: row.oneBit.stateAfter,
      oneHits: row.oneBit.hits,
      oneTotal: row.oneBit.total,
      twoPredicted: t(`branchPrediction.outcome.${row.twoBit.predicted}`),
      twoResult: t(row.twoBit.hit ? 'branchPrediction.result.hit' : 'branchPrediction.result.miss'),
      twoBefore: row.twoBit.stateBefore,
      twoAfter: row.twoBit.stateAfter,
      twoHits: row.twoBit.hits,
      twoTotal: row.twoBit.total,
    },
    railKey: 'branchPrediction.railRow',
    railParams: { index: row.index, outcome: t(`branchPrediction.outcome.${row.outcome}`) },
  };
}

export function buildFrames(sources: FrameSources): Frame[] {
  const { visual, t } = sources;
  switch (visual) {
    case 'logic':
      return keyed(sources.logicSteps);
    case 'single-cycle':
      return keyed(sources.datapathSteps);
    case 'pipelined-control':
      return keyed(sources.controlSteps);
    case 'memory-hierarchy':
      return keyed(sources.hierarchySteps);
    case 'memory-technologies':
      return keyed(sources.techSteps);
    case 'branch-prediction':
      return sources.prediction.map((row) => predictionFrame(row, t));
    case 'hazards':
      // The caption lives beside its diagram; the rail only names the hazard.
      return sources.hazards.map((hazard) => ({
        key: `hazards.${hazard.id}.note`,
        params: { delay: hazard.delay },
        railKey: `hazards.${hazard.id}.title`,
        // The sentence is already printed under its diagram.
        statusKey: `hazards.${hazard.id}.title`,
      }));
    case 'compare':
      return [{ key: 'compare.note' }];
    case 'pipeline':
    default:
      return [{ key: 'pipeline.note' }];
  }
}

/** The sentence for a step: always interpolated with that step's values. */
export function frameText(frame: Frame | undefined, t: TranslateFn): string {
  if (!frame) return '';
  return t(frame.key, frame.params ?? {});
}

/** What the live status line shows for a step. */
export function statusText(frame: Frame | undefined, t: TranslateFn): string {
  if (!frame) return '';
  return t(frame.statusKey ?? frame.key, frame.statusParams ?? frame.params ?? {});
}

/** The short label for a step in the rail. */
export function railText(frame: Frame | undefined, t: TranslateFn): string {
  if (!frame) return '';
  return t(frame.railKey ?? frame.key, frame.railParams ?? frame.params ?? {});
}
