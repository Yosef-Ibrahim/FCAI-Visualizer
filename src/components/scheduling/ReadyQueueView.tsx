import { Cpu, ArrowDown } from 'lucide-react';
import { getProcColorIndex } from '../../features/scheduling/utils/procColor';
import { useT } from '../../hooks/useT';

export interface ReadyQueueLane {
  level: number;
  label?: string;
  policy?: string;
  pids: string[];
}

export interface ReadyQueueProcess {
  pid: string;
  remaining?: number;
  priority?: number;
  burst?: number;
  [key: string]: unknown;
}

export interface ReadyQueueViewProps {
  readyQueues?: ReadyQueueLane[];
  runningPid?: string | null;
  activeQueueLevel?: number | null;
  processes?: ReadyQueueProcess[];
  algoId?: string;
  phase?: string;
  selectedPid?: string | null;
  onSelectPid?: (pid: string | null) => void;
}

export default function ReadyQueueView({
  readyQueues = [],
  runningPid = null,
  activeQueueLevel = null,
  processes = [],
  algoId = 'fcfs',
  phase = 'init',
  selectedPid = null,
  onSelectPid,
}: ReadyQueueViewProps) {
  const t = useT('scheduling');
  const procByPid = Object.fromEntries(processes.map((p) => [p.pid, p]));
  const runningProc = runningPid ? procByPid[runningPid] : null;
  const showPriority = algoId === 'priority';
  const isMultiQueue = algoId === 'mlq' || algoId === 'mlfq';

  const normalizedQueues = readyQueues.length > 0
    ? readyQueues
    : [{ level: 0, label: t('queues.readyQueue'), policy: '', pids: [] }];

  return (
    <section className="sched-queues-section" aria-label={t('queues.title')}>
      <div className="sched-section-head">
        <h3 className="sched-section-title">{t('queues.title')}</h3>
        {algoId === 'mlfq' && (
          <span className="sched-demotion-hint">{t('queues.demotionHint')}</span>
        )}
      </div>

      <div className="sched-queues-layout ltr-keep">
        {/* Active CPU slot */}
        <div className={`sched-cpu-box${runningPid ? ' is-busy' : ''}${phase === 'idle' ? ' is-idle' : ''}`}>
          <div className="sched-cpu-head">
            <span className="sched-cpu-label">
              <Cpu size={14} aria-hidden="true" />
              {t('queues.cpuSlot')}
            </span>
            {isMultiQueue && runningPid && activeQueueLevel !== null && activeQueueLevel !== undefined && (
              <span className="sched-cpu-qtag">Q{activeQueueLevel}</span>
            )}
          </div>

          {runningPid ? (
            <button
              type="button"
              aria-pressed={selectedPid === runningPid}
              className={[
                'sched-pid-chip',
                'sched-pid-chip--cpu',
                'sched-pid-chip--button',
                `sched-proc-c${getProcColorIndex(runningPid)}`,
                selectedPid === runningPid ? 'is-selected' : '',
              ].filter(Boolean).join(' ')}
              onClick={onSelectPid ? () => onSelectPid(runningPid) : undefined}
            >
              <span className="sched-pid-dot" aria-hidden="true" />
              <strong>{runningPid}</strong>
              {runningProc && (
                <span className="sched-pid-sub">
                  {t('queues.remainingTag', { remaining: runningProc.remaining })}
                  {showPriority ? ` · ${t('queues.priorityTag', { priority: runningProc.priority })}` : ''}
                </span>
              )}
            </button>
          ) : (
            <div className="sched-cpu-empty">
              {phase === 'idle' ? t('queues.cpuIdle') : t('queues.cpuWaiting')}
            </div>
          )}
        </div>

        {/* Ready Queue lane(s) */}
        <div className="sched-queue-lanes">
          {normalizedQueues.map((q, idx) => {
            const isActiveLane = isMultiQueue && activeQueueLevel === q.level;
            const pids = Array.isArray(q.pids) ? q.pids : [];
            return (
              <div key={`${q.level}-${q.label}-${idx}`} className="sched-queue-lane-wrap">
                <div className={`sched-queue-lane${isActiveLane ? ' is-active' : ''}`}>
                  <div className="sched-queue-lane-head">
                    <span className="sched-queue-lane-label">{q.label || t('queues.readyQueue')}</span>
                    <div className="sched-queue-lane-tags">
                      {q.policy && <span className="sched-queue-policy">{q.policy}</span>}
                      {isActiveLane && (
                        <span className="sched-queue-active-tag">{t('queues.activeQueueBadge')}</span>
                      )}
                    </div>
                  </div>

                  <div className="sched-queue-chips">
                    {pids.length === 0 ? (
                      <span className="sched-queue-empty">{t('queues.emptyQueue')}</span>
                    ) : (
                      pids.map((pid, pIdx) => {
                        const proc = procByPid[pid];
                        return (
                          <button
                            type="button"
                            key={`${pid}-${pIdx}`}
                            aria-pressed={selectedPid === pid}
                            className={[
                              'sched-pid-chip',
                              'sched-pid-chip--button',
                              `sched-proc-c${getProcColorIndex(pid)}`,
                              selectedPid === pid ? 'is-selected' : '',
                            ].filter(Boolean).join(' ')}
                            onClick={onSelectPid ? () => onSelectPid(pid) : undefined}
                          >
                            <span className="sched-pid-dot" aria-hidden="true" />
                            <strong>{pid}</strong>
                            {proc && (
                              <span className="sched-pid-sub">
                                {showPriority
                                  ? `${t('queues.priorityTag', { priority: proc.priority })} · ${proc.remaining}u`
                                  : `${proc.remaining}u`}
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {algoId === 'mlfq' && idx < normalizedQueues.length - 1 && (
                  <div className="sched-demote-connector" aria-hidden="true">
                    <ArrowDown size={13} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
