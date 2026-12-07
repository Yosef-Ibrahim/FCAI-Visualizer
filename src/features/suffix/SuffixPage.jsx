import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { stepText } from '@/i18n/stepText';
import { useT } from '@/hooks/useT';
import SuffixShell from './components/SuffixShell.jsx';
import {
  SUFFIX_STRUCTURES,
  computeSuffixSpaceStats,
  useSuffixStore,
} from './suffixStore.js';
import { useSuffix } from './useSuffix.js';
import { SECTION_KEYS } from './utils/constants.js';
import { layoutSuffixTree, layoutSuffixTrie } from './utils/layout.js';
import { LOADING_CLASS } from './suffixStyles.js';

function statLabelKey(section, stat) {
  return `${section}.stat${stat.charAt(0).toUpperCase()}${stat.slice(1)}`;
}

function arrayTelemetry(order, lcp, lrs, noRepeatLabel) {
  let maxLcp = 0;
  for (const value of lcp) {
    if (typeof value === 'number' && value > maxLcp) maxLcp = value;
  }
  const hasRepeat = Boolean(lrs && lrs.length > 0);
  return [
    { labelKey: 'array.statSuffixes', value: order.length },
    { labelKey: 'array.statMaxLcp', value: maxLcp },
    {
      labelKey: 'array.statLrs',
      value: hasRepeat ? `"${lrs.substring}"` : noRepeatLabel,
      isHighlight: hasRepeat,
    },
  ];
}

export default function SuffixPage({ structure = 'suffix-trie' }) {
  const isHydrated = useSuffix(structure);
  const reduceMotion = Boolean(useReducedMotion());
  const t = useT('suffix');

  const config = SUFFIX_STRUCTURES[structure] ?? SUFFIX_STRUCTURES['suffix-trie'];
  const section = SECTION_KEYS[structure] ?? 'trie';

  const draft = useSuffixStore((state) => state.draft);
  const pattern = useSuffixStore((state) => state.pattern);
  const mode = useSuffixStore((state) => state.mode);
  const build = useSuffixStore((state) => state.build);
  const search = useSuffixStore((state) => state.search);
  const steps = useSuffixStore((state) => state.steps);
  const stepIdx = useSuffixStore((state) => state.stepIdx);
  const playing = useSuffixStore((state) => state.playing);
  const speed = useSuffixStore((state) => state.speed);
  const error = useSuffixStore((state) => state.error);
  const patternError = useSuffixStore((state) => state.patternError);
  const codeOpen = useSuffixStore((state) => state.codeOpen);
  const compactLabels = useSuffixStore((state) => state.compactLabels);

  const step = isHydrated && stepIdx >= 0 && steps[stepIdx] ? steps[stepIdx] : null;
  const stats = isHydrated ? (step?.stats ?? build.stats) : null;

  const layout = useMemo(() => {
    if (!isHydrated) return null;
    if (structure === 'suffix-trie') return layoutSuffixTrie(step?.root ?? build.root);
    if (structure === 'suffix-tree') {
      return layoutSuffixTree(step?.root ?? build.root, compactLabels);
    }
    return null;
  }, [isHydrated, structure, step, build.root, compactLabels]);

  const telemetry = useMemo(() => {
    if (!isHydrated) return [];
    if (structure === 'suffix-array') {
      return arrayTelemetry(
        Array.isArray(step?.order) ? step.order : (Array.isArray(build.sa) ? build.sa : []),
        Array.isArray(step?.lcp) ? step.lcp : (Array.isArray(build.lcp) ? build.lcp : []),
        step?.lrs ?? build.lrs,
        t('array.noRepeat'),
      );
    }
    return config.stats.map((stat) => ({
      labelKey: statLabelKey(section, stat),
      value: stats?.[stat] ?? 0,
    }));
  }, [isHydrated, structure, step, build, config, section, stats, t]);

  const spaceStats = useMemo(() => computeSuffixSpaceStats(build.text), [build.text]);

  const actions = useSuffixStore.getState();

  if (!isHydrated) {
    return (
      <div className={LOADING_CLASS} role="status">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <SuffixShell
      structure={structure}
      codeStructure={config.codeStructure}
      section={section}
      maxLen={config.maxLen}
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
      compactLabels={compactLabels}
      reduceMotion={reduceMotion}
      draft={draft}
      error={error}
      presets={config.presets}
      pattern={pattern}
      patternError={patternError}
      search={search}
      narration={stepText(step)}
      onDraftChange={(next) => actions.setDraft(next)}
      onBuild={(raw) => actions.runBuild(raw)}
      onPresetSelect={(preset) => actions.selectPreset(preset)}
      onPatternChange={(next) => actions.setPattern(next)}
      onSearch={() => actions.runSearch()}
      onBackToBuild={() => actions.backToBuild()}
      onToggleCompactLabels={() => actions.toggleCompactLabels()}
      onTogglePlay={() => actions.togglePlay()}
      onPrev={() => actions.prev()}
      onNext={() => actions.next()}
      onSeek={(index) => actions.seek(index)}
      onReset={() => actions.resetPlayback()}
      onSpeedChange={(next) => actions.setSpeed(next)}
      onToggleCode={() => actions.setCodeOpen(!codeOpen)}
    />
  );
}
