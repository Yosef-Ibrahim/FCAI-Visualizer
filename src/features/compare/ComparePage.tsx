// @ts-check

import useCompare from './useCompare';
import { useT } from '../../hooks/useT';
import { useLocale } from '../../hooks/useLocale';
import { formatNumber } from '../../i18n/format';
import CompareHero from './components/CompareHero';
import CompareSetup from './components/CompareSetup';
import ComparePlayback from './components/ComparePlayback';
import ComparePanel from './components/ComparePanel';
import { graphSummary, operationSummary } from './utils/parsing';
import { EYEBROW_CLASS, SHARED_INPUT_CLASS } from './compareStyles';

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
    <div className="mx-auto flex min-h-full w-full max-w-[1600px] flex-col p-6 text-foreground max-[600px]:p-3">
      <header className="mb-6 grid grid-cols-[minmax(0,1fr)_minmax(250px,360px)] items-center gap-[clamp(20px,4vw,48px)] max-[800px]:grid-cols-1 max-[800px]:gap-4">
        <div className="min-w-0">
          <span className={EYEBROW_CLASS}>{t('page.eyebrow')}</span>
          <h1 className="font-head text-[clamp(26px,3.1vw,36px)] font-extrabold leading-[1.15] tracking-[-.04em] text-foreground">{t('page.title')}</h1>
          <p className="mt-2.5 max-w-[660px] text-[13px] leading-[1.75] text-text-muted">{t('page.subtitle')}</p>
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
        <div className={SHARED_INPUT_CLASS} role="status">
          <strong>{t('status.searchingFor', { target: formatNumber(session[0].target ?? 0, locale) })}</strong>
          <p>{t('status.sortedArray', { values: (session[0].input as number[]).join(', ') })}</p>
        </div>
      )}
      {session && compare.isGraph && (
        <div className={SHARED_INPUT_CLASS} role="status">
          <strong>{t('status.graph')}</strong>
          <p>{graphSummary(session[0].input as import('./utils/parsing').ParsedGraph)}</p>
          <p>{t('status.edges', {
            edges: (session[0].input as import('./utils/parsing').ParsedGraph).edges
              .map(([from, to, weight]) => `${from}—${to} (${formatNumber(weight, locale)})`)
              .join(', '),
          })}</p>
        </div>
      )}
      {session && compare.isOperations && (
        <div className={SHARED_INPUT_CLASS} role="status">
          <strong>{t('status.operations')}</strong>
          <p>{operationSummary(session[0].input as import('./utils/parsing').CompareOperation[])}</p>
        </div>
      )}
      {session && compare.isTrees && (
        <div className={SHARED_INPUT_CLASS} role="status">
          <strong>{t('status.insertionOrder')}</strong>
          <p>{(session[0].input as number[]).join(' → ')}</p>
        </div>
      )}

      {session
        ? <div className="grid grid-cols-2 gap-5 max-[900px]:grid-cols-1">{session.map((run, index) => (
            <ComparePanel key={`${compare.groupKey}-${index}`} run={run} tick={compare.tick} side={index === 0 ? 'A' : 'B'} />
          ))}</div>
        : (
          <div className="rounded-[14px] border border-border bg-surface px-6 py-12 text-center text-muted-foreground">
            <h2 className="text-xl text-foreground">{t('empty.title')}</h2>
            <p>{t('empty.body')}</p>
          </div>
        )}
    </div>
  );
}
