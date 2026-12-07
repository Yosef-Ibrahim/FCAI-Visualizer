import { Link } from 'react-router';
import { Code2 } from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import IndexedTextStrip from '@/components/shared/IndexedTextStrip';
import { useT } from '@/hooks/useT';
import SuffixArrayScene from '../scenes/SuffixArrayScene';
import SuffixTreeScene from '../scenes/SuffixTreeScene';
import SuffixTrieScene from '../scenes/SuffixTrieScene';
import {
  CODE_TOGGLE_CLASS,
  DOT_TONES,
  LEGEND_CLASS,
  LEGEND_ITEM_CLASS,
  RIBBON_CLASS,
  SPACE_PILL_CLASS,
  STAGE_CLASS,
  STAT_CLASS,
  STAT_HIGHLIGHT_CLASS,
  SWITCHER_CLASS,
  SWITCHER_GROUP_CLASS,
  SWITCH_LINK_CLASS,
  SWITCH_LINK_CURRENT_CLASS,
  TELEMETRY_CLASS,
} from '../suffixStyles';

const SWITCH_LINKS = Object.freeze([
  { structure: 'suffix-trie', path: '/courses/advanced-data-structure/suffix-trie', labelKey: 'common.linkTrie' },
  { structure: 'suffix-tree', path: '/courses/advanced-data-structure/suffix-tree', labelKey: 'common.linkTree' },
  { structure: 'suffix-array', path: '/courses/advanced-data-structure/suffix-array', labelKey: 'common.linkArray' },
]);

interface SuffixSceneProps {
  structure: string;
  build: SuffixStageProps['build'];
  step: SuffixStageProps['step'];
  mode: string;
  layout: SuffixStageProps['layout'];
  stats: SuffixStageProps['stats'];
  speed: number;
  reduceMotion: boolean;
  t: (key: string, params?: Record<string, unknown>) => string;
}
function SuffixScene({ structure, build, step, mode, layout, stats, speed, reduceMotion, t }: SuffixSceneProps) {
  if (structure === 'suffix-array') {
    return <SuffixArrayScene build={build} step={step} mode={mode} t={t} />;
  }
  if (structure === 'suffix-trie') {
    return (
      <SuffixTrieScene
        layout={layout as never}
        step={step}
        speed={speed}
        reduceMotion={reduceMotion}
        t={t}
        stats={stats}
      />
    );
  }
  return (
    <SuffixTreeScene
      layout={layout as never}
      step={step}
      speed={speed}
      reduceMotion={reduceMotion}
      t={t}
      stats={stats}
    />
  );
}

export interface SuffixStageProps {
  structure: string;
  build: { text: string; textWithSentinel: string; root?: unknown; sa?: number[]; lcp?: number[]; lrs?: { length?: number; substring?: string; positions?: number[]; rank?: number } | null; [key: string]: unknown };
  step: { activeSuffixIndex?: number; activeSuffixEnd?: number; cursorIndex?: number; matchRanges?: Array<[number, number]>; root?: unknown; [key: string]: unknown } | null;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  mode: string;
  layout: { width: number; height: number; nodes: Array<Record<string, unknown>>; edges: Array<Record<string, unknown>> } | null;
  stats: { nodes?: number; edges?: number; leaves?: number; internal?: number; [key: string]: unknown } | null;
  telemetry: Array<{ labelKey: string; value: string | number; isHighlight?: boolean }>;
  spaceStats?: { ok?: boolean; trieNodes: number; treeNodes: number; saLength?: number; savedPct?: number; ratio?: string; [key: string]: unknown } | null;
  codeOpen: boolean;
  reduceMotion: boolean;
  onToggleCode: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}
export default function SuffixStage({
  structure,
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
  reduceMotion,
  onToggleCode,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
}: SuffixStageProps) {
  const t = useT('suffix');
  const query = `?text=${encodeURIComponent(build.text)}`;
  const isTreeLike = structure !== 'suffix-array';

  return (
    <section className={STAGE_CLASS}>
      <PlaybackDock
        namespace="suffix:visualizer"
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
            <span
              key={item.labelKey}
              className={item.isHighlight ? STAT_HIGHLIGHT_CLASS : STAT_CLASS}
            >
              <strong>{item.value}</strong>
              {t(item.labelKey)}
            </span>
          ))}
        </div>

        <div className={SWITCHER_GROUP_CLASS}>
          {spaceStats?.ok && (
            <span className={SPACE_PILL_CLASS}>
              {t('common.spaceComparison', {
                trie: spaceStats?.trieNodes ?? 0,
                tree: spaceStats?.treeNodes ?? 0,
                sa: spaceStats?.saLength ?? 0,
              })}
            </span>
          )}
          <nav className={SWITCHER_CLASS} aria-label={t('common.switcherLabel')}>
            {SWITCH_LINKS.map((link) => {
              const current = link.structure === structure;
              return (
                <Link
                  key={link.structure}
                  to={`${link.path}${query}`}
                  className={current ? SWITCH_LINK_CURRENT_CLASS : SWITCH_LINK_CLASS}
                  aria-current={current ? 'page' : undefined}
                >
                  {t(link.labelKey)}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className={CODE_TOGGLE_CLASS}
            aria-expanded={codeOpen}
            onClick={onToggleCode}
          >
            <Code2 size={14} aria-hidden="true" />
            {t(codeOpen ? 'common.hideCode' : 'common.showCode')}
          </button>
        </div>
      </div>

      <IndexedTextStrip
        text={build.textWithSentinel}
        activeStart={step?.activeSuffixIndex ?? -1}
        activeEnd={step?.activeSuffixEnd ?? -1}
        cursorIndex={step?.cursorIndex ?? -1}
        matchRanges={step?.matchRanges ?? []}
        ariaLabel={t('common.textStripLabel')}
      />

      <SuffixScene
        structure={structure}
        build={build}
        step={step}
        mode={mode}
        layout={layout as never}
        stats={stats}
        speed={speed}
        reduceMotion={reduceMotion}
        t={t}
      />

      {isTreeLike && (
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
            <i className={DOT_TONES.match} />
            {t('common.legendMatch')}
          </span>
          <span className={LEGEND_ITEM_CLASS}>
            <i className={DOT_TONES.leaf} />
            {t('common.legendLeaf')}
          </span>
        </div>
      )}
    </section>
  );
}
