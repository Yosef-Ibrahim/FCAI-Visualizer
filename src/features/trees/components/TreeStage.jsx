import { Code2 } from 'lucide-react';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';
import { useT } from '../../../hooks/useT';
import BinaryScene from './BinaryScene.jsx';
import BTreeScene from './BTreeScene.jsx';
import TrieScene from './TrieScene.jsx';
import IntervalTreeScene from './IntervalTreeScene.jsx';

export default function TreeStage({
  type,
  layout,
  displayed,
  step,
  stats,
  traversal,
  codeOpen,
  onToggleCode,
  speed,
  reduceMotion,
}) {
  const t = useT();
  const tt = useT('trees');
  const name = tt(`visualizer.type.${type}.title`);
  const isTrie = type === 'trie';
  const isInterval = type === 'interval';
  const isBinary = type !== 'btree' && !isTrie && !isInterval;

  const ariaLabel = isTrie
    ? tt('visualizer.trieStageAria', {
      nodes: displayed?.nodes?.length ?? 0,
      words: displayed?.words?.length ?? 0,
    })
    : isInterval
      ? tt('visualizer.intervalStageAria', { count: stats.count, max: stats.maxEnd ?? '—' })
      : tt('visualizer.stageAria', { name, count: stats.count });

  const stepMessage = step
    ? (step.msgKey ? t(step.msgKey, step.msgParams ?? {}) : step.msg ?? '')
    : tt('visualizer.idle');

  const empty = isTrie
    ? (displayed?.nodes?.length ?? 0) <= 1
    : stats.count === 0;

  return (
    <section className="tx-stage" aria-label={tt('visualizer.stage')}>
      <header className="tx-stage-header">
        <h2>{tt('visualizer.stage')}</h2>
        <div className="tx-stats" aria-live="polite">
          {isInterval && stats.maxEnd !== null && (
            <span><b>{stats.maxEnd}</b> {tt('visualizer.maxEndpoint')}</span>
          )}
          {isTrie ? (
            <>
              <span><b>{displayed?.nodes?.length ?? 0}</b> {tt('visualizer.nodes')}</span>
              <span><b>{displayed?.words?.length ?? 0}</b> {tt('visualizer.wordsStored')}</span>
              <span><b>{displayed?.alphabetSize ?? 0}</b> {tt('visualizer.alphabet')}</span>
            </>
          ) : (
            <>
              <span><b>{stats.height}</b> {tt('visualizer.height')}</span>
              <span>
                <b>{stats.count}</b> {type === 'btree' ? tt('visualizer.keys') : tt('visualizer.nodes')}
              </span>
            </>
          )}
        </div>
        {isBinary && (
          <button
            type="button"
            className={`tx-btn tx-btn--ghost tx-code-toggle${codeOpen ? ' is-open' : ''}`}
            aria-pressed={codeOpen}
            onClick={onToggleCode}
          >
            <Code2 size={15} aria-hidden="true" />
            {codeOpen ? tt('visualizer.closeCode') : tt('visualizer.openCode')}
          </button>
        )}
      </header>

      <div className="tx-canvas">
        <SvgCameraViewport
          contentWidth={layout.width}
          contentHeight={layout.height}
          ariaLabel={ariaLabel}
          className="tx-viewport"
        >
          {isTrie ? (
            <TrieScene snapshot={displayed} layout={layout} step={step} speed={speed} reduceMotion={reduceMotion} />
          ) : isInterval ? (
            <IntervalTreeScene
              root={displayed?.root ?? null}
              layout={layout}
              step={step}
              speed={speed}
              reduceMotion={reduceMotion}
            />
          ) : type === 'btree' ? (
            <BTreeScene tree={displayed} layout={layout} step={step} speed={speed} reduceMotion={reduceMotion} />
          ) : (
            <BinaryScene root={displayed?.root ?? null} layout={layout} step={step} type={type} speed={speed} reduceMotion={reduceMotion} />
          )}
        </SvgCameraViewport>
        {empty && <p className="tx-empty">{isTrie ? tt('visualizer.emptyTrie') : tt('visualizer.empty')}</p>}
      </div>

      {isBinary && (
        <div className="tx-depth-legend">
          <span className="tx-rail-label">{tt('visualizer.depth')}</span>
          <span className="tx-depth-swatches" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <i
                key={index}
                className="tx-depth-swatch"
                style={{ background: `var(--chart-${index + 1})` }}
              />
            ))}
          </span>
        </div>
      )}

      <div className="tx-status" aria-live="polite">
        <span className="tx-rail-label">{tt('visualizer.status')}</span>
        <p>{stepMessage}</p>
      </div>

      {!isTrie && stats.traversalValues.length > 0 && (
        <div
          className="tx-traversal"
          aria-label={isBinary ? tt(`visualizer.traversals.${traversal}`) : tt('visualizer.keys')}
        >
          {stats.traversalValues.map((value, index) => (
            <span className="tx-chip" key={`${value}-${index}`}>{value}</span>
          ))}
        </div>
      )}
      {isTrie && (displayed?.words?.length ?? 0) > 0 && (
        <div className="tx-traversal" aria-label={tt('visualizer.wordsStored')}>
          {displayed.words.map((word) => (
            <span className="tx-chip" key={word}>{word}</span>
          ))}
        </div>
      )}
    </section>
  );
}
