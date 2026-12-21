import { Code2 } from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '@/hooks/useT';
import type { BloomSnapshot, BloomStep } from '../engine/bloomFilter';
import type { DsuSnapshot, DsuStep } from '../engine/disjointSets';
import type { KdSnapshot, KdStep } from '../engine/kdTree';
import type { RangeSnapshot, RangeStep } from '../engine/rangeTree';
import type { Point, Rect } from '../engine/shared';
import type { AdvStep, AdvTopic } from '../store/advancedStructuresStore';
import BloomFilterScene from '../scenes/BloomFilterScene';
import DisjointSetsScene from '../scenes/DisjointSetsScene';
import KdTreeScene from '../scenes/KdTreeScene';
import RangeTreeScene from '../scenes/RangeTreeScene';
import {
  CODE_TOGGLE_CLASS,
  DOT_TONES,
  LEGEND_CLASS,
  LEGEND_ITEM_CLASS,
  RIBBON_CLASS,
  STAGE_CLASS,
  STAT_CLASS,
  STAT_HIGHLIGHT_CLASS,
  SWITCHER_GROUP_CLASS,
  TELEMETRY_CLASS,
} from '../advancedStructuresStyles';

export interface AdvancedTelemetryItem {
  labelKey: string;
  value: string | number;
  isHighlight?: boolean;
}

export interface AdvancedSceneData {
  range: { snapshot: RangeSnapshot | null; sortedX: Point[] };
  kd: { snapshot: KdSnapshot | null };
  dsu: { n: number; snapshot: DsuSnapshot | null };
  bloom: { snapshot: BloomSnapshot | null };
  rect: Rect | null;
}

export interface AdvancedStructureStageProps {
  topic: AdvTopic;
  steps: AdvStep[];
  stepIdx: number;
  step: AdvStep | null;
  playing: boolean;
  speed: number;
  codeOpen: boolean;
  telemetry: AdvancedTelemetryItem[];
  data: AdvancedSceneData;
  onToggleCode: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export default function AdvancedStructureStage({
  topic,
  steps,
  stepIdx,
  step,
  playing,
  speed,
  codeOpen,
  telemetry,
  data,
  onToggleCode,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
}: AdvancedStructureStageProps) {
  const t = useT('advancedStructures');

  return (
    <section className={STAGE_CLASS}>
      <PlaybackDock
        namespace="advancedStructures:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={onTogglePlay}
        onPrev={onPrev}
        onNext={onNext}
        onSeek={onSeek}
        onReset={onReset}
        onSpeedChange={onSpeedChange}
      />

      <div className={RIBBON_CLASS}>
        <div className={TELEMETRY_CLASS} aria-live="polite">
          {telemetry.map((item) => (
            <span key={item.labelKey} className={item.isHighlight ? STAT_HIGHLIGHT_CLASS : STAT_CLASS}>
              <strong>{item.value}</strong>
              {t(item.labelKey)}
            </span>
          ))}
        </div>
        <div className={SWITCHER_GROUP_CLASS}>
          <button type="button" className={CODE_TOGGLE_CLASS} aria-expanded={codeOpen} onClick={onToggleCode}>
            <Code2 size={14} aria-hidden="true" />
            {t(codeOpen ? 'common.hideCode' : 'common.showCode')}
          </button>
        </div>
      </div>

      {topic === 'range-tree' && (
        <RangeTreeScene
          snapshot={data.range.snapshot}
          step={step as RangeStep | null}
          t={t}
        />
      )}
      {topic === 'kd-tree' && (
        <KdTreeScene
          snapshot={data.kd.snapshot}
          rect={data.rect}
          step={step as KdStep | null}
          t={t}
        />
      )}
      {topic === 'disjoint-sets' && (
        <DisjointSetsScene
          n={data.dsu.n}
          snapshot={data.dsu.snapshot}
          step={step as DsuStep | null}
          t={t}
        />
      )}
      {topic === 'bloom-filter' && (
        <BloomFilterScene
          snapshot={data.bloom.snapshot}
          step={step as BloomStep | null}
          t={t}
        />
      )}

      <div className={LEGEND_CLASS}>
        <span className={LEGEND_ITEM_CLASS}>
          <i className={DOT_TONES.active} />
          {t('common.legendActive')}
        </span>
        <span className={LEGEND_ITEM_CLASS}>
          <i className={DOT_TONES.created} />
          {t('common.legendCreated')}
        </span>
        <span className={LEGEND_ITEM_CLASS}>
          <i className={DOT_TONES.visited} />
          {t('common.legendVisited')}
        </span>
        <span className={LEGEND_ITEM_CLASS}>
          <i className={DOT_TONES.match} />
          {t('common.legendMatch')}
        </span>
      </div>
    </section>
  );
}
