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
import ComponentInspector from './components/ComponentInspector';
import ControlPanel from './components/ControlPanel';
import DatapathScene from './components/DatapathScene';
import { PipelineGrid, TimingStrip } from './components/PipelineGrid';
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
  { id: 'single-cycle', section: '§4.3–4.4' },
  { id: 'pipeline', section: '§4.5–4.6' },
  { id: 'hazards', section: '§4.7–4.8' },
  { id: 'compare', section: '§4.10' },
];

const FORMATS: InstructionFormat[] = ['R', 'I', 'J'];

/** One page for the chapter's four visuals; the route picks the start tab. */
export default function ComputerOrganizationPage({ visual: initialVisual }: { visual?: Visual } = {}) {
  const t = useT('computerOrganization');
  const reduceMotion = useReducedMotion() ?? false;
  const [visual, setVisual] = useState<Visual>(initialVisual ?? 'single-cycle');
  const [format, setFormat] = useState<InstructionFormat>('R');
  const [kind, setKind] = useState<InstructionKind>('add');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);

  const datapathSteps = useMemo(() => stepsFor(kind), [kind]);
  const diagram = useMemo(() => pipelineDiagram(), []);
  const comparison = useMemo(() => compareImplementations(), []);
  const hazards = useMemo(() => hazardDiagrams(), []);

  /** Every visual exposes one frame list so the dock and the rail stay shared. */
  const frameKeys = useMemo(() => {
    if (visual === 'single-cycle') return datapathSteps.map((step) => step.msgKey);
    if (visual === 'hazards') return hazards.map((hazard) => `hazards.${hazard.id}.note`);
    if (visual === 'compare') return ['compare.note'];
    return ['pipeline.note'];
  }, [visual, datapathSteps, hazards]);

  const total = frameKeys.length;
  const current = Math.min(index, Math.max(0, total - 1));
  const step = datapathSteps[current];

  const resetIndex = () => {
    setIndex(0);
    setPlaying(false);
  };

  const hasMore = current < total - 1;

  useEffect(() => {
    if (!playing || visual !== 'single-cycle' || !hasMore) return undefined;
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
  const narration = step ? t(step.msgKey, step.msgParams) : t(frameKeys[current] ?? 'compare.note');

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
            {SINGLE_CYCLE_PROGRAMS[kind].text}
          </span>
        </div>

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
        {frameKeys.map((key, position) => {
          const railStep = visual === 'single-cycle' ? datapathSteps[position] : undefined;
          return (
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
                {position + 1}. {railStep ? t(railStep.msgKey, railStep.msgParams) : t(key)}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
