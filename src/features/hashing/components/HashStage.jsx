// @ts-check

import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import {
  VIZ_NARRATION_CLASS,
  VIZ_STAGE_CLASS,
  VIZ_STAGE_LABEL_CLASS,
  VIZ_STAGE_TOP_CLASS,
} from '@/shared/styles/vizShell.js';
import {
  HX_LEGEND_CLASS,
  HX_LEGEND_ITEM_CLASS,
  HX_SCENE_CLASS,
  HX_TELEMETRY_CLASS,
  HX_TELEMETRY_FORMULA_CLASS,
  HX_TELEMETRY_KEY_CLASS,
  HX_TELEMETRY_METRIC_CLASS,
  swatchClass,
} from '../hxStyles.js';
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
 *   onOpenCode: () => void,
 * }} props
 */
export default function HashStage({
  strategy,
  buckets,
  metrics,
  formula,
  step,
  onOpenCode,
}) {
  const t = useT('hashing');
  const narration = step ? stepText(step) : t('playback.idleMessage');

  return (
    <section className={VIZ_STAGE_CLASS} aria-label={t('stageAria')}>
      <div className={VIZ_STAGE_TOP_CLASS}>
        <span className={VIZ_STAGE_LABEL_CLASS}>{t('visualizer.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('code.open')}
        </Button>
      </div>

      <div className={HX_TELEMETRY_CLASS} aria-label={t('telemetry.ariaLabel')}>
        <div className={HX_TELEMETRY_FORMULA_CLASS}>
          <span className={HX_TELEMETRY_KEY_CLASS}>{t('telemetry.formula')}</span>
          <code className="ltr-keep">{formula}</code>
        </div>
        <div className={HX_TELEMETRY_METRIC_CLASS}>
          <span className={HX_TELEMETRY_KEY_CLASS}>{t('telemetry.probes')}</span>
          <strong className="ltr-keep">{metrics.probes}</strong>
        </div>
        <div className={HX_TELEMETRY_METRIC_CLASS}>
          <span className={HX_TELEMETRY_KEY_CLASS}>{t('telemetry.tombstones')}</span>
          <strong className="ltr-keep">{metrics.tombstones}</strong>
        </div>
      </div>

      <ProbePath probePath={step?.probePath ?? []} />

      <div className={`${HX_SCENE_CLASS} ltr-keep [--cam-controls-top:10px] [--cam-controls-bottom:auto] [--cam-controls-right:10px]`}>
        {strategy === 'chaining'
          ? <ChainView buckets={buckets} step={step} />
          : <SlotTable buckets={buckets} step={step} />}
      </div>

      <div className={HX_LEGEND_CLASS} aria-label={t('stage.legendAria')}>
        {strategy === 'chaining' ? (
          <>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('occupied')} aria-hidden="true" />
              {t('stage.legendChain')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('active')} aria-hidden="true" />
              {t('stage.legendActive')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('target')} aria-hidden="true" />
              {t('stage.legendTarget')}
            </span>
          </>
        ) : (
          <>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('empty')} aria-hidden="true" />
              {t('stage.legendEmpty')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('occupied')} aria-hidden="true" />
              {t('stage.legendOccupied')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('deleted')} aria-hidden="true" />
              {t('stage.legendDeleted')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('collision')} aria-hidden="true" />
              {t('stage.legendCollision')}
            </span>
            <span className={HX_LEGEND_ITEM_CLASS}>
              <span className={swatchClass('target')} aria-hidden="true" />
              {t('stage.legendTarget')}
            </span>
          </>
        )}
      </div>

      <p className={VIZ_NARRATION_CLASS} role="status" aria-live="polite">
        {narration}
      </p>
    </section>
  );
}
