import { cn } from '../../lib/utils';
import { formatDisplayMetric } from '../../features/scheduling/utils/format';
import { getProcColorIndex } from '../../features/scheduling/utils/procColor';
import { useT } from '../../hooks/useT';
import {
  SCHED_CARD_CLASS,
  SCHED_CARD_HEAD_CLASS,
  SCHED_CARD_TITLE_CLASS,
  SCHED_EMPHASIS_CLASS,
  SCHED_NUM_CLASS,
  SCHED_PID_DOT_CLASS,
  SCHED_TABLE_CLASS,
  SCHED_TABLE_PID_BUTTON_CLASS,
  SCHED_TABLE_PID_CLASS,
  SCHED_TABLE_SCROLL_CLASS,
  SCHED_TD_CLASS,
  SCHED_TFOOT_CELL_CLASS,
  SCHED_TFOOT_LABEL_CLASS,
  SCHED_TH_CLASS,
  schedProcColorClass,
  schedStatePillClass,
  schedTraceRowClass,
} from '../../features/scheduling/schedStyles';

function normalizeState(rawState: unknown): 'new' | 'ready' | 'running' | 'done' {
  const s = String(rawState ?? 'new').toLowerCase();
  if (s === 'completed' || s === 'finished') return 'done';
  if (s === 'running' || s === 'ready' || s === 'done' || s === 'new') return s;
  return 'new';
}

export interface ProcessTraceRow {
  pid: string;
  state?: string;
  arrival?: number;
  burst?: number;
  priority?: number;
  queue?: number | null;
  remaining?: number;
  startTime?: number | null;
  finishTime?: number | null;
  turnaround?: number | null;
  waiting?: number | null;
  response?: number | null;
}

export interface ProcessTraceMetrics {
  avgTurnaround?: number | null;
  avgWaiting?: number | null;
  avgResponse?: number | null;
}

export interface ProcessTraceTableProps {
  processes?: ProcessTraceRow[];
  highlightPid?: string | null;
  runningPid?: string | null;
  metrics?: ProcessTraceMetrics | null;
  algoId?: string;
  selectedPid?: string | null;
  onSelectPid?: (pid: string | null) => void;
}

export default function ProcessTraceTable({
  processes = [],
  highlightPid = null,
  runningPid = null,
  metrics = null,
  algoId = 'fcfs',
  selectedPid = null,
  onSelectPid,
}: ProcessTraceTableProps) {
  const t = useT('scheduling');
  const showPriority = algoId === 'priority';
  const showQueue = algoId === 'mlq' || algoId === 'mlfq';

  const hasCompleted = processes.some((p) => normalizeState(p.state) === 'done');
  const leadingColsCount = 3 + (showPriority ? 1 : 0) + (showQueue ? 1 : 0) + 3;

  return (
    <section className={SCHED_CARD_CLASS} aria-label={t('table.title')}>
      <div className={SCHED_CARD_HEAD_CLASS}>
        <h3 className={SCHED_CARD_TITLE_CLASS}>{t('table.title')}</h3>
      </div>

      <div className={SCHED_TABLE_SCROLL_CLASS}>
        <table className={SCHED_TABLE_CLASS}>
          <thead>
            <tr>
              <th scope="col" className={SCHED_TH_CLASS}>{t('table.pid')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.arrival')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.burst')}</th>
              {showPriority && <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.priority')}</th>}
              {showQueue && <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.queue')}</th>}
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.remaining')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.start')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.finish')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.turnaround')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.waiting')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('table.response')}</th>
              <th scope="col" className={SCHED_TH_CLASS}>{t('table.state')}</th>
            </tr>
          </thead>

          <tbody>
            {processes.map((proc) => {
              const stateKey = normalizeState(proc.state);
              const isHighlighted = proc.pid === highlightPid || proc.pid === runningPid;
              const colorIdx = getProcColorIndex(proc.pid);

              const isSelected = proc.pid === selectedPid;

              return (
                <tr
                  key={proc.pid}
                  className={schedTraceRowClass(isHighlighted, isSelected) || undefined}
                >
                  <td className={SCHED_TD_CLASS}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      className={cn(SCHED_TABLE_PID_CLASS, SCHED_TABLE_PID_BUTTON_CLASS, 'ltr-keep', schedProcColorClass(colorIdx))}
                      onClick={onSelectPid ? () => onSelectPid(proc.pid) : undefined}
                      onFocus={onSelectPid ? () => { if (!isSelected) onSelectPid(proc.pid); } : undefined}
                    >
                      <span className={SCHED_PID_DOT_CLASS} aria-hidden="true" />
                      <strong>{proc.pid}</strong>
                    </button>
                  </td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.arrival)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.burst)}</td>
                  {showPriority && (
                    <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.priority)}</td>
                  )}
                  {showQueue && (
                    <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>
                      {proc.queue !== null && proc.queue !== undefined ? `Q${proc.queue}` : '—'}
                    </td>
                  )}
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.remaining)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.startTime)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.finishTime)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.turnaround)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.waiting)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(proc.response)}</td>
                  <td className={SCHED_TD_CLASS}>
                    <span className={schedStatePillClass(stateKey)}>
                      {t(`table.states.${stateKey}`)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>

          {metrics && hasCompleted && (
            <tfoot>
              <tr>
                <th
                  scope="row"
                  colSpan={leadingColsCount}
                  className={cn(SCHED_TH_CLASS, SCHED_TFOOT_CELL_CLASS, SCHED_TFOOT_LABEL_CLASS)}
                >
                  {t('table.averages')}
                </th>
                <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(metrics.avgTurnaround)}</td>
                <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep', SCHED_EMPHASIS_CLASS)}>{formatDisplayMetric(metrics.avgWaiting)}</td>
                <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(metrics.avgResponse)}</td>
                <td className={SCHED_TD_CLASS} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
}
