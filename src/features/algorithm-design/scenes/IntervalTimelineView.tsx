import { useT } from '@/hooks/useT';
import {
  GANTT_AXIS_CLASS,
  GANTT_AXIS_TICKS_CLASS,
  GANTT_BAR_TEXT_CLASS,
  GANTT_CLASS,
  GANTT_CURSOR_CLASS,
  GANTT_LABEL_CLASS,
  GANTT_NAME_CLASS,
  GANTT_RANGE_CLASS,
  GANTT_ROWS_CLASS,
  GANTT_ROW_ACTIVE_CLASS,
  GANTT_ROW_CLASS,
  GANTT_SCROLL_CLASS,
  GANTT_TRACK_CLASS,
  GREEDY_HEAD_CLASS,
  GREEDY_HEAD_TITLE_CLASS,
  GREEDY_LEGEND_CLASS,
  GREEDY_LEGEND_ITEM_CLASS,
  GREEDY_VIEW_CLASS,
  ganttBarClass,
  greedyDotClass,
  statusPillClass,
} from '../adxStyles';

interface ActivityGreedyState {
  kind?: string;
  items?: Array<{ name: string; start: number; end: number; originalIndex?: number }>;
  activeIndex?: number | null;
  accepted?: number[];
  rejected?: number[];
  metrics?: { minTime?: number; maxTime?: number; lastEnd?: number | null };
}

export default function IntervalTimelineView({ greedy }: { greedy?: ActivityGreedyState | null }) {
  const t = useT('greedy');
  if (!greedy || greedy.kind !== 'activity') return null;

  const { items = [], activeIndex, accepted = [], rejected = [], metrics = {} } = greedy;
  const acceptedSet = new Set(accepted);
  const rejectedSet = new Set(rejected);
  const minTime = metrics.minTime ?? 0;
  const maxTime = metrics.maxTime ?? 10;
  const span = Math.max(1, maxTime - minTime);

  const tickCount = Math.min(10, Math.max(2, Math.round(span)));
  const ticks = Array.from({ length: tickCount + 1 }, (_, idx) => {
    const val = minTime + (span * idx) / tickCount;
    return Math.round(val * 10) / 10;
  });

  const lastEndPct = metrics.lastEnd !== null && metrics.lastEnd !== undefined
    ? ((metrics.lastEnd - minTime) / span) * 100
    : null;

  return (
    <div className={GREEDY_VIEW_CLASS}>
      <div className={GREEDY_HEAD_CLASS}>
        <h3 className={GREEDY_HEAD_TITLE_CLASS}>{t('views.activity.title')}</h3>
        <div className={GREEDY_LEGEND_CLASS}>
          <span className={GREEDY_LEGEND_ITEM_CLASS}>
            <span className={greedyDotClass('accepted')} aria-hidden="true" />
            {t('views.activity.accepted')}
          </span>
          <span className={GREEDY_LEGEND_ITEM_CLASS}>
            <span className={greedyDotClass('rejected')} aria-hidden="true" />
            {t('views.activity.rejected')}
          </span>
          <span className={GREEDY_LEGEND_ITEM_CLASS}>
            <span className={greedyDotClass('active')} aria-hidden="true" />
            {t('views.activity.active')}
          </span>
        </div>
      </div>

      <div className={`${GANTT_SCROLL_CLASS} ltr-keep`} dir="ltr">
        <div className={GANTT_CLASS}>
          <div className={GANTT_ROWS_CLASS}>
            {items.map((act, idx) => {
              const leftPct = ((act.start - minTime) / span) * 100;
              const widthPct = Math.max(4, ((act.end - act.start) / span) * 100);
              const isAccepted = acceptedSet.has(idx);
              const isRejected = rejectedSet.has(idx);
              const isActive = idx === activeIndex;

              let state = 'pending';
              let statusLabel = t('views.activity.statusPending');
              if (isAccepted) {
                state = 'accepted';
                statusLabel = t('views.activity.statusAccepted');
              } else if (isRejected) {
                state = 'rejected';
                statusLabel = t('views.activity.statusRejected');
              } else if (isActive) {
                state = 'active';
                statusLabel = t('views.activity.statusActive');
              }

              return (
                <div
                  key={`${act.name}-${act.originalIndex}`}
                  className={isActive ? GANTT_ROW_ACTIVE_CLASS : GANTT_ROW_CLASS}
                >
                  <div className={GANTT_LABEL_CLASS}>
                    <span className={GANTT_NAME_CLASS}>{act.name}</span>
                    <span className={GANTT_RANGE_CLASS}>[{act.start}, {act.end}]</span>
                  </div>

                  <div className={GANTT_TRACK_CLASS}>
                    {lastEndPct !== null && (
                      <div
                        className={GANTT_CURSOR_CLASS}
                        style={{ left: `${lastEndPct}%` }}
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className={ganttBarClass(state as 'active' | 'pending' | 'accepted' | 'rejected')}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      title={`${act.name}: [${act.start}, ${act.end}] — ${statusLabel}`}
                    >
                      <span className={GANTT_BAR_TEXT_CLASS}>{act.name}</span>
                    </div>
                  </div>

                  <span className={statusPillClass(state as 'active' | 'pending' | 'accepted' | 'rejected' | 'partial')}>
                    {statusLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className={GANTT_AXIS_CLASS} aria-hidden="true">
            <div />
            <div className={GANTT_AXIS_TICKS_CLASS}>
              {ticks.map((val, idx) => (
                <span key={`${val}-${idx}`}>{val}</span>
              ))}
            </div>
            <div />
          </div>
        </div>
      </div>
    </div>
  );
}
