import { useMemo } from 'react';
import { Award } from 'lucide-react';
import { cn } from '../../lib/utils';
import { compareSchedulersOnWorkload } from '../../features/scheduling/engine/index';
import { formatDisplayMetric } from '../../features/scheduling/utils/format';
import { useT } from '../../hooks/useT';
import {
  SCHED_EMPHASIS_CLASS,
  SCHED_EVAL_ALGO_BTN_CLASS,
  SCHED_EVAL_ALGO_CELL_CLASS,
  SCHED_EVAL_PANEL_CLASS,
  SCHED_EVAL_TAG_BEST_CLASS,
  SCHED_EVAL_TAG_CURRENT_CLASS,
  SCHED_EVAL_TEXT_CLASS,
  SCHED_NUM_CLASS,
  SCHED_TABLE_CLASS,
  SCHED_TABLE_SCROLL_CLASS,
  SCHED_TD_CLASS,
  SCHED_TH_CLASS,
} from '../../features/scheduling/schedStyles';

export interface DeterministicEvalPanelProps {
  processes?: Array<Record<string, unknown>>;
  quantum?: number;
  preemptive?: boolean;
  activeAlgoId?: string;
  onSelectAlgo?: (algoId: string) => void;
  compareFn?: typeof compareSchedulersOnWorkload;
}

export default function DeterministicEvalPanel({
  processes = [],
  quantum = 4,
  preemptive = false,
  activeAlgoId = 'fcfs',
  onSelectAlgo,
  compareFn = compareSchedulersOnWorkload,
}: DeterministicEvalPanelProps) {
  const t = useT('scheduling');

  const rows = useMemo(() => {
    if (!Array.isArray(processes) || processes.length === 0) return [];
    try {
      return compareFn(processes, { quantum, preemptive });
    } catch {
      return [];
    }
  }, [processes, quantum, preemptive, compareFn]);

  const minAvgWait = useMemo(() => {
    if (rows.length === 0) return null;
    const valid = rows
      .map((r) => Number(r.avgWaiting))
      .filter((n) => Number.isFinite(n));
    return valid.length > 0 ? Math.min(...valid) : null;
  }, [rows]);

  const prioModeLabel = preemptive ? t('controls.preemptive') : t('controls.nonPreemptive');

  return (
    <div className={SCHED_EVAL_PANEL_CLASS}>
      <div>
        <h3>{t('eval.title')}</h3>
        <p className={SCHED_EVAL_TEXT_CLASS}>{t('eval.subtitle')}</p>
      </div>

      <div className={SCHED_TABLE_SCROLL_CLASS}>
        <table className={SCHED_TABLE_CLASS}>
          <thead>
            <tr>
              <th scope="col" className={SCHED_TH_CLASS}>{t('eval.algorithm')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('eval.avgWaiting')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('eval.avgTurnaround')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('eval.avgResponse')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('eval.cpuUtil')}</th>
              <th scope="col" className={cn(SCHED_TH_CLASS, SCHED_NUM_CLASS)}>{t('eval.switches')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isBest = (
                minAvgWait !== null
                && Number.isFinite(Number(row.avgWaiting))
                && Math.abs(Number(row.avgWaiting) - minAvgWait) < 1e-6
              );
              const isCurrent = row.id === activeAlgoId;
              const algoName = t(`algos.${row.id}.name`, { defaultValue: row.id });

              return (
                <tr key={row.id}>
                  <td className={SCHED_TD_CLASS}>
                    <div className={SCHED_EVAL_ALGO_CELL_CLASS}>
                      {onSelectAlgo ? (
                        <button
                          type="button"
                          className={SCHED_EVAL_ALGO_BTN_CLASS}
                          onClick={() => onSelectAlgo(row.id)}
                          aria-label={t('eval.switchAria', { name: algoName })}
                        >
                          {algoName}
                        </button>
                      ) : (
                        <strong>{algoName}</strong>
                      )}
                      {isCurrent && (
                        <span className={SCHED_EVAL_TAG_CURRENT_CLASS}>
                          {t('eval.activeTag')}
                        </span>
                      )}
                      {isBest && (
                        <span className={SCHED_EVAL_TAG_BEST_CLASS}>
                          <Award size={11} aria-hidden="true" />
                          {t('eval.lowestWait')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep', isBest ? SCHED_EMPHASIS_CLASS : '')}>
                    {formatDisplayMetric(row.avgWaiting)}
                  </td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(row.avgTurnaround)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(row.avgResponse)}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(row.cpuUtilization, '%')}</td>
                  <td className={cn(SCHED_TD_CLASS, SCHED_NUM_CLASS, 'ltr-keep')}>{formatDisplayMetric(row.contextSwitches)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className={SCHED_EVAL_TEXT_CLASS}>
        {t('eval.settingsNote', { quantum, mode: prioModeLabel })}
      </p>
    </div>
  );
}
