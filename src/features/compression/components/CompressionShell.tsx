// @ts-check

import { ArrowLeft, FileArchive, Image as ImageIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import { ALGORITHMS } from '../engine/index';
import AlgorithmTabs from './AlgorithmTabs';
import CompressionCodePanel from './CompressionCodePanel';
import CompressionScene from './CompressionScene';
import InputPanel from './InputPanel';
import ResultsPanel from './ResultsPanel';
import { ALGORITHM_COPY } from '../utils/algorithmCopy';

const PART_PATHS = Object.freeze({
  lossless: '/courses/information-theory-compression/lossless',
  lossy: '/courses/information-theory-compression/lossy',
});

/**
 * The one visualizer layout shared by the lossless and lossy routes.
 *
 * @param {object} props
 * @param {'lossless'|'lossy'} props.part
 * @param {object} props.state store snapshot
 * @param {object} props.actions
 */
import type { CompressionStoreState } from '../compressionStore';

interface CompressionShellActions {
  selectGroup: (groupId: string) => void;
  selectAlgorithm: (id: string) => void;
  setField: (field: string, value: unknown) => void;
  setParam: (field: string, value: unknown) => void;
  setMediaPreset: (preset: string) => void;
  setInputSource: (source: string) => void;
  setSampleCount: (count: number) => void;
  setImageSize: (size: number) => void;
  run: (options?: Record<string, unknown>) => void;
  decode: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
  setSpeed: (value: number) => void;
  setLang: (value: string) => void;
  setCodeOpen: (open: boolean) => void;
  reset: () => void;
}

interface CompressionShellProps {
  part: 'lossless' | 'lossy';
  state: Pick<
    CompressionStoreState,
    | 'algoId'
    | 'input'
    | 'params'
    | 'result'
    | 'steps'
    | 'stepIdx'
    | 'playing'
    | 'speed'
    | 'lang'
    | 'error'
    | 'mediaPreset'
    | 'summary'
    | 'encodedText'
    | 'decoded'
    | 'codeOpen'
    | 'reducedMotion'
  >;
  actions: CompressionShellActions;
}

export default function CompressionShell({ part, state, actions }: CompressionShellProps) {
  const t = useT();
  const navigate = useNavigate();
  const algorithm = (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[String(state.algoId)] ?? ALGORITHMS.lz77;
  const step = state.stepIdx >= 0 && state.steps[state.stepIdx] ? state.steps[state.stepIdx] : null;
  const Icon = part === 'lossless' ? FileArchive : ImageIcon;
  const text = typeof state.input.text === 'string' ? state.input.text : '';
  const narration = step ? stepText(step) : t('compression:visualizer.stage.waiting');

  return (
    <div className="cx-page page animate-in">
      <Link
        className="mb-[18px] inline-flex items-center gap-[7px] text-[11px] font-[750] text-muted-foreground hover:text-link"
        to="/courses/information-theory-compression"
      >
        <ArrowLeft size={15} className="rtl-flip" />
        {t('catalog:compression.backToCourse')}
      </Link>

      <header className={`cx-hero cx-hero--${part}`}>
        <span className="cx-hero__icon"><Icon size={24} /></span>
        <div className="cx-hero__copy">
          <span className="cx-eyebrow">{t(`catalog:compression.${part}.eyebrow`)}</span>
          <h1>{t(`catalog:topic.${part === 'lossless' ? 'lossless-compression' : 'lossy-compression'}.title`)}</h1>
          <p>{t(`catalog:compression.${part}.description`)}</p>
        </div>
        <Tabs
          value={part}
          onValueChange={(value) => {
            if (value && value !== part) navigate((PART_PATHS as Record<string, string>)[value]);
          }}
          className="cx-part-tabs"
        >
          <TabsList aria-label={t('compression:visualizer.tabs.parts')} className="cx-tabs__list">
            <TabsTrigger value="lossless" className="cx-tab">
              {t('catalog:compression.lossless.eyebrow')}
            </TabsTrigger>
            <TabsTrigger value="lossy" className="cx-tab">
              {t('catalog:compression.lossy.eyebrow')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </header>

      <div className="cx-grid">
        <aside className="cx-rail" aria-label={t('compression:visualizer.input.title')}>
          <AlgorithmTabs
            part={part}
            algoId={state.algoId}
            onGroupChange={actions.selectGroup}
            onAlgorithmChange={actions.selectAlgorithm}
          />
          <InputPanel
            algoId={state.algoId}
            inputKind={algorithm.inputKind}
            input={state.input as Record<string, string | number | undefined>}
            params={state.params as Record<string, string | number | undefined>}
            mediaPreset={String(state.mediaPreset ?? "")}
            error={state.error}
            onField={actions.setField}
            onParam={actions.setParam}
            onMediaPreset={actions.setMediaPreset}
            onSource={actions.setInputSource}
            onSampleCount={actions.setSampleCount}
            onImageSize={actions.setImageSize}
            onRun={() => actions.run({ force: true })}
            onReset={actions.reset}
          />
        </aside>

        <section className="cx-stage" aria-label={t('compression:visualizer.stage.label')}>
          <div className="cx-stage__head">
            <div>
              <span className="cx-stage__eyebrow">{t('compression:visualizer.stage.algorithm')}</span>
              <h2>{t((ALGORITHM_COPY as Record<string, { label: string; description: string }>)[state.algoId].label)}</h2>
              <p>{t((ALGORITHM_COPY as Record<string, { label: string; description: string }>)[state.algoId].description)}</p>
            </div>
            <span className="cx-medium-chip">{t(`compression:visualizer.medium.${algorithm.medium}`)}</span>
          </div>

          <PlaybackDock
            namespace="compression:visualizer"
            stepIndex={state.stepIdx}
            totalSteps={state.steps.length}
            isPlaying={state.playing}
            speed={state.speed}
            onToggle={actions.togglePlay}
            onPrev={actions.prev}
            onNext={actions.next}
            onSeek={actions.seek}
            onReset={actions.resetPlayback}
            onSpeedChange={actions.setSpeed}
          />

          <div className="cx-canvas-card" dir="ltr">
            <CompressionScene
              algorithm={algorithm}
              algoId={state.algoId}
              text={text}
              result={state.result}
              steps={state.steps}
              stepIdx={state.stepIdx}
              step={step}
              window={{ search: Number(state.input.search) || 5, lookahead: Number(state.input.lookahead) || 5 }}
            />
          </div>

          <p className="cx-narration" aria-live="polite">
            {narration}
          </p>
        </section>

        <aside className="cx-side" aria-label={t('compression:visualizer.results.title')}>
          <ResultsPanel
            algoId={state.algoId}
            part={part}
            summary={state.summary as Record<string, number | null | undefined> | null}
            encodedText={String(state.encodedText ?? "")}
            decoded={state.decoded}
            onEncodedChange={(value: string) => actions.setField('encodedText', value)}
            onDecode={actions.decode}
          />
          <CompressionCodePanel
            algoId={state.algoId}
            lang={state.lang}
            step={step}
            onLangChange={actions.setLang}
          />
        </aside>
      </div>
    </div>
  );
}
