import { useMemo } from 'react';

function renderSuffixText(suffixStr, highlightLen, highlightKind) {
  const chars = Array.from(suffixStr);
  const head = highlightLen > 0 ? chars.slice(0, highlightLen) : [];
  const tail = highlightLen > 0 ? chars.slice(highlightLen) : chars;
  const hasSentinelAtTailEnd = tail.length > 0 && tail[tail.length - 1] === '$';
  const body = hasSentinelAtTailEnd ? tail.slice(0, -1).join('') : tail.join('');

  return (
    <span className="suffix-text-cell">
      {head.length > 0 && (
        <span className={highlightKind === 'match' ? 'suffix-prefix-match' : 'suffix-prefix-lcp'}>
          {head.join('')}
        </span>
      )}
      {body}
      {hasSentinelAtTailEnd && <span className="suffix-sentinel-char">$</span>}
    </span>
  );
}

function phaseLabelKey(phase) {
  if (phase === 'list') return 'array.phaseList';
  if (phase === 'sort') return 'array.phaseSort';
  if (phase === 'lcp-init' || phase === 'lcp') return 'array.phaseLcp';
  if (phase?.startsWith('search')) return 'array.phaseSearch';
  return 'array.phaseDone';
}

export default function SuffixArrayScene({ build, step, mode, t }) {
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
      <div className="suffix-sa-status">
        <span className="suffix-phase-pill">{t(phaseLabelKey(step?.phase))}</span>
        {kasaiInfo && kasaiInfo.i >= 0 && (
          <span className="suffix-kasai-pill ltr-keep">
            {t('array.kasaiState', {
              i: kasaiInfo.i,
              rank: kasaiInfo.r,
              j: kasaiInfo.j >= 0 ? kasaiInfo.j : '—',
              h: kasaiInfo.h,
            })}
          </span>
        )}
        {searchInfo && (
          <span className="suffix-kasai-pill ltr-keep">
            {t('array.searchRange', { left: searchInfo.lo, right: searchInfo.hi })}
          </span>
        )}
      </div>

      <div className="suffix-table-wrap ltr-keep">
        <table className="suffix-sa-table" aria-label={t('array.tableLabel')}>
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
                && step.lcpHighlightRow > 0
                && (r === step.lcpHighlightRow || r === step.lcpHighlightRow - 1);

              const isOutOfSearchWindow = searchInfo
                && searchInfo.bound !== 'done'
                && (r < searchInfo.lo || r >= searchInfo.hi);

              const rowClasses = [
                isMatched ? 'is-matched' : isLcpPair ? 'is-lcp-pair' : isActive ? 'is-active' : '',
                isOutOfSearchWindow ? 'is-out-of-window' : '',
              ].filter(Boolean).join(' ');

              const isLo = searchInfo && searchInfo.bound !== 'done' && r === searchInfo.lo;
              const isMid = searchInfo && searchInfo.bound !== 'done' && r === searchInfo.mid;
              const isHi = searchInfo
                && searchInfo.bound !== 'done'
                && (r === searchInfo.hi || (searchInfo.hi === order.length && r === order.length - 1));

              let highlightLen = 0;
              let highlightKind = 'lcp';
              if (isMatched && searchInfo) {
                highlightLen = searchInfo.patternLen;
                highlightKind = 'match';
              } else if (isLcpPair && step?.lcpHighlightLen > 0) {
                highlightLen = step.lcpHighlightLen;
                highlightKind = 'lcp';
              } else if (typeof lcpVal === 'number' && lcpVal > 0 && mode === 'build' && step?.phase === 'complete') {
                highlightLen = lcpVal;
                highlightKind = 'lcp';
              }

              return (
                <tr key={`${r}-${suffixStart}`} className={rowClasses}>
                  <td>
                    <span className="suffix-rank-cell">
                      <span>{r}</span>
                      {isLo && <span className="suffix-ptr-pill is-lo">lo</span>}
                      {isMid && <span className="suffix-ptr-pill is-mid">mid</span>}
                      {isHi && (
                        <span className="suffix-ptr-pill is-hi">
                          {searchInfo.hi === order.length ? 'hi→' : 'hi'}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="suffix-sa-val">{suffixStart}</td>
                  <td className={`suffix-lcp-val${typeof lcpVal === 'number' && lcpVal > 0 && lcpVal === maxLcp ? ' is-max' : ''}`}>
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
