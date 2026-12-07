import { formatDisplayMetric } from '../../features/scheduling/utils/format';
import { getProcColorIndex } from '../../features/scheduling/utils/procColor';
import { useT } from '../../hooks/useT';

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
    <section className="sched-table-section" aria-label={t('table.title')}>
      <div className="sched-section-head">
        <h3 className="sched-section-title">{t('table.title')}</h3>
      </div>

      <div className="sched-table-scroll">
        <table className="sched-trace-table">
          <thead>
            <tr>
              <th scope="col">{t('table.pid')}</th>
              <th scope="col" className="is-num">{t('table.arrival')}</th>
              <th scope="col" className="is-num">{t('table.burst')}</th>
              {showPriority && <th scope="col" className="is-num">{t('table.priority')}</th>}
              {showQueue && <th scope="col" className="is-num">{t('table.queue')}</th>}
              <th scope="col" className="is-num">{t('table.remaining')}</th>
              <th scope="col" className="is-num">{t('table.start')}</th>
              <th scope="col" className="is-num">{t('table.finish')}</th>
              <th scope="col" className="is-num">{t('table.turnaround')}</th>
              <th scope="col" className="is-num">{t('table.waiting')}</th>
              <th scope="col" className="is-num">{t('table.response')}</th>
              <th scope="col">{t('table.state')}</th>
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
                  className={[
                    isHighlighted ? 'is-row-active' : '',
                    isSelected ? 'is-row-selected' : '',
                  ].filter(Boolean).join(' ') || undefined}
                >
                  <td>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      className={`sched-table-pid sched-table-pid--button ltr-keep sched-proc-c${colorIdx}`}
                      onClick={onSelectPid ? () => onSelectPid(proc.pid) : undefined}
                      onFocus={onSelectPid ? () => { if (!isSelected) onSelectPid(proc.pid); } : undefined}
                    >
                      <span className="sched-pid-dot" aria-hidden="true" />
                      <strong>{proc.pid}</strong>
                    </button>
                  </td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.arrival)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.burst)}</td>
                  {showPriority && (
                    <td className="is-num ltr-keep">{formatDisplayMetric(proc.priority)}</td>
                  )}
                  {showQueue && (
                    <td className="is-num ltr-keep">
                      {proc.queue !== null && proc.queue !== undefined ? `Q${proc.queue}` : '—'}
                    </td>
                  )}
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.remaining)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.startTime)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.finishTime)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.turnaround)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.waiting)}</td>
                  <td className="is-num ltr-keep">{formatDisplayMetric(proc.response)}</td>
                  <td>
                    <span className={`sched-state-pill sched-state-pill--${stateKey}`}>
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
                <th scope="row" colSpan={leadingColsCount} className="sched-tfoot-label">
                  {t('table.averages')}
                </th>
                <td className="is-num ltr-keep">{formatDisplayMetric(metrics.avgTurnaround)}</td>
                <td className="is-num ltr-keep is-emphasis">{formatDisplayMetric(metrics.avgWaiting)}</td>
                <td className="is-num ltr-keep">{formatDisplayMetric(metrics.avgResponse)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
}
