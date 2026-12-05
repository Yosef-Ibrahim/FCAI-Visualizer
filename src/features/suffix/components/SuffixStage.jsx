import { Link } from 'react-router-dom';
import { Code2 } from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import IndexedTextStrip from '@/components/shared/IndexedTextStrip';
import { useT } from '@/hooks/useT';
import SuffixArrayScene from '../scenes/SuffixArrayScene.jsx';
import SuffixTreeScene from '../scenes/SuffixTreeScene.jsx';
import SuffixTrieScene from '../scenes/SuffixTrieScene.jsx';

const SWITCH_LINKS = Object.freeze([
  { structure: 'suffix-trie', path: '/courses/advanced-data-structure/suffix-trie', labelKey: 'common.linkTrie' },
  { structure: 'suffix-tree', path: '/courses/advanced-data-structure/suffix-tree', labelKey: 'common.linkTree' },
  { structure: 'suffix-array', path: '/courses/advanced-data-structure/suffix-array', labelKey: 'common.linkArray' },
]);

function SuffixScene({ structure, build, step, mode, layout, stats, speed, reduceMotion, t }) {
  if (structure === 'suffix-array') {
    return <SuffixArrayScene build={build} step={step} mode={mode} t={t} />;
  }
  if (structure === 'suffix-trie') {
    return (
      <SuffixTrieScene
        layout={layout}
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
      layout={layout}
      step={step}
      speed={speed}
      reduceMotion={reduceMotion}
      t={t}
      stats={stats}
    />
  );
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
}) {
  const t = useT('suffix');
  const query = `?text=${encodeURIComponent(build.text)}`;
  const isTreeLike = structure !== 'suffix-array';

  return (
    <section className="suffix-stage">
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

      <div className="suffix-ribbon">
        <div className="suffix-telemetry" aria-live="polite">
          {telemetry.map((item) => (
            <span
              key={item.labelKey}
              className={`suffix-stat${item.isHighlight ? ' is-highlight' : ''}`}
            >
              <strong>{item.value}</strong>
              {t(item.labelKey)}
            </span>
          ))}
        </div>

        <div className="suffix-switcher-group">
          {spaceStats.ok && (
            <span className="suffix-space-pill">
              {t('common.spaceComparison', {
                trie: spaceStats.trieNodes,
                tree: spaceStats.treeNodes,
                sa: spaceStats.saLength,
              })}
            </span>
          )}
          <nav className="suffix-switcher" aria-label={t('common.switcherLabel')}>
            {SWITCH_LINKS.map((link) => {
              const current = link.structure === structure;
              return (
                <Link
                  key={link.structure}
                  to={`${link.path}${query}`}
                  className={`suffix-switch-link${current ? ' is-current' : ''}`}
                  aria-current={current ? 'page' : undefined}
                >
                  {t(link.labelKey)}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className="suffix-btn suffix-btn-subtle suffix-code-toggle"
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
        layout={layout}
        stats={stats}
        speed={speed}
        reduceMotion={reduceMotion}
        t={t}
      />

      {isTreeLike && (
        <div className="suffix-legend">
          <span className="suffix-legend-item">
            <i className="suffix-dot is-active" />
            {t('common.legendActive')}
          </span>
          <span className="suffix-legend-item">
            <i className="suffix-dot is-created" />
            {t('common.legendCreated')}
          </span>
          <span className="suffix-legend-item">
            <i className="suffix-dot is-match" />
            {t('common.legendMatch')}
          </span>
          <span className="suffix-legend-item">
            <i className="suffix-dot is-leaf" />
            {t('common.legendLeaf')}
          </span>
        </div>
      )}
    </section>
  );
}
