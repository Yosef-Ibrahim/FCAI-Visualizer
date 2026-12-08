import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useT } from '../../hooks/useT';

// The border and the hover glow come from the retired `.panel-card` override:
// the border is real (it adds 1px of layout) while `Card` only draws a ring.
// The `data-slot` hooks on the grid let hosts tighten the text without wrapping
// selectors.
const CARD_CLASS = 'border border-border hover:border-[var(--panel-hover-border)] hover:[box-shadow:var(--panel-hover-shadow)]';
const COMPACT_CARD_CLASS = `${CARD_CLASS} px-3`;
const GRID_CLASS = 'grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-[5px] text-[12px]';
const LABEL_CLASS = 'text-muted-foreground';
const VALUE_CLASS = 'font-semibold text-accent-3 [font-family:var(--font-mono)]';

/** @param {{ complexity?: object, algoId?: string, compact?: boolean }} props */
export interface ComplexityPanelProps { complexity?: { best?: string; avg?: string; average?: string; worst?: string; space?: string; note?: string; stable?: string; [key: string]: unknown } | null; algoId?: string; compact?: boolean; }
export default function ComplexityPanel({ complexity, algoId, compact = false }: ComplexityPanelProps) {
  const t = useT();
  if (!complexity) return null;

  const note = algoId
    ? t(`algorithms:${algoId}.complexityNote`, { defaultValue: complexity.note || '' })
    : (complexity.note || '');

  return (
    <Card className={compact ? COMPACT_CARD_CLASS : CARD_CLASS}>
      <CardHeader className="pb-0">
        <CardTitle className="text-sm">{t('panel.complexity.title')}</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        <div data-slot="complexity-grid" className={GRID_CLASS}>
          {/* Sorting/searching datasets store the average case under `avg`;
              DS/tree/graph datasets only carry access/search/insert/delete. */}
          <span data-slot="complexity-label" className={LABEL_CLASS}>{t('panel.complexity.best')}</span>
          <span data-slot="complexity-value" className={VALUE_CLASS}>{complexity.best}</span>

          <span data-slot="complexity-label" className={LABEL_CLASS}>{t('panel.complexity.average')}</span>
          <span data-slot="complexity-value" className={VALUE_CLASS}>{complexity.avg ?? complexity.average ?? '—'}</span>

          <span data-slot="complexity-label" className={LABEL_CLASS}>{t('panel.complexity.worst')}</span>
          <span data-slot="complexity-value" className={VALUE_CLASS}>{complexity.worst}</span>

          <span data-slot="complexity-label" className={LABEL_CLASS}>{t('panel.complexity.space')}</span>
          <span data-slot="complexity-value" className={VALUE_CLASS}>{complexity.space}</span>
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
