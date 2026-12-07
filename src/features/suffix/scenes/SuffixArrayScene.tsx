import { useMemo } from 'react';
import {
  KASAI_PILL_CLASS,
  LCP_MAX_CLASS,
  LCP_VAL_CLASS,
  PHASE_PILL_CLASS,
  PREFIX_LCP_CLASS,
  PREFIX_MATCH_CLASS,
  PTR_CLASSES,
  RANK_CELL_CLASS,
  ROW_CLASSES,
  ROW_OUT_OF_WINDOW_CLASS,
  SA_STATUS_CLASS,
  SA_VAL_CLASS,
  SENTINEL_CLASS,
  TABLE_CLASS,
  TABLE_WRAP_CLASS,
  TEXT_CELL_CLASS,
} from '../suffixStyles';

function renderSuffixText(suffixStr: string, highlightLen: number, highlightKind: string) {
  const chars = Array.from(suffixStr);
  const head = highlightLen > 0 ? chars.slice(0, highlightLen) : [];
  const tail = highlightLen > 0 ? chars.slice(highlightLen) : chars;
  const hasSentinelAtTailEnd = tail.length > 0 && tail[tail.length - 1] === '$';
  const body = hasSentinelAtTailEnd ? tail.slice(0, -1).join('') : tail.join('');

  return (
    <span className={TEXT_CELL_CLASS}>
      {head.length > 0 && (
        <span className={highlightKind === 'match' ? PREFIX_MATCH_CLASS : PREFIX_LCP_CLASS}>
          {head.join('')}
        </span>
      )}
      {body}
      {hasSentinelAtTailEnd && <span className={SENTINEL_CLASS}>$</span>}
    </span>
  );
}

function phaseLabelKey(phase: string | undefined) {
  if (phase === 'list') return 'array.phaseList';
  if (phase === 'sort') return 'array.phaseSort';
  if (phase === 'lcp-init' || phase === 'lcp') return 'array.phaseLcp';
  if (phase?.startsWith('search')) return 'array.phaseSearch';
  return 'array.phaseDone';
}

export interface SuffixArraySceneProps {
  build: { text: string; textWithSentinel: string; sa?: number[]; lcp?: number[]; lrs?: { length?: number; substring?: string; positions?: number[]; rank?: number } | null; [key: string]: unknown };
  step: {
    phase?: string;
    order?: number[];
    lcp?: Array<number | null>;
    activeRows?: number[];
    matchedRows?: number[];
    lcpHighlightRow?: number;
    lcpHighlightLen?: number;
    kasai?: { i: number; r: number; j: number; h: number; prevRank?: number } | null;
    search?: { bound?: string; lo: number; hi: number; mid: number; cmp?: number; comparedSuffix?: string; pattern?: string; patternLen?: number; lower?: number; upper?: number } | null;
    [key: string]: unknown;
  } | null;
  mode: string;
  t: (key: string, params?: Record<string, unknown>) => string;
}
export default function SuffixArrayScene({ build, step, mode, t }: SuffixArraySceneProps) {
  // The store is shared across structures, so the first paint can still hold
  // the previous structure's build until `useSuffix` hydrates this route.
  const order = Array.isArray(step?.order) ? step.order : (Array.isArray(build.sa) ? build.sa : []);
  const lcp = useMemo(
    () => (Array.isArray(step?.lcp) ? step.lcp : (Array.isArray(build.lcp) ? build.lcp : [])),
    [step, build],
  );
  const activeRows = useMemo(() => new Set(step?.activeRows ?? []), [step]);
  const matchedRows = useMemo(() => new Set(step?.matchedRows ?? []), [step]);
  const searchInfo = step?.search ?? null;
  const kasaiInfo = step?.kasai ?? null;
  const chars = useMemo(() => Array.from(build.textWithSentinel), [build.textWithSentinel]);
  const maxLcp = useMemo(() => {
    let best = 0;
    for (const value of lcp) {
      if (typeof value === 'number' && value > best) best = value;
    }
    return best;
  }, [lcp]);

  return (
    <>
      <div className={SA_STATUS_CLASS}>
        <span className={PHASE_PILL_CLASS}>{t(phaseLabelKey(step?.phase))}</span>
        {kasaiInfo && kasaiInfo.i >= 0 && (
          <span className={`${KASAI_PILL_CLASS} ltr-keep`}>
            {t('array.kasaiState', {
              i: kasaiInfo.i,
              rank: kasaiInfo.r,
              j: kasaiInfo.j >= 0 ? kasaiInfo.j : '—',
              h: kasaiInfo.h,
            })}
          </span>
        )}
        {searchInfo && (
          <span className={`${KASAI_PILL_CLASS} ltr-keep`}>
            {t('array.searchRange', { left: searchInfo.lo, right: searchInfo.hi })}
          </span>
        )}
      </div>

      <div className={`${TABLE_WRAP_CLASS} ltr-keep`}>
        <table className={TABLE_CLASS} aria-label={t('array.tableLabel')}>
          <thead>
            <tr>
              <th scope="col">{t('array.colRank')}</th>
              <th scope="col">{t('array.colSa')}</th>
              <th scope="col">{t('array.colLcp')}</th>
              <th scope="col">{t('array.colSuffix')}</th>
            </tr>
          </thead>
          <tbody>
            {order.map((suffixStart, r) => {
              const suffixStr = chars.slice(suffixStart).join('');
              const lcpVal = lcp[r];
              const isMatched = matchedRows.has(r);
              const isActive = activeRows.has(r);
              const isLcpPair = (step?.phase === 'lcp' || step?.phase === 'complete')
                && (step.lcpHighlightRow ?? -1) > 0
                && (r === (step.lcpHighlightRow ?? -1) || r === (step.lcpHighlightRow ?? -1) - 1);

              const isOutOfSearchWindow = searchInfo
                && searchInfo.bound !== 'done'
                && (r < searchInfo.lo || r >= searchInfo.hi);

              const rowState = isMatched ? 'matched' : isLcpPair ? 'lcpPair' : isActive ? 'active' : 'idle';
              const rowClasses = [
                ROW_CLASSES[rowState],
                isOutOfSearchWindow ? ROW_OUT_OF_WINDOW_CLASS : '',
              ].filter(Boolean).join(' ');

              const isLo = searchInfo && searchInfo.bound !== 'done' && r === searchInfo.lo;
              const isMid = searchInfo && searchInfo.bound !== 'done' && r === searchInfo.mid;
              const isHi = searchInfo
                && searchInfo.bound !== 'done'
                && (r === searchInfo.hi || (searchInfo.hi === order.length && r === order.length - 1));

              let highlightLen = 0;
              let highlightKind = 'lcp';
              if (isMatched && searchInfo) {
                highlightLen = (searchInfo.patternLen ?? 0);
                highlightKind = 'match';
              } else if (isLcpPair && (step?.lcpHighlightLen ?? 0) > 0) {
                highlightLen = (step.lcpHighlightLen ?? 0);
                highlightKind = 'lcp';
              } else if (typeof lcpVal === 'number' && lcpVal > 0 && mode === 'build' && step?.phase === 'complete') {
                highlightLen = lcpVal;
                highlightKind = 'lcp';
              }

              return (
                <tr key={`${r}-${suffixStart}`} className={rowClasses}>
                  <td>
                    <span className={RANK_CELL_CLASS}>
                      <span>{r}</span>
                      {isLo && <span className={PTR_CLASSES.lo}>lo</span>}
                      {isMid && <span className={PTR_CLASSES.mid}>mid</span>}
                      {isHi && (
                        <span className={PTR_CLASSES.hi}>
                          {searchInfo.hi === order.length ? 'hi→' : 'hi'}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className={SA_VAL_CLASS}>{suffixStart}</td>
                  <td className={typeof lcpVal === 'number' && lcpVal > 0 && lcpVal === maxLcp ? LCP_MAX_CLASS : LCP_VAL_CLASS}>
                    {lcpVal === null || lcpVal === undefined ? '—' : lcpVal}
                  </td>
                  <td>{renderSuffixText(suffixStr, highlightLen, highlightKind)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
