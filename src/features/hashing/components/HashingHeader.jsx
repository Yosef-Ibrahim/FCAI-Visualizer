// @ts-check

import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import {
  VIZ_DESCRIPTION_CLASS,
  VIZ_EYEBROW_CLASS,
  VIZ_HEADER_CLASS,
  VIZ_STATS_CLASS,
  VIZ_STAT_VALUE_CLASS,
  VIZ_TITLE_CLASS,
} from '@/shared/styles/vizShell.js';
import { HASH_STRATEGIES, HASH_TABLE_SIZES } from '../engine/index.js';
import {
  HX_CHIP_CLASS,
  HX_CONTROL_ROW_CLASS,
  HX_HEADER_COPY_CLASS,
  HX_HEADER_META_CLASS,
  HX_HINT_CLASS,
  HX_META_LABEL_CLASS,
  HX_TOGGLE_GROUP_CLASS,
} from '../hxStyles.js';

/**
 * @param {{
 *   strategy: string,
 *   onStrategyChange: (strategy: string) => void,
 *   tableSize: number,
 *   onTableSizeChange: (size: number) => void,
 *   metrics: import('../engine/table.js').HashMetrics,
 * }} props
 */
export default function HashingHeader({
  strategy,
  onStrategyChange,
  tableSize,
  onTableSizeChange,
  metrics,
}) {
  const t = useT('hashing');
  const isHighLoad = metrics.loadFactor >= 0.7 || metrics.effectiveLoad >= 0.7;
  const isRehashed = !HASH_TABLE_SIZES.includes(tableSize);

  return (
    <header className={VIZ_HEADER_CLASS}>
      <div className={HX_HEADER_COPY_CLASS}>
        <p className={VIZ_EYEBROW_CLASS}>{t('title')}</p>
        <h1 className={VIZ_TITLE_CLASS}>{t(`strategies.${strategy}`)}</h1>
        <p className={VIZ_DESCRIPTION_CLASS}>{t('subtitle')}</p>
      </div>

      <div className={HX_HEADER_META_CLASS}>
        <div className={HX_CONTROL_ROW_CLASS}>
          <span className={HX_META_LABEL_CLASS}>{t('strategies.label')}</span>
          <ToggleGroup
            type="single"
            value={strategy}
            onValueChange={(value) => {
              if (value) onStrategyChange(value);
            }}
            variant="outline"
            size="sm"
            className={HX_TOGGLE_GROUP_CLASS}
            aria-label={t('strategies.label')}
          >
            {HASH_STRATEGIES.map((item) => (
              <ToggleGroupItem key={item} value={item}>
                {t(`strategies.${item}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className={HX_CONTROL_ROW_CLASS}>
          <span className={HX_META_LABEL_CLASS}>{t('tableSize.label')}</span>
          <ToggleGroup
            type="single"
            value={String(tableSize)}
            onValueChange={(value) => {
              if (value) onTableSizeChange(Number(value));
            }}
            variant="outline"
            size="sm"
            className={HX_TOGGLE_GROUP_CLASS}
            aria-label={t('tableSize.label')}
          >
            {HASH_TABLE_SIZES.map((size) => (
              <ToggleGroupItem key={size} value={String(size)}>
                {size}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {isRehashed && (
            <Badge variant="secondary" className={HX_CHIP_CLASS}>
              {t('tableSize.rehashedBadge', { m: tableSize })}
            </Badge>
          )}
        </div>

        <div className={VIZ_STATS_CLASS} aria-label={t('telemetry.ariaLabel')}>
          <Badge variant="secondary">
            <span>{t('telemetry.occupancy')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>
              {metrics.size} / {metrics.capacity}
            </span>
          </Badge>
          <Badge
            variant={isHighLoad ? 'destructive' : 'secondary'}
            title={isHighLoad ? t('telemetry.loadWarning') : undefined}
          >
            <span>{t('telemetry.loadFactor')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{metrics.loadFactor.toFixed(2)}</span>
          </Badge>
          <Badge variant="secondary">
            <span>{t('telemetry.tombstones')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{metrics.tombstones}</span>
          </Badge>
          <Badge variant="secondary">
            <span>{t('telemetry.collisions')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{metrics.collisions}</span>
          </Badge>
        </div>

        <p className={HX_HINT_CLASS}>{t(`strategies.hint.${strategy}`)}</p>
      </div>
    </header>
  );
}
