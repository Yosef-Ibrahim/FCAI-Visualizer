import { cn } from '@/lib/utils';
import { getProcColorIndex } from '../../features/scheduling/utils/procColor';
import {
  SCHED_CARD_CLASS,
  SCHED_CARD_HEAD_CLASS,
  SCHED_CARD_SUB_CLASS,
  SCHED_CARD_TITLE_CLASS,
  SCHED_GANTT_COL_CLASS,
  SCHED_GANTT_EMPTY_CLASS,
  SCHED_GANTT_META_CLASS,
  SCHED_GANTT_ORIGIN_CLASS,
  SCHED_GANTT_PARTIAL_FILL_CLASS,
  SCHED_GANTT_PID_CLASS,
  SCHED_GANTT_SCRUBBER_CLASS,
  SCHED_GANTT_SCROLL_CLASS,
  SCHED_GANTT_TICK_END_CLASS,
  SCHED_GANTT_TICK_LAST_CLASS,
  SCHED_GANTT_TICKS_CLASS,
  SCHED_GANTT_TRACK_CLASS,
  SCHED_SCRUBBER_HINT_CLASS,
  SCHED_SCRUBBER_INPUT_CLASS,
  SCHED_SPAN_BADGE_CLASS,
  schedGanttBlockClass,
  schedProcColorClass,
} from '../../features/scheduling/schedStyles';
import { useT } from '../../hooks/useT';

export interface GanttSegment {
  pid: string | null;
  start: number;
  end: number;
  queueLevel?: number | null;
}

export interface GanttChartViewProps {
  gantt?: GanttSegment[];
  fullGantt?: GanttSegment[];
  runningPid?: string | null;
  currentTime?: number;
  algoId?: string;
  stepIdx?: number;
  totalSteps?: number;
  selectedPid?: string | null;
  onSelectPid?: (pid: string | null) => void;
  onScrub?: (time: number) => void;
  className?: string;
}

export default function GanttChartView({
  gantt = [],
  fullGantt = [],
  runningPid = null,
  currentTime = 0,
  algoId = 'fcfs',
  stepIdx = 0,
  totalSteps = 1,
  selectedPid = null,
  onSelectPid,
  onScrub,
  className,
}: GanttChartViewProps) {
  const t = useT('scheduling');
  const showQueueBadge = algoId === 'mlq' || algoId === 'mlfq';

  const sourceGantt = fullGantt.length > 0 ? fullGantt : gantt;
  const fullEnd = sourceGantt.length > 0 ? sourceGantt[sourceGantt.length - 1].end : currentTime;
  const executedEnd = gantt.length > 0 ? gantt[gantt.length - 1].end : 0;

  return (
    <section className={cn(SCHED_CARD_CLASS, className)} aria-label={t('gantt.ariaLabel')}>
      <div className={SCHED_CARD_HEAD_CLASS}>
        <div>
          <h3 className={SCHED_CARD_TITLE_CLASS}>{t('gantt.title')}</h3>
          <p className={SCHED_CARD_SUB_CLASS}>{t('gantt.subtitle')}</p>
        </div>
        <div className="ltr-keep">
          <span className={SCHED_SPAN_BADGE_CLASS}>
            {t('gantt.progress', { current: Math.min(currentTime, fullEnd), total: fullEnd })}
          </span>
        </div>
      </div>

      {sourceGantt.length === 0 ? (
        <div className={`${SCHED_GANTT_EMPTY_CLASS} ltr-keep`}>
          <span className={SCHED_GANTT_ORIGIN_CLASS}>t = 0</span>
          <p>{t('gantt.empty')}</p>
        </div>
      ) : (
        <div className={`${SCHED_GANTT_SCROLL_CLASS} ltr-keep`}>
          <div className={SCHED_GANTT_TRACK_CLASS} role="list" aria-label={t('gantt.ariaLabel')}>
            {sourceGantt.map((seg, idx) => {
              const duration = Math.max(1, seg.end - seg.start);
              const isIdle = !seg.pid || String(seg.pid).toUpperCase() === 'IDLE';
              const colorIdx = isIdle ? 0 : getProcColorIndex(seg.pid);

              // Compare against executed progress so the full chart stays visible from t = 0
              // while executed slices illuminate vividly and upcoming slices stay softly outlined.
              const isExecuted = seg.end <= executedEnd && gantt.length > 0;
              const isPartial = !isExecuted && seg.start < executedEnd && executedEnd < seg.end;
              const isUpcoming = !isExecuted && !isPartial;
              const isLatestRunning = (
                !isIdle
                && !isUpcoming
                && runningPid === seg.pid
                && seg.end === currentTime
              );

              const prevEnd = idx > 0 ? sourceGantt[idx - 1].end : null;
              const showStartTick = idx === 0 || (prevEnd !== null && prevEnd !== seg.start);
              const isLast = idx === sourceGantt.length - 1;
              const minPx = Math.max(48, Math.min(130, duration * 15));
              const label = isIdle ? t('gantt.idleLabel') : seg.pid;
              const fillPct = isPartial
                ? Math.round(((executedEnd - seg.start) / duration) * 100)
                : 100;

              return (
                <div
                  key={`${seg.pid}-${seg.start}-${seg.end}-${idx}`}
                  role="listitem"
                  className={SCHED_GANTT_COL_CLASS}
                  style={{ flexGrow: duration, flexShrink: 0, flexBasis: `${minPx}px` }}
                >
                  <div
                    role={!isIdle && onSelectPid ? 'button' : undefined}
                    tabIndex={!isIdle && onSelectPid ? 0 : undefined}
                    aria-pressed={!isIdle && onSelectPid ? selectedPid === seg.pid : undefined}
                    className={[
                      schedGanttBlockClass({
                        idle: isIdle,
                        upcoming: isUpcoming,
                        running: isLatestRunning,
                        selected: !isIdle && selectedPid === seg.pid,
                        clickable: !isIdle && Boolean(onSelectPid),
                        first: idx === 0,
                        last: isLast,
                      }),
                      isIdle ? '' : schedProcColorClass(colorIdx),
                    ].filter(Boolean).join(' ')}
                    title={t('gantt.sliceTooltip', {
                      pid: label,
                      start: seg.start,
                      end: seg.end,
                      duration,
                    })}
                    onClick={!isIdle && onSelectPid ? () => onSelectPid(seg.pid) : undefined}
                    onKeyDown={!isIdle && onSelectPid
                      ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onSelectPid(seg.pid);
                        }
                      }
                      : undefined}
                  >
                    {isPartial && (
                      <span
                        className={SCHED_GANTT_PARTIAL_FILL_CLASS}
                        style={{ width: `${fillPct}%` }}
                        aria-hidden="true"
                      />
                    )}
                    <span className={SCHED_GANTT_PID_CLASS}>{label}</span>
                    <span className={SCHED_GANTT_META_CLASS}>
                      {showQueueBadge && !isIdle && seg.queueLevel !== null && seg.queueLevel !== undefined
                        ? `Q${seg.queueLevel} · ${duration}u`
                        : `${duration}u`}
                    </span>
                  </div>

                  <div className={SCHED_GANTT_TICKS_CLASS} aria-hidden="true">
                    {showStartTick && (
                      <span>{seg.start}</span>
                    )}
                    <span
                      className={isLast ? SCHED_GANTT_TICK_LAST_CLASS : SCHED_GANTT_TICK_END_CLASS}
                    >
                      {seg.end}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {typeof onScrub === 'function' && totalSteps > 1 && (
        <div className={SCHED_GANTT_SCRUBBER_CLASS}>
          <input
            type="range"
            className={SCHED_SCRUBBER_INPUT_CLASS}
            min={0}
            max={totalSteps - 1}
            value={stepIdx}
            aria-label={t('controls.playback')}
            onChange={(e) => onScrub(Number(e.target.value))}
          />
          <span className={`${SCHED_SCRUBBER_HINT_CLASS} ltr-keep`}>
            {t('controls.stepCounter', { current: stepIdx + 1, total: totalSteps })}
          </span>
        </div>
      )}
    </section>
  );
}
