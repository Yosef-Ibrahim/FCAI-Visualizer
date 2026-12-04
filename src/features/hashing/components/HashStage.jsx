// @ts-check

import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import ChainView from './ChainView.jsx';
import ProbePath from './ProbePath.jsx';
import SlotTable from './SlotTable.jsx';

/**
 * @param {{
 *   strategy: string,
 *   buckets: import('../engine/table.js').StepSnapshotBucket[],
 *   metrics: import('../engine/table.js').HashMetrics,
 *   formula: string,
 *   step: import('../engine/table.js').HashStep | null,
 *   stepIndex: number,
 *   totalSteps: number,
 *   isPlaying: boolean,
 *   speed: number,
 *   onToggle: () => void,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   onSeek: (index: number) => void,
 *   onReset: () => void,
 *   onSpeedChange: (speed: number) => void,
 *   onOpenCode: () => void,
 * }} props
 */
export default function HashStage({
  strategy,
  buckets,
  metrics,
  formula,
  step,
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
  onOpenCode,
}) {
  const t = useT('hashing');
  const narration = step ? stepText(step) : t('playback.idleMessage');

  return (
    <section className="hx-stage" aria-label={t('stageAria')}>
      <div className="hx-stage__top">
        <span className="hx-stage__label">{t('visualizer.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('code.open')}
        </Button>
      </div>

      <PlaybackDock
        namespace="hashing:visualizer"
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        speed={speed}
        onToggle={onToggle}
        onPrev={onPrev}
        onNext={onNext}
        onSeek={onSeek}
        onReset={onReset}
        onSpeedChange={onSpeedChange}
      />

      <div className="hx-telemetry" aria-label={t('telemetry.ariaLabel')}>
        <div className="hx-telemetry__formula">
          <span className="hx-telemetry__key">{t('telemetry.formula')}</span>
          <code className="ltr-keep">{formula}</code>
        </div>
        <div className="hx-telemetry__metric">
          <span className="hx-telemetry__key">{t('telemetry.probes')}</span>
          <strong className="ltr-keep">{metrics.probes}</strong>
        </div>
        <div className="hx-telemetry__metric">
          <span className="hx-telemetry__key">{t('telemetry.tombstones')}</span>
          <strong className="ltr-keep">{metrics.tombstones}</strong>
        </div>
      </div>

      <ProbePath probePath={step?.probePath ?? []} />

      <div className="hx-stage__scene ltr-keep">
        {strategy === 'chaining'
          ? <ChainView buckets={buckets} step={step} />
          : <SlotTable buckets={buckets} step={step} />}
      </div>

      <div className="hx-legend" aria-label={t('stage.legendAria')}>
        {strategy === 'chaining' ? (
          <>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--occupied" aria-hidden="true" />
              {t('stage.legendChain')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--active" aria-hidden="true" />
              {t('stage.legendActive')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--target" aria-hidden="true" />
              {t('stage.legendTarget')}
            </span>
          </>
        ) : (
          <>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--empty" aria-hidden="true" />
              {t('stage.legendEmpty')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--occupied" aria-hidden="true" />
              {t('stage.legendOccupied')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--deleted" aria-hidden="true" />
              {t('stage.legendDeleted')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--collision" aria-hidden="true" />
              {t('stage.legendCollision')}
            </span>
            <span className="hx-legend__item">
              <span className="hx-swatch hx-swatch--target" aria-hidden="true" />
              {t('stage.legendTarget')}
            </span>
          </>
        )}
      </div>

      <p className="hx-narration" role="status" aria-live="polite">
        {narration}
      </p>
    </section>
  );
}
