import { stepText } from '@/i18n/stepText';
import { useT } from '@/hooks/useT';
import type { BloomStep } from './engine/bloomFilter';
import type { DsuStep } from './engine/disjointSets';
import type { KdStep } from './engine/kdTree';
import type { RangeStep } from './engine/rangeTree';
import type { AdvStep, AdvTopic } from './store/advancedStructuresStore';
import {
  ADV_PRESETS,
  ADV_TOPIC_SECTIONS,
  useAdvancedStructuresStore,
} from './store/advancedStructuresStore';
import AdvancedStructureShell from './components/AdvancedStructureShell';
import type { AdvancedTelemetryItem } from './components/AdvancedStructureStage';
import { useAdvancedStructures } from './hooks/useAdvancedStructures';
import { LOADING_CLASS } from './advancedStructuresStyles';

const CODE_STRUCTURES: Record<AdvTopic, 'rangeTree' | 'kdTree' | 'disjointSets' | 'bloomFilter'> = {
  'range-tree': 'rangeTree',
  'kd-tree': 'kdTree',
  'disjoint-sets': 'disjointSets',
  'bloom-filter': 'bloomFilter',
};

function telemetryFor(
  topic: AdvTopic,
  step: AdvStep | null,
  state: ReturnType<typeof useAdvancedStructuresStore.getState>,
  resultLabel: (key: string) => string,
): AdvancedTelemetryItem[] {
  if (topic === 'range-tree') {
    const rangeStep = step as RangeStep | null;
    const snapshot = state.range.snapshot;
    return [
      { labelKey: 'range.statPoints', value: state.range.sortedX.length },
      { labelKey: 'range.statNodes', value: snapshot ? Object.keys(snapshot.nodes).length : 0 },
      { labelKey: 'range.statCanonical', value: rangeStep?.canonical.length ?? 0, isHighlight: (rangeStep?.canonical.length ?? 0) > 0 },
      { labelKey: 'range.statReported', value: rangeStep?.reported.length ?? 0, isHighlight: (rangeStep?.reported.length ?? 0) > 0 },
    ];
  }
  if (topic === 'kd-tree') {
    const kdStep = step as KdStep | null;
    const snapshot = state.kd.snapshot;
    const nodes = snapshot ? Object.values(snapshot.nodes) : [];
    return [
      { labelKey: 'kd.statPoints', value: nodes.filter((node) => node.point !== null).length },
      { labelKey: 'kd.statSplits', value: nodes.filter((node) => node.axis !== null).length },
      { labelKey: 'kd.statVisited', value: kdStep?.visited.length ?? 0 },
      { labelKey: 'kd.statReported', value: kdStep?.reported.length ?? 0, isHighlight: (kdStep?.reported.length ?? 0) > 0 },
    ];
  }
  if (topic === 'disjoint-sets') {
    const dsuStep = step as DsuStep | null;
    return [
      { labelKey: 'dsu.statElements', value: state.dsu.n },
      { labelKey: 'dsu.statSets', value: state.dsu.sets, isHighlight: state.dsu.sets > 0 && state.dsu.sets < state.dsu.n },
      { labelKey: 'dsu.statHeight', value: state.dsu.height },
      { labelKey: 'dsu.statPath', value: dsuStep?.path.length ?? 0 },
    ];
  }
  const bloomStep = step as BloomStep | null;
  const snapshot = state.bloom.snapshot;
  const items: AdvancedTelemetryItem[] = [
    { labelKey: 'bloom.statBits', value: snapshot?.m ?? 0 },
    { labelKey: 'bloom.statHashes', value: snapshot?.k ?? 0 },
    { labelKey: 'bloom.statInserted', value: snapshot?.items.length ?? 0 },
  ];
  const result = bloomStep?.result ?? state.bloom.result;
  if (result) {
    items.push({
      labelKey: 'bloom.statResult',
      value: resultLabel(result === 'maybe' ? 'bloom.resultMaybe' : 'bloom.resultAbsent'),
      isHighlight: true,
    });
  }
  return items;
}

export interface AdvancedStructuresPageProps {
  topic?: AdvTopic;
}

export default function AdvancedStructuresPage({ topic = 'range-tree' }: AdvancedStructuresPageProps) {
  const isHydrated = useAdvancedStructures(topic);
  const t = useT('advancedStructures');

  const store = useAdvancedStructuresStore();
  const section = ADV_TOPIC_SECTIONS[topic];
  const step = isHydrated && store.stepIdx >= 0 && store.steps[store.stepIdx] ? store.steps[store.stepIdx] : null;

  if (!isHydrated) {
    return (
      <div className={LOADING_CLASS} role="status">
        {t('common.loading')}
      </div>
    );
  }

  const telemetry = telemetryFor(topic, step, store, t);

  return (
    <AdvancedStructureShell
      topic={topic}
      section={section}
      codeStructure={CODE_STRUCTURES[topic]}
      mode={store.mode}
      fields={{
        pointsDraft: store.pointsDraft,
        rectDraft: store.rectDraft,
        countDraft: store.countDraft,
        opsDraft: store.opsDraft,
        itemsDraft: store.itemsDraft,
        queryDraft: store.queryDraft,
      }}
      error={store.error}
      queryError={store.queryError}
      narration={stepText(step)}
      presets={ADV_PRESETS[topic]}
      telemetry={telemetry}
      data={{
        range: store.range,
        kd: store.kd,
        dsu: { n: store.dsu.n, snapshot: store.dsu.snapshot },
        bloom: { snapshot: store.bloom.snapshot },
        rect: store.rect,
      }}
      steps={store.steps}
      stepIdx={store.stepIdx}
      step={step}
      playing={store.playing}
      speed={store.speed}
      codeOpen={store.codeOpen}
      actions={{
        onFieldChange: store.setField,
        onBuild: () => { store.runBuild(); },
        onQuery: () => { store.runQuery(); },
        onPresetSelect: store.selectPreset,
        onBackToBuild: store.backToBuild,
        onTogglePlay: store.togglePlay,
        onPrev: store.prev,
        onNext: store.next,
        onSeek: store.seek,
        onReset: store.resetPlayback,
        onSpeedChange: store.setSpeed,
        onToggleCode: () => { store.setCodeOpen(!store.codeOpen); },
      }}
    />
  );
}
