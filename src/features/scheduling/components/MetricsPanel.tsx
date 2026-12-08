// @ts-check

import { formatDisplayMetric } from '../utils/format';
import { useT } from '../../../hooks/useT';
import type { SchedPayload, SchedulingMetrics } from '../engine/index';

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
    <div className="sched-telemetry-bar" aria-label={t('title')}>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.clock')}</span>
        <strong className="sched-metric-value ltr-keep">t = {sched?.time ?? 0}</strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.cpu')}</span>
        <strong className={`sched-metric-value ltr-keep${sched?.runningPid ? ' is-accent' : ''}`}>
          {sched?.runningPid ?? (phase === 'idle' ? t('telemetry.idle') : t('telemetry.none'))}
        </strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.avgWaiting')}</span>
        <strong className="sched-metric-value is-good ltr-keep">
          {formatDisplayMetric(metrics.avgWaiting)}
        </strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.avgTurnaround')}</span>
        <strong className="sched-metric-value ltr-keep">
          {formatDisplayMetric(metrics.avgTurnaround)}
        </strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.avgResponse')}</span>
        <strong className="sched-metric-value ltr-keep">
          {formatDisplayMetric(metrics.avgResponse)}
        </strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.cpuUtil')}</span>
        <strong className="sched-metric-value ltr-keep">
          {formatDisplayMetric(metrics.cpuUtilization, '%')}
        </strong>
      </div>
      <div className="sched-metric">
        <span className="sched-metric-label">{t('telemetry.contextSwitches')}</span>
        <strong className="sched-metric-value ltr-keep">{metrics.contextSwitches}</strong>
      </div>
    </div>
  );
}
