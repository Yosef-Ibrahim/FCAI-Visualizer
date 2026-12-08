import { Cpu, ArrowDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getProcColorIndex } from '../../features/scheduling/utils/procColor';
import { useT } from '../../hooks/useT';
import {
  SCHED_CARD_CLASS,
  SCHED_CARD_HEAD_CLASS,
  SCHED_CARD_TITLE_CLASS,
  SCHED_CPU_EMPTY_CLASS,
  SCHED_CPU_HEAD_CLASS,
  SCHED_CPU_LABEL_CLASS,
  SCHED_CPU_QTAG_CLASS,
  SCHED_DEMOTE_CONNECTOR_CLASS,
  SCHED_DEMOTION_HINT_CLASS,
  SCHED_PID_DOT_CLASS,
  SCHED_PID_SUB_CLASS,
  SCHED_QUEUES_LAYOUT_CLASS,
  SCHED_QUEUE_ACTIVE_TAG_CLASS,
  SCHED_QUEUE_CHIPS_CLASS,
  SCHED_QUEUE_EMPTY_CLASS,
  SCHED_QUEUE_LANE_HEAD_CLASS,
  SCHED_QUEUE_LANE_LABEL_CLASS,
  SCHED_QUEUE_LANE_TAGS_CLASS,
  SCHED_QUEUE_LANES_CLASS,
  SCHED_QUEUE_POLICY_CLASS,
  schedCpuBoxClass,
  schedPidChipClass,
  schedQueueLaneClass,
} from '../../features/scheduling/schedStyles';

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
  className?: string;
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
  className,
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
    <section className={cn(SCHED_CARD_CLASS, className)} aria-label={t('queues.title')}>
      <div className={SCHED_CARD_HEAD_CLASS}>
        <h3 className={SCHED_CARD_TITLE_CLASS}>{t('queues.title')}</h3>
        {algoId === 'mlfq' && (
          <span className={SCHED_DEMOTION_HINT_CLASS}>{t('queues.demotionHint')}</span>
        )}
      </div>

      <div className={cn(SCHED_QUEUES_LAYOUT_CLASS, 'ltr-keep')}>
        {/* Active CPU slot */}
        <div className={schedCpuBoxClass(Boolean(runningPid))}>
          <div className={SCHED_CPU_HEAD_CLASS}>
            <span className={SCHED_CPU_LABEL_CLASS}>
              <Cpu size={14} aria-hidden="true" />
              {t('queues.cpuSlot')}
            </span>
            {isMultiQueue && runningPid && activeQueueLevel !== null && activeQueueLevel !== undefined && (
              <span className={SCHED_CPU_QTAG_CLASS}>Q{activeQueueLevel}</span>
            )}
          </div>

          {runningPid ? (
            <button
              type="button"
              aria-pressed={selectedPid === runningPid}
              className={schedPidChipClass({
                procIndex: getProcColorIndex(runningPid),
                selected: selectedPid === runningPid,
                button: true,
              })}
              onClick={onSelectPid ? () => onSelectPid(runningPid) : undefined}
            >
              <span className={SCHED_PID_DOT_CLASS} aria-hidden="true" />
              <strong>{runningPid}</strong>
              {runningProc && (
                <span className={SCHED_PID_SUB_CLASS}>
                  {t('queues.remainingTag', { remaining: runningProc.remaining })}
                  {showPriority ? ` · ${t('queues.priorityTag', { priority: runningProc.priority })}` : ''}
                </span>
              )}
            </button>
          ) : (
            <div className={SCHED_CPU_EMPTY_CLASS}>
              {phase === 'idle' ? t('queues.cpuIdle') : t('queues.cpuWaiting')}
            </div>
          )}
        </div>

        {/* Ready Queue lane(s) */}
        <div className={SCHED_QUEUE_LANES_CLASS}>
          {normalizedQueues.map((q, idx) => {
            const isActiveLane = isMultiQueue && activeQueueLevel === q.level;
            const pids = Array.isArray(q.pids) ? q.pids : [];
            return (
              <div key={`${q.level}-${q.label}-${idx}`}>
                <div className={schedQueueLaneClass(isActiveLane)}>
                  <div className={SCHED_QUEUE_LANE_HEAD_CLASS}>
                    <span className={SCHED_QUEUE_LANE_LABEL_CLASS}>{q.label || t('queues.readyQueue')}</span>
                    <div className={SCHED_QUEUE_LANE_TAGS_CLASS}>
                      {q.policy && <span className={SCHED_QUEUE_POLICY_CLASS}>{q.policy}</span>}
                      {isActiveLane && (
                        <span className={SCHED_QUEUE_ACTIVE_TAG_CLASS}>{t('queues.activeQueueBadge')}</span>
                      )}
                    </div>
                  </div>

                  <div className={SCHED_QUEUE_CHIPS_CLASS}>
                    {pids.length === 0 ? (
                      <span className={SCHED_QUEUE_EMPTY_CLASS}>{t('queues.emptyQueue')}</span>
                    ) : (
                      pids.map((pid, pIdx) => {
                        const proc = procByPid[pid];
                        return (
                          <button
                            type="button"
                            key={`${pid}-${pIdx}`}
                            aria-pressed={selectedPid === pid}
                            className={schedPidChipClass({
                              procIndex: getProcColorIndex(pid),
                              selected: selectedPid === pid,
                              button: true,
                            })}
                            onClick={onSelectPid ? () => onSelectPid(pid) : undefined}
                          >
                            <span className={SCHED_PID_DOT_CLASS} aria-hidden="true" />
                            <strong>{pid}</strong>
                            {proc && (
                              <span className={SCHED_PID_SUB_CLASS}>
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
                  <div className={SCHED_DEMOTE_CONNECTOR_CLASS} aria-hidden="true">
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
