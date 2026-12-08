import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useT } from '../../hooks/useT';

// Compact styling carried by the card itself, so hosts that lay the panel out
// inline (the algorithm-design rail) do not depend on a wrapper selector.
const COMPACT_CARD_CLASS = 'panel-card px-3';
const COMPACT_GRID_CLASS = 'grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-[5px] text-[12px]';
const COMPACT_LABEL_CLASS = 'text-muted-foreground';
const COMPACT_VALUE_CLASS = 'font-semibold text-[var(--accent3)] [font-family:var(--font-mono)]';

/** @param {{ complexity?: object, algoId?: string, compact?: boolean }} props */
export interface ComplexityPanelProps { complexity?: { best?: string; avg?: string; average?: string; worst?: string; space?: string; note?: string; stable?: string; [key: string]: unknown } | null; algoId?: string; compact?: boolean; }
export default function ComplexityPanel({ complexity, algoId, compact = false }: ComplexityPanelProps) {
  const t = useT();
  if (!complexity) return null;

  const gridClass = compact ? COMPACT_GRID_CLASS : 'complexity-grid';
  const labelClass = compact ? COMPACT_LABEL_CLASS : 'complexity-label';
  const valueClass = compact ? COMPACT_VALUE_CLASS : 'complexity-value';

  const note = algoId
    ? t(`algorithms:${algoId}.complexityNote`, { defaultValue: complexity.note || '' })
    : (complexity.note || '');

  return (
    <Card className={compact ? COMPACT_CARD_CLASS : 'panel-card'}>
      <CardHeader className="pb-0">
        <CardTitle className="text-sm">{t('panel.complexity.title')}</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        <div className={gridClass}>
          {/* Sorting/searching datasets store the average case under `avg`;
              DS/tree/graph datasets only carry access/search/insert/delete. */}
          <span className={labelClass}>{t('panel.complexity.best')}</span>
          <span className={valueClass}>{complexity.best}</span>

          <span className={labelClass}>{t('panel.complexity.average')}</span>
          <span className={valueClass}>{complexity.avg ?? complexity.average ?? '—'}</span>

          <span className={labelClass}>{t('panel.complexity.worst')}</span>
          <span className={valueClass}>{complexity.worst}</span>

          <span className={labelClass}>{t('panel.complexity.space')}</span>
          <span className={valueClass}>{complexity.space}</span>
        </div>
        {note && (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 0', lineHeight: 1.5 }}>
            {note}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
