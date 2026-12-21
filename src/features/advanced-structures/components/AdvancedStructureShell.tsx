import { useEffect, useRef, useState } from 'react';
import AdvancedCodeWorkbench from '@/components/shared/AdvancedCodeWorkbench';
import { useT } from '@/hooks/useT';
import type { AdvFields, AdvMode, AdvPreset, AdvStep, AdvTopic } from '../store/advancedStructuresStore';
import type { AdvancedSceneData, AdvancedTelemetryItem } from './AdvancedStructureStage';
import AdvancedStructureRail from './AdvancedStructureRail';
import AdvancedStructureStage from './AdvancedStructureStage';
import { PAGE_CLASS, PAGE_CLOSED_CLASS, RESIZE_HANDLE_CLASS } from '../advancedStructuresStyles';

export interface AdvancedStructureActions {
  onFieldChange: (field: keyof AdvFields, value: string) => void;
  onBuild: () => void;
  onQuery: () => void;
  onPresetSelect: (preset: AdvPreset) => void;
  onBackToBuild: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleCode: () => void;
}

export interface AdvancedStructureShellProps {
  topic: AdvTopic;
  section: string;
  codeStructure: 'rangeTree' | 'kdTree' | 'disjointSets' | 'bloomFilter';
  mode: AdvMode;
  fields: AdvFields;
  error: string | null;
  queryError: string | null;
  narration: string;
  presets: readonly AdvPreset[];
  telemetry: AdvancedTelemetryItem[];
  data: AdvancedSceneData;
  steps: AdvStep[];
  stepIdx: number;
  step: AdvStep | null;
  playing: boolean;
  speed: number;
  codeOpen: boolean;
  actions: AdvancedStructureActions;
}

export default function AdvancedStructureShell({
  topic,
  section,
  codeStructure,
  mode,
  fields,
  error,
  queryError,
  narration,
  presets,
  telemetry,
  data,
  steps,
  stepIdx,
  step,
  playing,
  speed,
  codeOpen,
  actions,
}: AdvancedStructureShellProps) {
  const t = useT('advancedStructures');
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
      style={{ ['--adv-code-width' as string]: `${displayedCodeWidth}px` }}
    >
      <AdvancedStructureRail
        topic={topic}
        section={section}
        fields={fields}
        error={error}
        queryError={queryError}
        narration={narration}
        mode={mode}
        presets={presets}
        onFieldChange={actions.onFieldChange}
        onBuild={actions.onBuild}
        onQuery={actions.onQuery}
        onPresetSelect={actions.onPresetSelect}
        onBackToBuild={actions.onBackToBuild}
      />

      <AdvancedStructureStage
        topic={topic}
        steps={steps}
        stepIdx={stepIdx}
        step={step}
        playing={playing}
        speed={speed}
        codeOpen={codeOpen}
        telemetry={telemetry}
        data={data}
        onToggleCode={actions.onToggleCode}
        onTogglePlay={actions.onTogglePlay}
        onPrev={actions.onPrev}
        onNext={actions.onNext}
        onSeek={actions.onSeek}
        onReset={actions.onReset}
        onSpeedChange={actions.onSpeedChange}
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
            activeStep={step as never}
            executionSteps={steps}
            stepIndex={stepIdx}
          />
        </>
      )}
    </div>
  );
}
