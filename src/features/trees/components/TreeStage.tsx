import { Code2 } from 'lucide-react';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import { useT } from '../../../hooks/useT';
import type { BinaryTreeNode, TreeStep } from '../engine/common';
import type { BTreeNode, BTreeStep } from '../engine/bTree';
import type { IntervalTreeNode, IntervalTreeStep } from '../engine/intervalTree';
import type { TrieSnapshot, TrieStep } from '../engine/trie';
import type { AnyTreeStep, TreeTraversal, TreeVisualizerType } from '../treesStore';
import type { DisplayedTree, TreeSceneLayout } from '../utils/treeLayouts';
import type { TreeStats } from '../utils/treeStats';
import BinaryScene from './BinaryScene';
import BTreeScene from './BTreeScene';
import TrieScene from './TrieScene';
import IntervalTreeScene from './IntervalTreeScene';
import {
  TX_CANVAS_CLASS,
  TX_CHIP_CLASS,
  TX_DEPTH_LEGEND_CLASS,
  TX_DEPTH_SWATCHES_CLASS,
  TX_DEPTH_SWATCH_CLASS,
  TX_EMPTY_CLASS,
  TX_RAIL_LABEL_CLASS,
  TX_STAGE_CLASS,
  TX_STAGE_HEADER_CLASS,
  TX_STAGE_TITLE_CLASS,
  TX_STATS_CLASS,
  TX_STATS_VALUE_CLASS,
  TX_STATUS_CLASS,
  TX_STATUS_MSG_CLASS,
  TX_TRAVERSAL_CLASS,
  txBtnClass,
} from '../txStyles';

export interface TreeStageProps {
  type: TreeVisualizerType;
  layout: TreeSceneLayout;
  displayed: DisplayedTree;
  step: AnyTreeStep | null;
  stats: TreeStats;
  traversal: TreeTraversal;
  codeOpen: boolean;
  onToggleCode: () => void;
  speed: number;
  reduceMotion: boolean;
}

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
}: TreeStageProps) {
  const t = useT();
  const tt = useT('trees');
  const name = tt(`visualizer.type.${type}.title`);
  const isTrie = type === 'trie';
  const isInterval = type === 'interval';
  const isBinary = type !== 'btree' && !isTrie && !isInterval;
  const trieSnapshot: TrieSnapshot | null = isTrie && 'nodes' in displayed ? displayed : null;
  const rawRoot = 'root' in displayed ? displayed.root : null;

  const ariaLabel = isTrie
    ? tt('visualizer.trieStageAria', {
      nodes: trieSnapshot?.nodes.length ?? 0,
      words: trieSnapshot?.words.length ?? 0,
    })
    : isInterval
      ? tt('visualizer.intervalStageAria', { count: stats.count, max: stats.maxEnd ?? '—' })
      : tt('visualizer.stageAria', { name, count: stats.count });

  const stepMessage = step
    ? (step.msgKey ? t(step.msgKey, step.msgParams ?? {}) : step.msg ?? '')
    : tt('visualizer.idle');

  const empty = isTrie
    ? (trieSnapshot?.nodes.length ?? 0) <= 1
    : stats.count === 0;

  return (
    <section className={TX_STAGE_CLASS} aria-label={tt('visualizer.stage')}>
      <header className={TX_STAGE_HEADER_CLASS}>
        <h2 className={TX_STAGE_TITLE_CLASS}>{tt('visualizer.stage')}</h2>
        <div className={TX_STATS_CLASS} aria-live="polite">
          {isInterval && stats.maxEnd !== null && stats.maxEnd !== undefined && (
            <span><b className={TX_STATS_VALUE_CLASS}>{stats.maxEnd}</b> {tt('visualizer.maxEndpoint')}</span>
          )}
          {isTrie ? (
            <>
              <span><b className={TX_STATS_VALUE_CLASS}>{trieSnapshot?.nodes.length ?? 0}</b> {tt('visualizer.nodes')}</span>
              <span><b className={TX_STATS_VALUE_CLASS}>{trieSnapshot?.words.length ?? 0}</b> {tt('visualizer.wordsStored')}</span>
              <span><b className={TX_STATS_VALUE_CLASS}>{trieSnapshot?.alphabetSize ?? 0}</b> {tt('visualizer.alphabet')}</span>
            </>
          ) : (
            <>
              <span><b className={TX_STATS_VALUE_CLASS}>{stats.height}</b> {tt('visualizer.height')}</span>
              <span>
                <b className={TX_STATS_VALUE_CLASS}>{stats.count}</b> {type === 'btree' ? tt('visualizer.keys') : tt('visualizer.nodes')}
              </span>
            </>
          )}
        </div>
        {isBinary && (
          <button
            type="button"
            className={txBtnClass({ ghost: true })}
            aria-pressed={codeOpen}
            onClick={onToggleCode}
          >
            <Code2 size={15} aria-hidden="true" />
            {codeOpen ? tt('visualizer.closeCode') : tt('visualizer.openCode')}
          </button>
        )}
      </header>

      <div className={TX_CANVAS_CLASS}>
        <SvgCameraViewport
          contentWidth={layout.width}
          contentHeight={layout.height}
          ariaLabel={ariaLabel}
        >
          {isTrie ? (
            <TrieScene
              snapshot={trieSnapshot}
              layout={layout}
              step={step as TrieStep | null}
              speed={speed}
              reduceMotion={reduceMotion}
            />
          ) : isInterval ? (
            <IntervalTreeScene
              root={rawRoot as IntervalTreeNode | null}
              layout={layout}
              step={step as IntervalTreeStep | null}
              speed={speed}
              reduceMotion={reduceMotion}
            />
          ) : type === 'btree' ? (
            <BTreeScene
              tree={{ root: rawRoot as BTreeNode | null }}
              layout={layout}
              step={step as BTreeStep | null}
              speed={speed}
              reduceMotion={reduceMotion}
            />
          ) : (
            <BinaryScene
              root={rawRoot as BinaryTreeNode | null}
              layout={layout}
              step={step as TreeStep | null}
              type={type}
              speed={speed}
              reduceMotion={reduceMotion}
            />
          )}
        </SvgCameraViewport>
        {empty && <p className={TX_EMPTY_CLASS}>{isTrie ? tt('visualizer.emptyTrie') : tt('visualizer.empty')}</p>}
      </div>

      {isBinary && (
        <div className={TX_DEPTH_LEGEND_CLASS}>
          <span className={TX_RAIL_LABEL_CLASS}>{tt('visualizer.depth')}</span>
          <span className={TX_DEPTH_SWATCHES_CLASS} aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <i
                key={index}
                className={TX_DEPTH_SWATCH_CLASS}
                style={{ background: `var(--chart-${index + 1})` }}
              />
            ))}
          </span>
        </div>
      )}

      <div className={TX_STATUS_CLASS} aria-live="polite">
        <span className={TX_RAIL_LABEL_CLASS}>{tt('visualizer.status')}</span>
        <p className={TX_STATUS_MSG_CLASS}>{stepMessage}</p>
      </div>

      {!isTrie && stats.traversalValues.length > 0 && (
        <div
          className={TX_TRAVERSAL_CLASS}
          aria-label={isBinary ? tt(`visualizer.traversals.${traversal}`) : tt('visualizer.keys')}
        >
          {stats.traversalValues.map((value, index) => (
            <span className={TX_CHIP_CLASS} key={`${value}-${index}`}>{value}</span>
          ))}
        </div>
      )}
      {isTrie && trieSnapshot && trieSnapshot.words.length > 0 && (
        <div className={TX_TRAVERSAL_CLASS} aria-label={tt('visualizer.wordsStored')}>
          {trieSnapshot.words.map((word) => (
            <span className={TX_CHIP_CLASS} key={word}>{word}</span>
          ))}
        </div>
      )}
    </section>
  );
}
