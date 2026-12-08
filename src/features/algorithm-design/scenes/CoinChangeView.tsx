import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useT } from '@/hooks/useT';
import {
  COIN_CARD_ACTIVE_CLASS,
  COIN_CARD_CLASS,
  COIN_CARD_PICKED_CLASS,
  COIN_CARD_SKIPPED_CLASS,
  COIN_DISC_CLASS,
  COIN_GRID_CLASS,
  COIN_META_CLASS,
  COIN_META_PICKED_CLASS,
  COIN_PILL_CLASS,
  FILL_BAR_CLASS,
  FILL_BLOCK_CLASS,
  FILL_CAPTION_CLASS,
  GREEDY_HEAD_CLASS,
  GREEDY_HEAD_TITLE_CLASS,
  GREEDY_STATS_CLASS,
  GREEDY_STAT_STRONG_CLASS,
  GREEDY_VIEW_CLASS,
  PICKED_EMPTY_CLASS,
  PICKED_LABEL_CLASS,
  PICKED_PILLS_CLASS,
  PICKED_STRIP_CLASS,
  VERDICT_BODY_CLASS,
  VERDICT_COL_CLASS,
  VERDICT_COL_LABEL_CLASS,
  VERDICT_COL_VAL_CLASS,
  VERDICT_COMPARE_CLASS,
  fillSegmentClass,
  verdictClass,
  verdictHeadClass,
} from '../adxStyles';

interface CoinChangeGreedyState {
  kind?: string;
  items?: Array<{ value: number; count: number }>;
  activeIndex?: number | null;
  accepted?: number[];
  rejected?: number[];
  metrics?: { target?: number; covered?: number; amount?: number; remaining?: number; coinCount?: number; sum?: number };
  optimalComparison?: {
    greedyReachable?: boolean;
    optimalReachable?: boolean;
    greedyCount?: number;
    greedyCoins?: number[];
    optimalCount?: number | null;
    optimalCoins?: number[] | null;
    remaining?: number;
    isOptimal?: boolean;
  } | null;
}

export default function CoinChangeView({ greedy }: { greedy?: CoinChangeGreedyState | null }) {
  const t = useT('greedy');
  if (!greedy || greedy.kind !== 'coin-change') return null;

  const {
    items = [],
    activeIndex,
    accepted = [],
    rejected = [],
    metrics = {},
    optimalComparison = null,
  } = greedy;

  const rejectedSet = new Set(rejected);
  const target = metrics.target ?? 0;
  const remaining = metrics.remaining ?? 0;
  const covered = metrics.covered ?? 0;
  const pct = target > 0 ? Math.min(100, Math.round((covered / target) * 100)) : 100;

  let verdictTone = 'optimal';
  let verdictTitle = '';
  let verdictBody = '';
  if (optimalComparison) {
    if (!optimalComparison.greedyReachable && !optimalComparison.optimalReachable) {
      verdictTone = 'impossible';
      verdictTitle = t('views.coin.verdictImpossibleTitle');
      verdictBody = t('views.coin.verdictImpossibleBody');
    } else if (!optimalComparison.greedyReachable && optimalComparison.optimalReachable) {
      verdictTone = 'fail';
      verdictTitle = t('views.coin.verdictFailedTitle');
      verdictBody = t('views.coin.verdictFailedBody', {
        remaining: optimalComparison.remaining,
        optCount: optimalComparison.optimalCount,
      });
    } else if (!optimalComparison.isOptimal) {
      verdictTone = 'fail';
      verdictTitle = t('views.coin.verdictSuboptimalTitle');
      verdictBody = t('views.coin.verdictSuboptimalBody', {
        first: optimalComparison.greedyCoins?.[0] ?? '',
        greedyCount: optimalComparison.greedyCount,
        optCount: optimalComparison.optimalCount,
      });
    } else {
      verdictTone = 'optimal';
      verdictTitle = t('views.coin.verdictOptimalTitle');
      verdictBody = t('views.coin.verdictOptimalBody');
    }
  }

  return (
    <div className={GREEDY_VIEW_CLASS}>
      <div className={GREEDY_HEAD_CLASS}>
        <h3 className={GREEDY_HEAD_TITLE_CLASS}>{t('views.coin.title')}</h3>
        <div className={`${GREEDY_STATS_CLASS} ltr-keep`}>
          <span>{t('views.coin.target')}: <strong className={GREEDY_STAT_STRONG_CLASS}>{target}</strong></span>
          <span>{t('views.coin.remaining')}: <strong className={GREEDY_STAT_STRONG_CLASS}>{remaining}</strong></span>
          <span>{t('views.coin.coinsUsed')}: <strong className={GREEDY_STAT_STRONG_CLASS}>{metrics.coinCount ?? 0}</strong></span>
        </div>
      </div>

      {/* Running remainder bar */}
      <div className={FILL_BLOCK_CLASS}>
        <div className={FILL_CAPTION_CLASS}>
          <span>
            {t('views.coin.covered')}:{' '}
            <strong className="ltr-keep">{covered} / {target}</strong>
          </span>
          <span className="ltr-keep">{pct}%</span>
        </div>
        <div
          className={`${FILL_BAR_CLASS} ltr-keep`}
          dir="ltr"
          role="progressbar"
          aria-valuenow={covered}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, target)}
          aria-label={t('views.coin.covered')}
        >
          <div className={fillSegmentClass('accent3', false)} style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Denomination cards */}
      <div className={`${COIN_GRID_CLASS} ltr-keep`} dir="ltr">
        {items.map((coin, idx) => {
          const isActive = idx === activeIndex;
          const isSkipped = rejectedSet.has(idx);
          const hasPicked = coin.count > 0;

          // Exclusive card paint: the legacy `.is-active` rule came last, so an
          // active picked coin shows the active colours; opacity is additive.
          let cardClass = COIN_CARD_CLASS;
          if (hasPicked) cardClass = COIN_CARD_PICKED_CLASS;
          if (isActive) cardClass = COIN_CARD_ACTIVE_CLASS;
          if (isSkipped) cardClass = `${cardClass} ${COIN_CARD_SKIPPED_CLASS}`;

          return (
            <div key={coin.value} className={cardClass}>
              <span className={COIN_DISC_CLASS}>{coin.value}</span>
              <span className={hasPicked ? COIN_META_PICKED_CLASS : COIN_META_CLASS}>
                {t('views.coin.countBadge', { count: coin.count })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Picked sequence */}
      <div className={PICKED_STRIP_CLASS}>
        <span className={PICKED_LABEL_CLASS}>{t('views.coin.pickedSequence')}:</span>
        {accepted.length === 0 ? (
          <span className={PICKED_EMPTY_CLASS}>{t('views.coin.emptyPicked')}</span>
        ) : (
          <div className={`${PICKED_PILLS_CLASS} ltr-keep`} dir="ltr">
            {accepted.map((val, i) => (
              <span key={`${val}-${i}`} className={COIN_PILL_CLASS}>{val}</span>
            ))}
          </div>
        )}
      </div>

      {/* Quiet side-by-side counterexample verdict ribbon */}
      {optimalComparison && (
        <div className={verdictClass(verdictTone)} role="status">
          <div className={verdictHeadClass(verdictTone)}>
            {verdictTone === 'optimal'
              ? <CheckCircle2 size={17} />
              : <AlertTriangle size={17} />}
            <strong>{verdictTitle}</strong>
          </div>
          <p className={VERDICT_BODY_CLASS}>{verdictBody}</p>
          <div className={VERDICT_COMPARE_CLASS}>
            <div className={VERDICT_COL_CLASS}>
              <span className={VERDICT_COL_LABEL_CLASS}>{t('views.coin.greedyLabel')}</span>
              <span className={`${VERDICT_COL_VAL_CLASS} ltr-keep`}>
                {optimalComparison.greedyReachable
                  ? t('views.coin.coinsSummary', {
                    count: optimalComparison.greedyCount,
                    coins: (optimalComparison.greedyCoins ?? []).join(', ') || '∅',
                  })
                  : t('views.coin.unreachedSummary', { remaining: optimalComparison.remaining })}
              </span>
            </div>
            <div className={VERDICT_COL_CLASS}>
              <span className={VERDICT_COL_LABEL_CLASS}>{t('views.coin.dpOptLabel')}</span>
              <span className={`${VERDICT_COL_VAL_CLASS} ltr-keep`}>
                {optimalComparison.optimalReachable
                  ? t('views.coin.coinsSummary', {
                    count: optimalComparison.optimalCount,
                    coins: (optimalComparison.optimalCoins ?? []).join(', ') || '∅',
                  })
                  : t('views.coin.impossibleSummary')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
