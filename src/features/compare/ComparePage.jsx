// @ts-check

import useCompare from './useCompare.js';
import { useT } from '../../hooks/useT.js';
import { useLocale } from '../../hooks/useLocale.js';
import { formatNumber } from '../../i18n/format.js';
import CompareHero from './components/CompareHero.jsx';
import CompareSetup from './components/CompareSetup.jsx';
import ComparePlayback from './components/ComparePlayback.jsx';
import ComparePanel from './components/ComparePanel.jsx';
import { graphSummary, operationSummary } from './utils/parsing.js';

export default function ComparePage() {
  const compare = useCompare();
  const t = useT('compare');
  const { locale } = useLocale();

  const errorText = compare.error
    ? compare.error.key
      ? t(compare.error.key, compare.error.params ?? {})
      : (compare.error.message || t('errors.fallback'))
    : '';
  const { session } = compare;

  return (
    <div className="page cmp-page">
      <header className="page__header cmp-page-header">
        <div className="cmp-header-copy">
          <span className="cmp-eyebrow">{t('page.eyebrow')}</span>
          <h1>{t('page.title')}</h1>
          <p className="page__subtitle">{t('page.subtitle')}</p>
        </div>
        <CompareHero />
      </header>

      <CompareSetup
        groupKey={compare.groupKey}
        algorithms={compare.algorithms}
        algoA={compare.algoA}
        algoB={compare.algoB}
        input={compare.input}
        target={compare.target}
        graphInput={compare.graphInput}
        graphStart={compare.graphStart}
        operations={compare.operations}
        isGraph={compare.isGraph}
        isOperations={compare.isOperations}
        isTrees={compare.isTrees}
        isSearching={compare.isSearching}
        availableNodes={compare.availableNodes}
        presets={compare.presets}
        errorText={errorText}
        onGroup={compare.setGroup}
        onAlgorithm={compare.setAlgorithm}
        onField={compare.setField}
        onPreset={compare.preset}
        onSubmit={compare.prepare}
      />

      <ComparePlayback
        session={Boolean(session)}
        tick={compare.tick}
        total={compare.total}
        isPlaying={compare.isPlaying}
        speed={compare.speed}
        onSeek={compare.seek}
        onTogglePlay={compare.togglePlay}
        onSpeed={compare.setSpeed}
      />

      {session && compare.isSearching && (
        <div className="cmp-shared-input" role="status">
          <strong>{t('status.searchingFor', { target: formatNumber(session[0].target, locale) })}</strong>
          <p>{t('status.sortedArray', { values: session[0].input.join(', ') })}</p>
        </div>
      )}
      {session && compare.isGraph && (
        <div className="cmp-shared-input" role="status">
          <strong>{t('status.graph')}</strong>
          <p>{graphSummary(session[0].input)}</p>
          <p>{t('status.edges', {
            edges: session[0].input.edges
              .map(([from, to, weight]) => `${from}—${to} (${formatNumber(weight, locale)})`)
              .join(', '),
          })}</p>
        </div>
      )}
      {session && compare.isOperations && (
        <div className="cmp-shared-input" role="status">
          <strong>{t('status.operations')}</strong>
          <p>{operationSummary(session[0].input)}</p>
        </div>
      )}
      {session && compare.isTrees && (
        <div className="cmp-shared-input" role="status">
          <strong>{t('status.insertionOrder')}</strong>
          <p>{session[0].input.join(' → ')}</p>
        </div>
      )}

      {session
        ? <div className="cmp-panels">{session.map((run, index) => (
            <ComparePanel key={`${compare.groupKey}-${index}`} run={run} tick={compare.tick} side={index === 0 ? 'A' : 'B'} />
          ))}</div>
        : <div className="cmp-empty"><h2>{t('empty.title')}</h2><p>{t('empty.body')}</p></div>}
    </div>
  );
}
