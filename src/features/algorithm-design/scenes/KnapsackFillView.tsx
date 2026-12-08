import { useT } from '@/hooks/useT';
import {
  FILL_BAR_CLASS,
  FILL_BLOCK_CLASS,
  FILL_CAPTION_CLASS,
  GREEDY_HEAD_CLASS,
  GREEDY_HEAD_TITLE_CLASS,
  GREEDY_STATS_CLASS,
  GREEDY_STAT_STRONG_CLASS,
  GREEDY_STAT_STRONG_EMERALD_CLASS,
  GREEDY_VIEW_CLASS,
  ITEM_GAIN_CLASS,
  ITEM_IDENT_CLASS,
  ITEM_LIST_CLASS,
  ITEM_NAME_CLASS,
  ITEM_NUMS_CLASS,
  ITEM_RATIO_CLASS,
  ITEM_ROW_ACTIVE_CLASS,
  ITEM_ROW_CLASS,
  fillSegmentClass,
  statusPillClass,
} from '../adxStyles';

const SEGMENT_TONES = ['accent', 'accent3', 'accent4', 'accent2'];

interface KnapsackGreedyState {
  kind?: string;
  items?: Array<{ name: string; weight: number; value: number; ratio: number; originalIndex?: number }>;
  activeIndex?: number | null;
  accepted?: Array<{ index: number; name: string; takenWeight: number; takenValue: number; fraction: number }>;
  rejected?: number[];
  metrics?: { capacity?: number; usedWeight?: number; totalValue?: number; remainingWeight?: number; fillPercent?: number };
}

export default function KnapsackFillView({ greedy }: { greedy?: KnapsackGreedyState | null }) {
  const t = useT('greedy');
  if (!greedy || greedy.kind !== 'fractional-knapsack') return null;

  const { items = [], activeIndex, accepted = [], rejected = [], metrics = {} } = greedy;
  const acceptedMap = new Map<number, { fraction: number; takenValue: number; [key: string]: unknown }>(accepted.map((entry) => [entry.index, entry]));
  const rejectedSet = new Set(rejected);
  const capacity = metrics.capacity || 1;
  const usedWeight = metrics.usedWeight ?? 0;
  const totalValue = metrics.totalValue ?? 0;

  return (
    <div className={GREEDY_VIEW_CLASS}>
      <div className={GREEDY_HEAD_CLASS}>
        <h3 className={GREEDY_HEAD_TITLE_CLASS}>{t('views.knapsack.title')}</h3>
        <div className={`${GREEDY_STATS_CLASS} ltr-keep`}>
          <span>
            {t('views.knapsack.capacityUsed')}:{' '}
            <strong className={GREEDY_STAT_STRONG_CLASS}>{usedWeight} / {capacity}</strong>
          </span>
          <span>
            {t('views.knapsack.totalValue')}:{' '}
            <strong className={GREEDY_STAT_STRONG_EMERALD_CLASS}>{totalValue}</strong>
          </span>
        </div>
      </div>

      {/* Segmented proportional fill bar */}
      <div className={FILL_BLOCK_CLASS}>
        <div className={FILL_CAPTION_CLASS}>
          <span>{t('views.knapsack.fillBarLabel')}</span>
          <span className="ltr-keep">{Math.min(100, Math.round((usedWeight / capacity) * 100))}%</span>
        </div>
        <div
          className={`${FILL_BAR_CLASS} ltr-keep`}
          dir="ltr"
          role="progressbar"
          aria-valuenow={usedWeight}
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-label={t('views.knapsack.fillBarLabel')}
        >
          {accepted.map((seg, i) => {
            const widthPct = Math.max(2, (seg.takenWeight / capacity) * 100);
            const tone = SEGMENT_TONES[i % SEGMENT_TONES.length];
            const isFraction = seg.fraction < 1;
            return (
              <div
                key={`${seg.name}-${seg.index}`}
                className={fillSegmentClass(tone, isFraction)}
                style={{ width: `${widthPct}%` }}
                title={`${seg.name}: ${seg.takenWeight}w (+${seg.takenValue})`}
              >
                <span>{seg.name}{isFraction ? ` ${Math.round(seg.fraction * 100)}%` : ''}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ratio-sorted item list */}
      <div className={ITEM_LIST_CLASS}>
        {items.map((item, idx) => {
          const taken = acceptedMap.get(idx);
          const isSkipped = rejectedSet.has(idx);
          const isActive = idx === activeIndex;
          const ratioStr = (Math.round(item.ratio * 100) / 100).toString();

          let rowState = 'pending';
          let badgeText = t('views.knapsack.pending');
          if (taken) {
            rowState = taken.fraction < 1 ? 'partial' : 'accepted';
            badgeText = taken.fraction < 1
              ? t('views.knapsack.fractionTag', { percent: Math.round(taken.fraction * 100) })
              : t('views.knapsack.wholeTag');
          } else if (isSkipped) {
            rowState = 'rejected';
            badgeText = t('views.knapsack.skipped');
          }

          return (
            <div
              key={`${item.name}-${item.originalIndex}`}
              className={isActive ? ITEM_ROW_ACTIVE_CLASS : ITEM_ROW_CLASS}
            >
              <div className={ITEM_IDENT_CLASS}>
                <span className={ITEM_NAME_CLASS}>{item.name}</span>
                <span className={`${ITEM_RATIO_CLASS} ltr-keep`}>
                  {t('views.knapsack.ratio')}: {ratioStr}
                </span>
              </div>
              <div className={`${ITEM_NUMS_CLASS} ltr-keep`}>
                <span>{t('views.knapsack.weight')}: {item.weight}</span>
                <span>{t('views.knapsack.value')}: {item.value}</span>
                {taken && (
                  <span className={ITEM_GAIN_CLASS}>+{taken.takenValue}</span>
                )}
              </div>
              <span className={statusPillClass(rowState as 'active' | 'pending' | 'accepted' | 'rejected' | 'partial')}>{badgeText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
