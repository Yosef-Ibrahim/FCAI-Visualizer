import AdvancedCodeWorkbench from '@/components/shared/AdvancedCodeWorkbench';
import SuffixRail from './SuffixRail.jsx';
import SuffixStage from './SuffixStage.jsx';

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
}) {
  return (
    <div className={`suffix-page${codeOpen ? '' : ' is-code-closed'}`}>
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
        <AdvancedCodeWorkbench
          structure={codeStructure}
          activeStep={step}
          executionSteps={steps}
          stepIndex={stepIdx}
        />
      )}
    </div>
  );
}
