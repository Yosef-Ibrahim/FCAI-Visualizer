import type { CompareRangeResult, RangeTraceSummary } from '../engine/segmentTree';
import type { SegmentLayout } from '../utils/segmentLayout';
import { useT } from '../../../hooks/useT';
import {
  STX_COMPARE_CARD_CLASS,
  STX_COMPARE_COL_ACTIVE_CLASS,
  STX_COMPARE_COL_CLASS,
  STX_COMPARE_COL_TITLE_CLASS,
  STX_COMPARE_GRID_CLASS,
  STX_COMPARE_NOTE_CLASS,
  STX_COMPARE_STAT_CLASS,
  STX_COMPARE_STAT_VALUE_CLASS,
  STX_COMPARE_SVG_CLASS,
  STX_COMPARE_TITLE_CLASS,
  STX_MINI_EDGE_CLASS,
  stxMiniNodeClass,
} from '../stxStyles';

export interface LazyComparePanelProps {
  compare: CompareRangeResult;
  layout: SegmentLayout;
  lazyOn: boolean;
}

function MiniTree({
  summary,
  layout,
}: {
  summary: RangeTraceSummary;
  layout: SegmentLayout;
}) {
  const snapshot = summary.tree;
  const last = summary.steps[summary.steps.length - 1];
  const visited = new Set(last?.roles.visited ?? []);
  const skipped = new Set(last?.roles.skipped ?? []);
  const changed = new Set(last?.roles.changed ?? []);
  const W = 26;
  const H = 16;
  const nodes: number[] = [];
  for (let id = 1; id <= 2 * snapshot.m - 1; id += 1) nodes.push(id);
  return (
    <svg
      className={STX_COMPARE_SVG_CLASS}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
    >
      <g transform={`translate(${layout.originX} ${layout.originY})`}>
        {nodes.slice(0, snapshot.m - 1).map((id) => {
          const from = layout.positions.get(id);
          return [id * 2, id * 2 + 1].map((childId) => {
            const to = layout.positions.get(childId);
            if (!from || !to) return null;
            return (
              <line
                key={`${id}:${childId}`}
                className={STX_MINI_EDGE_CLASS}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            );
          });
        })}
        {nodes.map((id) => {
          const position = layout.positions.get(id);
          if (!position) return null;
          const node = snapshot.nodes[id];
          return (
            <rect
              key={id}
              className={stxMiniNodeClass(
                visited.has(id),
                skipped.has(id),
                changed.has(id),
                node.lazy !== 0,
              )}
              x={position.x - W / 2}
              y={position.y - H / 2}
              width={W}
              height={H}
              rx="4"
            />
          );
        })}
      </g>
    </svg>
  );
}

export default function LazyComparePanel({ compare, layout, lazyOn }: LazyComparePanelProps) {
  const tt = useT('segmentTree');
  const off = compare.naive;
  const on = compare.lazy;
  return (
    <section
      className={STX_COMPARE_CARD_CLASS}
      aria-label={tt('visualizer.compareAria', { offVisits: off.visits, onVisits: on.visits })}
    >
      <h3 className={STX_COMPARE_TITLE_CLASS}>{tt('visualizer.compareTitle')}</h3>
      <p className={STX_COMPARE_NOTE_CLASS}>{tt('visualizer.compareNote')}</p>
      <div className={STX_COMPARE_GRID_CLASS}>
        <div className={!lazyOn ? STX_COMPARE_COL_ACTIVE_CLASS : STX_COMPARE_COL_CLASS}>
          <h4 className={STX_COMPARE_COL_TITLE_CLASS}>{tt('visualizer.compareOff')}</h4>
          <div className={STX_COMPARE_STAT_CLASS}>
            <span>
              <b className={STX_COMPARE_STAT_VALUE_CLASS}>{off.visits}</b>
              {' '}
              {tt('visualizer.compareVisits')}
            </span>
            <span>
              <b className={STX_COMPARE_STAT_VALUE_CLASS}>{off.changedCount}</b>
              {' '}
              {tt('visualizer.compareChanged')}
            </span>
          </div>
          <MiniTree summary={off} layout={layout} />
        </div>
        <div className={lazyOn ? STX_COMPARE_COL_ACTIVE_CLASS : STX_COMPARE_COL_CLASS}>
          <h4 className={STX_COMPARE_COL_TITLE_CLASS}>{tt('visualizer.compareOn')}</h4>
          <div className={STX_COMPARE_STAT_CLASS}>
            <span>
              <b className={STX_COMPARE_STAT_VALUE_CLASS}>{on.visits}</b>
              {' '}
              {tt('visualizer.compareVisits')}
            </span>
            <span>
              <b className={STX_COMPARE_STAT_VALUE_CLASS}>{on.changedCount}</b>
              {' '}
              {tt('visualizer.compareChanged')}
            </span>
            <span>
              <b className={STX_COMPARE_STAT_VALUE_CLASS}>{on.tagsPlaced}</b>
              {' '}
              {tt('visualizer.compareTags')}
            </span>
          </div>
          <MiniTree summary={on} layout={layout} />
        </div>
      </div>
    </section>
  );
}
