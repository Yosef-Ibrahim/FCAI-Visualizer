import type { SuffixRailProps } from './SuffixRail';
import type { SuffixStageProps } from './SuffixStage';
import { useEffect, useRef, useState } from 'react';
import AdvancedCodeWorkbench from '@/components/shared/AdvancedCodeWorkbench';
import { useT } from '@/hooks/useT';
import SuffixRail from './SuffixRail';
import SuffixStage from './SuffixStage';
import { PAGE_CLASS, PAGE_CLOSED_CLASS, RESIZE_HANDLE_CLASS } from '../suffixStyles';

export interface SuffixShellProps {
  structure: string;
  codeStructure: 'suffixTrie' | 'suffixTree' | 'suffixArray';
  section: string;
  maxLen: number;
  build: SuffixStageProps['build'];
  step: Record<string, unknown> | null;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  mode: string;
  layout: SuffixStageProps['layout'];
  stats: SuffixStageProps['stats'];
  telemetry: SuffixStageProps['telemetry'];
  spaceStats?: SuffixStageProps['spaceStats'];
  codeOpen: boolean;
  compactLabels: boolean;
  reduceMotion: boolean;
  draft: string;
  error: SuffixRailProps['error'];
  presets: readonly string[];
  pattern: string;
  patternError: SuffixRailProps['patternError'];
  search: SuffixRailProps['search'];
  narration: string;
  onDraftChange: (value: string) => void;
  onBuild: (raw?: string) => void;
  onPresetSelect: (preset: string) => void;
  onPatternChange: (value: string) => void;
  onSearch: () => void;
  onBackToBuild: () => void;
  onToggleCompactLabels: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleCode: () => void;
}
export default function SuffixShell({
  structure,
  codeStructure,
  section,
  maxLen,
  build,
  step,
  steps,
  stepIdx,
  playing,
  speed,
  mode,
  layout,
  stats,
  telemetry,
  spaceStats,
  codeOpen,
  compactLabels,
  reduceMotion,
  draft,
  error,
  presets,
  pattern,
  patternError,
  search,
  narration,
  onDraftChange,
  onBuild,
  onPresetSelect,
  onPatternChange,
  onSearch,
  onBackToBuild,
  onToggleCompactLabels,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
  onToggleCode,
}: SuffixShellProps) {
  const t = useT('suffix');
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [codeWidth, setCodeWidth] = useState(360);
  const [maxCodeWidth, setMaxCodeWidth] = useState(720);
  const displayedCodeWidth = Math.min(codeWidth, maxCodeWidth);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    const updateMaxWidth = () => {
      setMaxCodeWidth(Math.max(280, Math.min(720, page.clientWidth - 508)));
    };
    updateMaxWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateMaxWidth);
      return () => window.removeEventListener('resize', updateMaxWidth);
    }
    const observer = new ResizeObserver(updateMaxWidth);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  const resizeCodePanel = (event: import('react').PointerEvent<HTMLDivElement>) => {
    const page = pageRef.current;
    if (!page) return;
    const bounds = page.getBoundingClientRect();
    const isRtl = window.getComputedStyle(page).direction === 'rtl';
    const width = isRtl ? event.clientX - bounds.left : bounds.right - event.clientX;
    setCodeWidth(Math.max(280, Math.min(maxCodeWidth, Math.round(width))));
  };

  const handleResizeKeyDown = (event: import('react').KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const isRtl = pageRef.current ? window.getComputedStyle(pageRef.current).direction === 'rtl' : false;
    const growsPanel = isRtl ? event.key === 'ArrowRight' : event.key === 'ArrowLeft';
    setCodeWidth((width) => Math.max(
      280,
      Math.min(maxCodeWidth, width + (growsPanel ? 24 : -24)),
    ));
  };

  return (
    <div
      ref={pageRef}
      className={codeOpen ? PAGE_CLASS : PAGE_CLOSED_CLASS}
      style={{ '--suffix-code-width': `${displayedCodeWidth}px` }}
    >
      <SuffixRail
        structure={structure}
        section={section}
        maxLen={maxLen}
        activeText={build.text}
        draft={draft}
        error={error}
        presets={presets}
        pattern={pattern}
        patternError={patternError}
        mode={mode}
        search={search}
        compactLabels={compactLabels}
        narration={narration}
        onDraftChange={onDraftChange}
        onBuild={onBuild}
        onPresetSelect={onPresetSelect}
        onPatternChange={onPatternChange}
        onSearch={onSearch}
        onBackToBuild={onBackToBuild}
        onToggleCompactLabels={onToggleCompactLabels}
      />

      <SuffixStage
        structure={structure}
        build={build}
        step={step}
        steps={steps}
        stepIdx={stepIdx}
        playing={playing}
        speed={speed}
        mode={mode}
        layout={layout}
        stats={stats}
        telemetry={telemetry}
        spaceStats={spaceStats}
        codeOpen={codeOpen}
        reduceMotion={reduceMotion}
        onToggleCode={onToggleCode}
        onTogglePlay={onTogglePlay}
        onPrev={onPrev}
        onNext={onNext}
        onSeek={onSeek}
        onReset={onReset}
        onSpeedChange={onSpeedChange}
      />

      {codeOpen && (
        <>
          <div
            className={RESIZE_HANDLE_CLASS}
            role="separator"
            aria-label={t('common.resizeCodePanel')}
            aria-orientation="vertical"
            aria-valuemin={280}
            aria-valuemax={maxCodeWidth}
            aria-valuenow={displayedCodeWidth}
            tabIndex={0}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                resizeCodePanel(event);
              }
            }}
            onPointerUp={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onPointerCancel={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onKeyDown={handleResizeKeyDown}
          />
          <AdvancedCodeWorkbench
            structure={codeStructure}
            activeStep={step}
            executionSteps={steps}
            stepIndex={stepIdx}
          />
        </>
      )}
    </div>
  );
}
