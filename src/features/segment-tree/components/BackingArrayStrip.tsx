import { formatMetricValue, metricOf } from '../engine/segmentTree';
import type { SegmentMode, SegmentRoles, SegmentSnapshot, SegmentStep } from '../engine/segmentTree';
import { useT } from '../../../hooks/useT';
import {
  STX_ARRAY_CARD_CLASS,
  STX_ARRAY_HEAD_CLASS,
  STX_ARRAY_META_CLASS,
  STX_ARRAY_SCROLL_CLASS,
  STX_ARRAY_TITLE_CLASS,
  STX_CELL_INDEX_CLASS,
  STX_CELL_PAD_CLASS,
  STX_CELL_TAG_CLASS,
  STX_CELL_VALUE_CLASS,
  stxCellClass,
} from '../stxStyles';

const EMPTY_ROLES: SegmentRoles = {
  path: [],
  current: null,
  visited: [],
  skipped: [],
  covered: [],
  partial: [],
  changed: [],
  pushed: null,
  tagged: null,
  target: null,
};

export interface BackingArrayStripProps {
  snapshot: SegmentSnapshot;
  step: SegmentStep | null;
  mode: SegmentMode;
}

export default function BackingArrayStrip({ snapshot, step, mode }: BackingArrayStripProps) {
  const tt = useT('segmentTree');
  const roles = step?.roles ?? EMPTY_ROLES;
  const ids: number[] = [];
  for (let id = 1; id <= 2 * snapshot.m - 1; id += 1) {
    if (snapshot.nodes[id]?.built) ids.push(id);
  }
  const paddingLabel = snapshot.m > snapshot.n
    ? tt('visualizer.paddingRange', { from: snapshot.n, to: snapshot.m - 1 })
    : tt('visualizer.paddingNone');
  const meta = tt('visualizer.arrayCapacity', {
    capacity: snapshot.capacity,
    used: 2 * snapshot.m - 1,
    padding: paddingLabel,
  });

  return (
    <div className={STX_ARRAY_CARD_CLASS}>
      <div className={STX_ARRAY_HEAD_CLASS}>
        <h3 className={STX_ARRAY_TITLE_CLASS}>{tt('visualizer.arrayHeading')}</h3>
        <span className={STX_ARRAY_META_CLASS}>{meta}</span>
      </div>
      <div className={STX_ARRAY_SCROLL_CLASS} role="list" aria-label={tt('visualizer.arrayAria')}>
        {ids.length === 0 && (
          <span className={STX_ARRAY_META_CLASS}>{tt('visualizer.arrayPending')}</span>
        )}
        {ids.map((id) => {
          const node = snapshot.nodes[id];
          const value = formatMetricValue(mode, metricOf(mode, node));
          const lazyNote = node.lazy !== 0 ? tt('visualizer.lazyCell', { tag: node.lazy }) : '';
          const label = tt('visualizer.cellLabel', {
            id,
            lo: node.l,
            hi: node.r,
            value,
            lazy: lazyNote,
          });
          return (
            <div
              key={id}
              role="listitem"
              aria-label={label}
              title={label}
              className={stxCellClass(roles, id, node.lazy !== 0)}
            >
              <span className={STX_CELL_INDEX_CLASS}>{id}</span>
              <span className={STX_CELL_VALUE_CLASS}>{value}</span>
              {node.lazy !== 0 ? (
                <span className={STX_CELL_TAG_CLASS}>{`+${node.lazy}`}</span>
              ) : node.padding ? (
                <span className={STX_CELL_PAD_CLASS}>{tt('visualizer.paddingShort')}</span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
