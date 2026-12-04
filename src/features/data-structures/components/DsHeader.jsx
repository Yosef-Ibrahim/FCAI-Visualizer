// @ts-check

import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import { LINKED_LIST_VARIANTS } from '../engine/index.js';

/**
 * @param {{
 *   structureId: string,
 *   variant: string,
 *   onVariantChange?: (variant: string) => void,
 *   complexity?: Record<string, string> | null,
 *   stats: { label: string, value: string | number }[],
 * }} props
 */
export default function DsHeader({
  structureId,
  variant,
  onVariantChange,
  complexity,
  stats,
}) {
  const t = useT();
  const isLinkedList = structureId === 'linked-list';
  const title = t(`dataStructures:visualizer.types.${isLinkedList ? variant : structureId}.label`);
  const description = t(`dataStructures:visualizer.types.${isLinkedList ? variant : structureId}.description`);

  const complexityRows = complexity
    ? [
        { key: 'access', value: complexity.access },
        { key: 'search', value: complexity.search },
        { key: 'insert', value: complexity.insert },
        { key: 'delete', value: complexity.delete },
      ].filter((row) => row.value)
    : [];

  return (
    <header className="dsx-header">
      <div className="dsx-header__copy">
        <p className="dsx-eyebrow">{t('dataStructures:visualizer.eyebrow')}</p>
        <h1 className="dsx-title">{title}</h1>
        <p className="dsx-description">{description}</p>
      </div>

      <div className="dsx-header__meta">
        {isLinkedList && onVariantChange && (
          <div className="dsx-variants">
            <span className="dsx-meta-label">{t('dataStructures:visualizer.variant')}</span>
            <ToggleGroup
              type="single"
              value={variant}
              onValueChange={(value) => {
                if (value) onVariantChange(value);
              }}
              variant="outline"
              size="sm"
              className="dsx-variants__group"
              aria-label={t('dataStructures:visualizer.variant')}
            >
              {LINKED_LIST_VARIANTS.map((item) => (
                <ToggleGroupItem key={item} value={item}>
                  {t(`dataStructures:visualizer.variants.${item}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}

        <div className="dsx-stats" aria-label={t('dataStructures:visualizer.stats')}>
          {stats.map((stat) => (
            <Badge key={stat.label} variant="secondary" className="dsx-stat">
              <span>{stat.label}</span>
              <span className="dsx-stat__value">{stat.value}</span>
            </Badge>
          ))}
        </div>

        {complexityRows.length > 0 && (
          <div className="dsx-complexity" aria-label={t('dataStructures:visualizer.complexity.title')}>
            {complexityRows.map((row) => (
              <Badge key={row.key} variant="outline" className="dsx-chip">
                <span>{t(`dataStructures:visualizer.complexity.${row.key}`)}</span>
                <code>{row.value}</code>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
