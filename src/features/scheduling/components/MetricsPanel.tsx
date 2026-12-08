// @ts-check

import { formatDisplayMetric } from '../utils/format';
import { useT } from '../../../hooks/useT';
import type { SchedPayload, SchedulingMetrics } from '../engine/index';
import {
  SCHED_METRIC_LABEL_CLASS,
  SCHED_METRIC_VALUE_ACCENT_CLASS,
  SCHED_METRIC_VALUE_CLASS,
  SCHED_METRIC_VALUE_GOOD_CLASS,
  SCHED_TELEMETRY_CLASS,
  schedMetricClass,
} from '../schedStyles';

export interface MetricsPanelProps {
  sched: SchedPayload | null;
  metrics: SchedulingMetrics;
  phase: string;
}

/**
 * Compact telemetry strip: clock, CPU owner and the running averages.
 */
export default function MetricsPanel({ sched, metrics, phase }: MetricsPanelProps) {
  const t = useT('scheduling');

  return (
    <div className={SCHED_TELEMETRY_CLASS} aria-label={t('title')}>
      <div className={schedMetricClass(1)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.clock')}</span>
        <strong className={`${SCHED_METRIC_VALUE_CLASS} ltr-keep`}>t = {sched?.time ?? 0}</strong>
      </div>
      <div className={schedMetricClass(2)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.cpu')}</span>
        <strong className={`${sched?.runningPid ? SCHED_METRIC_VALUE_ACCENT_CLASS : SCHED_METRIC_VALUE_CLASS} ltr-keep`}>
          {sched?.runningPid ?? (phase === 'idle' ? t('telemetry.idle') : t('telemetry.none'))}
        </strong>
      </div>
      <div className={schedMetricClass(3)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.avgWaiting')}</span>
        <strong className={`${SCHED_METRIC_VALUE_GOOD_CLASS} ltr-keep`}>
          {formatDisplayMetric(metrics.avgWaiting)}
        </strong>
      </div>
      <div className={schedMetricClass(4)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.avgTurnaround')}</span>
        <strong className={`${SCHED_METRIC_VALUE_CLASS} ltr-keep`}>
          {formatDisplayMetric(metrics.avgTurnaround)}
        </strong>
      </div>
      <div className={schedMetricClass(5)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.avgResponse')}</span>
        <strong className={`${SCHED_METRIC_VALUE_CLASS} ltr-keep`}>
          {formatDisplayMetric(metrics.avgResponse)}
        </strong>
      </div>
      <div className={schedMetricClass(6)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.cpuUtil')}</span>
        <strong className={`${SCHED_METRIC_VALUE_CLASS} ltr-keep`}>
          {formatDisplayMetric(metrics.cpuUtilization, '%')}
        </strong>
      </div>
      <div className={schedMetricClass(7)}>
        <span className={SCHED_METRIC_LABEL_CLASS}>{t('telemetry.contextSwitches')}</span>
        <strong className={`${SCHED_METRIC_VALUE_CLASS} ltr-keep`}>{metrics.contextSwitches}</strong>
      </div>
    </div>
  );
}
