import { useMemo } from 'react';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import { useT } from '../../../hooks/useT';
import type { CompareRangeResult, SegmentMode, SegmentSnapshot, SegmentStep } from '../engine/segmentTree';
import { tagsOf } from '../engine/segmentTree';
import { layoutSegmentTree } from '../utils/segmentLayout';
import BackingArrayStrip from './BackingArrayStrip';
import LazyComparePanel from './LazyComparePanel';
import SegmentTreeScene from './SegmentTreeScene';
import {
  STX_CANVAS_CLASS,
  STX_EMPTY_CLASS,
  STX_EXPLANATION_CLASS,
  STX_EXPLANATION_MSG_CLASS,
  STX_LEGEND_CLASS,
  STX_LEGEND_ITEM_CLASS,
  STX_LEGEND_TITLE_CLASS,
  STX_RAIL_LABEL_CLASS,
  STX_STAGE_BODY_CLASS,
  STX_STAGE_CLASS,
  STX_STAGE_HEADER_CLASS,
  STX_STAGE_TITLE_CLASS,
  STX_STATS_CLASS,
  STX_STATS_VALUE_CLASS,
  STX_SWATCH,
  STX_VISUAL_COLUMN_CLASS,
} from '../stxStyles';

export interface SegmentStageProps {
  snapshot: SegmentSnapshot | null;
  step: SegmentStep | null;
  mode: SegmentMode;
  compare: CompareRangeResult | null;
  lazyOn: boolean;
  speed: number;
  reduceMotion: boolean;
}

export default function SegmentStage({
  snapshot,
  step,
  mode,
  compare,
  lazyOn,
  speed,
  reduceMotion,
}: SegmentStageProps) {
  const tt = useT('segmentTree');
  const t = useT();
  const m = snapshot?.m ?? 0;
  const layout = useMemo(() => (m > 0 ? layoutSegmentTree(m) : null), [m]);
  const stepMessage = step ? t(step.msgKey, step.msgParams ?? {}) : tt('visualizer.idle');

  let builtCount = 0;
  let lazyCount = 0;
  if (snapshot) {
    for (let id = 1; id <= 2 * snapshot.m - 1; id += 1) {
      if (snapshot.nodes[id]?.built) builtCount += 1;
    }
    lazyCount = tagsOf(snapshot).length;
  }
  const height = snapshot ? Math.round(Math.log2(snapshot.m)) : 0;

  return (
    <section className={STX_STAGE_CLASS} aria-label={tt('visualizer.stage')}>
      <header className={STX_STAGE_HEADER_CLASS}>
        <h2 className={STX_STAGE_TITLE_CLASS}>{tt('visualizer.stage')}</h2>
        <div className={STX_STATS_CLASS} aria-live="polite">
          <span><b className={STX_STATS_VALUE_CLASS}>{builtCount}</b> {tt('visualizer.statNodes')}</span>
          <span><b className={STX_STATS_VALUE_CLASS}>{height}</b> {tt('visualizer.statHeight')}</span>
          <span><b className={STX_STATS_VALUE_CLASS}>{lazyCount}</b> {tt('visualizer.statLazy')}</span>
        </div>
      </header>

      <div className={STX_STAGE_BODY_CLASS}>
        <div className={STX_VISUAL_COLUMN_CLASS}>
          <div className={STX_EXPLANATION_CLASS} aria-live="polite">
            <span className={STX_RAIL_LABEL_CLASS}>{tt('visualizer.status')}</span>
            <p className={STX_EXPLANATION_MSG_CLASS}>{stepMessage}</p>
          </div>
          <div className={STX_CANVAS_CLASS}>
            {snapshot && layout ? (
              <SvgCameraViewport
                contentWidth={layout.width}
                contentHeight={layout.height}
                ariaLabel={tt('visualizer.stageAria', { nodes: builtCount, leaves: snapshot.m })}
              >
                <SegmentTreeScene
                  snapshot={snapshot}
                  layout={layout}
                  step={step}
                  speed={speed}
                  reduceMotion={reduceMotion}
                />
              </SvgCameraViewport>
            ) : null}
            {!snapshot && <p className={STX_EMPTY_CLASS}>{tt('visualizer.empty')}</p>}
          </div>
          {snapshot && (
            <BackingArrayStrip snapshot={snapshot} step={step} mode={mode} />
          )}
          <div className={STX_LEGEND_CLASS} role="group" aria-label={tt('visualizer.legend')}>
            <span className={STX_LEGEND_TITLE_CLASS}>{tt('visualizer.legend')}</span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.current} aria-hidden="true" />
              {tt('visualizer.legendCurrent')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.path} aria-hidden="true" />
              {tt('visualizer.legendPath')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.visited} aria-hidden="true" />
              {tt('visualizer.legendVisited')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.skipped} aria-hidden="true" />
              {tt('visualizer.legendSkipped')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.covered} aria-hidden="true" />
              {tt('visualizer.legendCovered')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.partial} aria-hidden="true" />
              {tt('visualizer.legendPartial')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.changed} aria-hidden="true" />
              {tt('visualizer.legendChanged')}
            </span>
            <span className={STX_LEGEND_ITEM_CLASS}>
              <i className={STX_SWATCH.lazy} aria-hidden="true">+4</i>
              {tt('visualizer.legendLazy')}
            </span>
          </div>
        </div>
      </div>

      {compare && layout && (
        <LazyComparePanel compare={compare} layout={layout} lazyOn={lazyOn} />
      )}
    </section>
  );
}
