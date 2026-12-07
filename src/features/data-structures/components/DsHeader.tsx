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
import { LINKED_LIST_VARIANTS } from '../engine/index';
import {
  DS_CHIP_CLASS,
  DS_HEADER_COPY_CLASS,
  DS_HEADER_META_CLASS,
  DS_META_LABEL_CLASS,
  DS_VARIANTS_CLASS,
  DS_VARIANTS_GROUP_CLASS,
} from '../dsxStyles';

/**
 * @param {{
 *   structureId: string,
 *   variant: string,
 *   onVariantChange?: (variant: string) => void,
 *   complexity?: Record<string, string> | null,
 *   stats: { label: string, value: string | number }[],
 * }} props
 */
export interface DsHeaderProps {
  structureId: string;
  variant: string | null;
  onVariantChange: (variant: string) => void;
  complexity?: { access?: string; search?: string; insert?: string; delete?: string; space?: string; [key: string]: unknown } | null;
  stats: Array<{ label: string; value: string | number }>;
}

export default function DsHeader({
  structureId,
  variant,
  onVariantChange,
  complexity,
  stats,
}: DsHeaderProps) {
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
    <header className={VIZ_HEADER_CLASS}>
      <div className={DS_HEADER_COPY_CLASS}>
        <p className={VIZ_EYEBROW_CLASS}>{t('dataStructures:visualizer.eyebrow')}</p>
        <h1 className={VIZ_TITLE_CLASS}>{title}</h1>
        <p className={VIZ_DESCRIPTION_CLASS}>{description}</p>
      </div>

      <div className={DS_HEADER_META_CLASS}>
        {isLinkedList && onVariantChange && (
          <div className={DS_VARIANTS_CLASS}>
            <span className={DS_META_LABEL_CLASS}>{t('dataStructures:visualizer.variant')}</span>
            <ToggleGroup
              type="single"
              value={variant ?? 'singly'}
              onValueChange={(value) => {
                if (value) onVariantChange(value);
              }}
              variant="outline"
              size="sm"
              className={DS_VARIANTS_GROUP_CLASS}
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

        <div className={VIZ_STATS_CLASS} aria-label={t('dataStructures:visualizer.stats')}>
          {stats.map((stat) => (
            <Badge key={stat.label} variant="secondary">
              <span>{stat.label}</span>
              <span className={VIZ_STAT_VALUE_CLASS}>{stat.value}</span>
            </Badge>
          ))}
        </div>

        {complexityRows.length > 0 && (
          <div className={VIZ_STATS_CLASS} aria-label={t('dataStructures:visualizer.complexity.title')}>
            {complexityRows.map((row) => (
              <Badge key={row.key} variant="outline" className={DS_CHIP_CLASS}>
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
