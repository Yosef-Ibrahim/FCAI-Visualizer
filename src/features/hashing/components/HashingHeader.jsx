// @ts-check

import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import { HASH_STRATEGIES, HASH_TABLE_SIZES } from '../engine/index.js';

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
    <header className="hx-header">
      <div className="hx-header__copy">
        <p className="hx-eyebrow">{t('title')}</p>
        <h1 className="hx-title">{t(`strategies.${strategy}`)}</h1>
        <p className="hx-description">{t('subtitle')}</p>
      </div>

      <div className="hx-header__meta">
        <div className="hx-control-row">
          <span className="hx-meta-label">{t('strategies.label')}</span>
          <ToggleGroup
            type="single"
            value={strategy}
            onValueChange={(value) => {
              if (value) onStrategyChange(value);
            }}
            variant="outline"
            size="sm"
            className="hx-toggle-group"
            aria-label={t('strategies.label')}
          >
            {HASH_STRATEGIES.map((item) => (
              <ToggleGroupItem key={item} value={item}>
                {t(`strategies.${item}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="hx-control-row">
          <span className="hx-meta-label">{t('tableSize.label')}</span>
          <ToggleGroup
            type="single"
            value={String(tableSize)}
            onValueChange={(value) => {
              if (value) onTableSizeChange(Number(value));
            }}
            variant="outline"
            size="sm"
            className="hx-toggle-group"
            aria-label={t('tableSize.label')}
          >
            {HASH_TABLE_SIZES.map((size) => (
              <ToggleGroupItem key={size} value={String(size)}>
                {size}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {isRehashed && (
            <Badge variant="secondary" className="hx-chip">
              {t('tableSize.rehashedBadge', { m: tableSize })}
            </Badge>
          )}
        </div>

        <div className="hx-stats" aria-label={t('telemetry.ariaLabel')}>
          <Badge variant="secondary" className="hx-stat">
            <span>{t('telemetry.occupancy')}</span>
            <span className="hx-stat__value">
              {metrics.size} / {metrics.capacity}
            </span>
          </Badge>
          <Badge
            variant={isHighLoad ? 'destructive' : 'secondary'}
            className="hx-stat"
            title={isHighLoad ? t('telemetry.loadWarning') : undefined}
          >
            <span>{t('telemetry.loadFactor')}</span>
            <span className="hx-stat__value">{metrics.loadFactor.toFixed(2)}</span>
          </Badge>
          <Badge variant="secondary" className="hx-stat">
            <span>{t('telemetry.tombstones')}</span>
            <span className="hx-stat__value">{metrics.tombstones}</span>
          </Badge>
          <Badge variant="secondary" className="hx-stat">
            <span>{t('telemetry.collisions')}</span>
            <span className="hx-stat__value">{metrics.collisions}</span>
          </Badge>
        </div>

        <p className="hx-hint">{t(`strategies.hint.${strategy}`)}</p>
      </div>
    </header>
  );
}
