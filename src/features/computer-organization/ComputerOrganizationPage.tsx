import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '@/hooks/useT';
import {
  VIZ_DESCRIPTION_CLASS,
  VIZ_EYEBROW_CLASS,
  VIZ_HEADER_CLASS,
  VIZ_PAGE_CLASS,
  VIZ_TITLE_CLASS,
} from '@/shared/styles/vizShell';
import {
  CO_INFO_GRID_CLASS,
  CO_NARRATION_CLASS,
  CO_PAGE_CLASS,
  CO_RAIL_CLASS,
  CO_RAIL_ITEM_CLASS,
  CO_SECTION_CLASS,
  CO_STAGE_CLASS,
  CO_STAGE_TOP_CLASS,
  CO_TAB_CLASS,
  CO_TABS_CLASS,
} from './computerOrganizationStyles';
import BranchPredictionView from './components/BranchPredictionView';
import ComponentInspector from './components/ComponentInspector';
import ControlPanel from './components/ControlPanel';
import DatapathScene from './components/DatapathScene';
import LogicView from './components/LogicView';
import MemoryHierarchyView from './components/MemoryHierarchyView';
import MemoryTechnologiesView from './components/MemoryTechnologiesView';
import { PipelineGrid, TimingStrip } from './components/PipelineGrid';
import PipelinedControlView from './components/PipelinedControlView';
import { predictionRows } from './engine/controlHazards';
import { clockTrace } from './engine/logic';
import { localityTrace, type LocalityMode } from './engine/memoryHierarchy';
import { technologySteps } from './engine/memoryTechnologies';
import { CONTROL_TRACE_KINDS, controlTrace } from './engine/pipelinedControl';
import { SINGLE_CYCLE_PROGRAMS, stepsFor } from './engine/datapath';
import { KINDS_BY_FORMAT, type InstructionFormat, type InstructionKind } from './engine/instructions';
import type { ComputerOrganizationVisual } from './topics';
import {
  compareImplementations,
  hazardDiagrams,
  pipelineDiagram,
} from './engine/pipeline';

type Visual = ComputerOrganizationVisual;

const VISUALS: Array<{ id: Visual; section: string }> = [
  { id: 'logic', section: '§4.2' },
  { id: 'single-cycle', section: '§4.3–4.4' },
  { id: 'pipeline', section: '§4.5–4.6' },
  { id: 'pipelined-control', section: '§4.6' },
  { id: 'hazards', section: '§4.7–4.8' },
  { id: 'branch-prediction', section: '§4.8' },
  { id: 'compare', section: '§4.10' },
  { id: 'memory-hierarchy', section: '§5.1' },
  { id: 'memory-technologies', section: '§5.2' },
];

const FORMATS: InstructionFormat[] = ['R', 'I', 'J'];
const LOCALITY_MODES: readonly LocalityMode[] = ['temporal', 'spatial'];
const MULTI_STEP_VISUALS: ReadonlySet<Visual> = new Set<Visual>([
  'single-cycle',
  'logic',
  'pipelined-control',
  'branch-prediction',
  'memory-hierarchy',
  'memory-technologies',
]);

/** One page for the chapter's visuals; the route picks the start tab. */
export default function ComputerOrganizationPage({ visual: initialVisual }: { visual?: Visual } = {}) {
  const t = useT('computerOrganization');
  const reduceMotion = useReducedMotion() ?? false;
  const [visual, setVisual] = useState<Visual>(initialVisual ?? 'single-cycle');
  const [format, setFormat] = useState<InstructionFormat>('R');
  const [kind, setKind] = useState<InstructionKind>('add');
  const [controlKind, setControlKind] = useState<InstructionKind>('lw');
  const [locality, setLocality] = useState<LocalityMode>('temporal');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);

  const datapathSteps = useMemo(() => stepsFor(kind), [kind]);
  const logicSteps = useMemo(() => clockTrace(), []);
  const controlSteps = useMemo(() => controlTrace(controlKind), [controlKind]);
  const hierarchySteps = useMemo(() => localityTrace(locality), [locality]);
  const techSteps = useMemo(() => technologySteps(), []);
  const prediction = useMemo(() => predictionRows(), []);
  const diagram = useMemo(() => pipelineDiagram(), []);
  const comparison = useMemo(() => compareImplementations(), []);
  const hazards = useMemo(() => hazardDiagrams(), []);

  /** Every visual exposes one frame list so the dock and the rail stay shared. */
  const frameKeys = useMemo(() => {
    if (visual === 'single-cycle') return datapathSteps.map((step) => step.msgKey);
    if (visual === 'logic') return logicSteps.map((step) => step.msgKey);
    if (visual === 'pipelined-control') return controlSteps.map((step) => step.msgKey);
    if (visual === 'branch-prediction') return prediction.map((row) => `branchPrediction.row.${row.index}`);
    if (visual === 'memory-hierarchy') return hierarchySteps.map((entry) => entry.msgKey);
    if (visual === 'memory-technologies') return techSteps.map((entry) => entry.msgKey);
    if (visual === 'hazards') return hazards.map((hazard) => `hazards.${hazard.id}.note`);
    if (visual === 'compare') return ['compare.note'];
    return ['pipeline.note'];
  }, [visual, datapathSteps, logicSteps, controlSteps, hierarchySteps, techSteps, prediction, hazards]);

  const total = frameKeys.length;
  const current = Math.min(index, Math.max(0, total - 1));
  const step = datapathSteps[current];
  const logicStep = logicSteps[current];
  const controlStep = controlSteps[current];
  const hierarchyStep = hierarchySteps[current];
  const techStep = techSteps[current];

  const resetIndex = () => {
    setIndex(0);
    setPlaying(false);
  };

  const hasMore = current < total - 1;

  useEffect(() => {
    if (!playing || !MULTI_STEP_VISUALS.has(visual) || !hasMore) return undefined;
    const timer = window.setTimeout(
      () => setIndex((value) => Math.min(value + 1, total - 1)),
      reduceMotion ? 0 : 900 / speed,
    );
    return () => window.clearTimeout(timer);
  }, [playing, current, total, speed, reduceMotion, visual, hasMore]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIndex((value) => Math.min(value + 1, total - 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIndex((value) => Math.max(value - 1, 0));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  const section = VISUALS.find((entry) => entry.id === visual)?.section ?? '';

  /** One sentence per frame, shared by the status line and the rail. */
  const narrationAt = (position: number): string => {
    if (visual === 'single-cycle') {
      const entry = datapathSteps[position];
      return entry ? t(entry.msgKey, entry.msgParams) : '';
    }
    if (visual === 'logic') {
      const entry = logicSteps[position];
      return entry ? t(entry.msgKey, entry.msgParams) : '';
    }
    if (visual === 'pipelined-control') {
      const entry = controlSteps[position];
      return entry ? t(entry.msgKey, entry.msgParams) : '';
    }
    if (visual === 'memory-hierarchy') {
      const entry = hierarchySteps[position];
      return entry ? t(entry.msgKey, entry.msgParams) : '';
    }
    if (visual === 'memory-technologies') {
      const entry = techSteps[position];
      return entry ? t(entry.msgKey, entry.msgParams) : '';
    }
    if (visual === 'branch-prediction') {
      const row = prediction[position];
      if (!row) return '';
      return t('branchPrediction.steps.row', {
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
      });
    }
    return t(frameKeys[position] ?? 'compare.note');
  };

  const narration = narrationAt(current);
  const headerText = visual === 'memory-hierarchy'
    ? hierarchyStep ? t('memoryHierarchy.header', { word: hierarchyStep.word, block: hierarchyStep.block }) : ''
    : visual === 'memory-technologies'
      ? techStep ? t(`memoryTechnologies.tech.${techStep.id}.name`) : ''
      : visual === 'pipelined-control'
        ? SINGLE_CYCLE_PROGRAMS[controlKind].text
        : visual === 'branch-prediction'
          ? SINGLE_CYCLE_PROGRAMS.beq.text
          : SINGLE_CYCLE_PROGRAMS[kind].text;

  return (
    <div className={CO_PAGE_CLASS}>
      <header className={VIZ_HEADER_CLASS}>
        <div className={VIZ_PAGE_CLASS}>
          <p className={VIZ_EYEBROW_CLASS}>{t('page.eyebrow')}</p>
          <h1 className={VIZ_TITLE_CLASS}>{t('page.title')}</h1>
          <p className={VIZ_DESCRIPTION_CLASS}>{t('page.description')}</p>
        </div>
      </header>

      <div className={CO_TABS_CLASS} role="group" aria-label={t('page.visuals')}>
        {VISUALS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={CO_TAB_CLASS}
            aria-pressed={visual === entry.id}
            onClick={() => {
              setVisual(entry.id);
              resetIndex();
            }}
          >
            {t(`visual.${entry.id}`)}
          </button>
        ))}
      </div>

      <section className={CO_STAGE_CLASS} aria-label={t('page.stage')}>
        <div className={CO_STAGE_TOP_CLASS}>
          <span className={CO_SECTION_CLASS}>
            {t(`visual.${visual}`)} · {t('page.section')} {section}
          </span>
          <span className={CO_SECTION_CLASS} dir="ltr">
            {headerText}
          </span>
        </div>

        {visual === 'logic' && logicStep && (
          <LogicView step={logicStep} ariaLabel={t('page.stage')} />
        )}

        {visual === 'single-cycle' && (
          <>
            <div className={CO_TABS_CLASS} role="group" aria-label={t('page.formats')}>
              {FORMATS.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={CO_TAB_CLASS}
                  aria-pressed={format === entry}
                  onClick={() => {
                    setFormat(entry);
                    setKind(KINDS_BY_FORMAT[entry][0]);
                    resetIndex();
                  }}
                >
                  {t(`format.${entry}`)}
                </button>
              ))}
            </div>
            <div className={CO_TABS_CLASS} role="group" aria-label={t('page.instructions')}>
              {KINDS_BY_FORMAT[format].map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={CO_TAB_CLASS}
                  aria-pressed={kind === entry}
                  onClick={() => {
                    setKind(entry);
                    resetIndex();
                  }}
                >
                  {SINGLE_CYCLE_PROGRAMS[entry].text.split(' ')[0]}
                </button>
              ))}
            </div>
            {step && (
              <>
                <DatapathScene
                  step={step}
                  speed={speed}
                  ariaLabel={t('page.stage')}
                  selected={selected}
                  onSelect={(id) => setSelected((value) => (value === id ? null : id))}
                />
                <div className={CO_INFO_GRID_CLASS}>
                  <ComponentInspector
                    selected={selected}
                    control={step.control}
                    onClear={() => setSelected(null)}
                  />
                  <ControlPanel kind={kind} text={SINGLE_CYCLE_PROGRAMS[kind].text} />
                </div>
              </>
            )}
          </>
        )}

        {visual === 'pipeline' && (
          <>
            <PipelineGrid diagram={diagram} />
            <TimingStrip result={comparison} />
          </>
        )}

        {visual === 'pipelined-control' && (
          <>
            <div className={CO_TABS_CLASS} role="group" aria-label={t('page.instructions')}>
              {CONTROL_TRACE_KINDS.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={CO_TAB_CLASS}
                  aria-pressed={controlKind === entry}
                  onClick={() => {
                    setControlKind(entry);
                    resetIndex();
                  }}
                >
                  {SINGLE_CYCLE_PROGRAMS[entry].text.split(' ')[0]}
                </button>
              ))}
            </div>
            {controlStep && <PipelinedControlView kind={controlKind} step={controlStep} />}
          </>
        )}

        {visual === 'hazards' && (
          <div className="flex flex-col gap-3">
            {hazards.map((hazard, position) => (
              <section
                key={hazard.id}
                className={`rounded-lg border p-3 ${position === current ? 'border-accent bg-accent/10' : 'border-border'}`}
              >
                <p className="m-0 text-[13px] font-semibold text-foreground">
                  {t(`hazards.${hazard.id}.title`)}{" "}
                  <span className="font-mono text-[12px] font-normal text-text-subtle" dir="ltr">
                    {hazard.consumer ? `${hazard.producer} → ${hazard.consumer}` : hazard.producer}
                    {" "}({hazard.register})
                  </span>
                </p>
                <div className="mt-2">
                  <PipelineGrid diagram={hazard.diagram} />
                </div>
                <p className="m-0 mt-2 text-[12px] leading-[1.5] text-text-subtle">
                  {t(`hazards.${hazard.id}.note`, { delay: hazard.id === 'forwarding' ? 0 : 1 })}
                </p>
              </section>
            ))}
          </div>
        )}

        {visual === 'branch-prediction' && <BranchPredictionView rows={prediction} index={current} />}

        {visual === 'memory-hierarchy' && (
          <>
            <div className={CO_TABS_CLASS} role="group" aria-label={t('memoryHierarchy.locality.title')}>
              {LOCALITY_MODES.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={CO_TAB_CLASS}
                  aria-pressed={locality === entry}
                  onClick={() => {
                    setLocality(entry);
                    resetIndex();
                  }}
                >
                  {t(`memoryHierarchy.locality.${entry}`)}
                </button>
              ))}
            </div>
            {hierarchyStep && (
              <MemoryHierarchyView
                mode={locality}
                steps={hierarchySteps}
                step={hierarchyStep}
                ariaLabel={t('page.stage')}
              />
            )}
          </>
        )}

        {visual === 'memory-technologies' && techStep && (
          <MemoryTechnologiesView step={techStep} />
        )}

        {visual === 'compare' && (
          <>
            <PipelineGrid diagram={diagram} />
            <TimingStrip result={comparison} />
            <p className="m-0 text-[12px] leading-[1.5] text-text-subtle">{t('compare.note')}</p>
          </>
        )}

        <p className={CO_NARRATION_CLASS} role="status">
          {narration}
        </p>
      </section>

      <PlaybackDock
        stepIndex={current}
        totalSteps={total}
        isPlaying={playing && hasMore}
        speed={speed}
        onToggle={() => setPlaying((value) => !value)}
        onPrev={() => {
          setPlaying(false);
          setIndex((value) => Math.max(value - 1, 0));
        }}
        onNext={() => {
          setPlaying(false);
          setIndex((value) => Math.min(value + 1, total - 1));
        }}
        onSeek={(value) => {
          setPlaying(false);
          setIndex(value);
        }}
        onReset={resetIndex}
        onSpeedChange={setSpeed}
        namespace="computerOrganization:visualizer"
      />

      <ol className={CO_RAIL_CLASS} aria-label={t('page.steps')}>
        {frameKeys.map((key, position) => (
          <li key={`${key}-${position}`}>
            <button
              type="button"
              className={CO_RAIL_ITEM_CLASS}
              aria-current={position === current ? 'step' : undefined}
              onClick={() => {
                setPlaying(false);
                setIndex(position);
              }}
            >
              {position + 1}. {narrationAt(position)}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
