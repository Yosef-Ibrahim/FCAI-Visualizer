// @ts-check

import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getAlgorithmsByCategory } from '@/application/AlgorithmRegistry';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import SortingControlBar from '@/components/sorting/SortingControlBar';
import SortingVisualizerChart from '@/components/sorting/SortingVisualizerChart';
import SortingCodeBlock from '@/components/sorting/SortingCodeBlock';
import { useT } from '@/hooks/useT';
import { useSortingEngine } from '@/hooks/useSortingEngine';
import { useVisualizerSortingStore } from '@/store/useVisualizerSortingStore';
import { hasTranslation } from '@/i18n/exists';
import '../styles/Sorting.css';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStrategyKey} SortingStrategyKey */

const SORTING_KEYS = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap', 'counting', 'radix'];

const sortingAlgorithms = Object.fromEntries(
  getAlgorithmsByCategory('sorting')
    .filter((a) => SORTING_KEYS.includes(a.id))
    .map((a) => [a.id, a]),
);

/**
 * Sorting Visualizer page — thin playback & layout orchestrator.
 *
 * @returns {import('react').ReactElement}
 */
export default function Sorting() {
  const { algo: urlAlgo } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const t = useT();

  useSortingEngine();

  const strategyName = useVisualizerSortingStore((s) => s.strategyName);
  const setStrategy = useVisualizerSortingStore((s) => s.setStrategy);

  // Sync URL parameter with store strategy
  useEffect(() => {
    if (urlAlgo && sortingAlgorithms[urlAlgo] && urlAlgo !== strategyName) {
      setStrategy(/** @type {SortingStrategyKey} */(urlAlgo), { regenerateArray: true });
    }
  }, [urlAlgo, strategyName, setStrategy]);

  /** @param {SortingStrategyKey} nextAlgo */
  const handleStrategyRouteChange = (nextAlgo) => {
    const base = location.pathname.startsWith('/courses/data-structure/sorting')
      ? '/courses/data-structure/sorting'
      : '/sorting';
    navigate(`${base}/${nextAlgo}`);
  };

  const metadata = sortingAlgorithms[strategyName];
  const algorithmName = t(`algorithms:${strategyName}.name`, {
    defaultValue: metadata?.name || strategyName,
  });
  const complexity = metadata?.complexity;
  const complexityNote = strategyName
    ? t(`algorithms:${strategyName}.complexityNote`, { defaultValue: complexity?.note || '' })
    : (complexity?.note || '');

  const rawBody = metadata?.explanation?.body ?? '';
  const firstParagraphMatch = rawBody.match(/<p>(.*?)<\/p>/i);
  const cleanBody = (firstParagraphMatch ? firstParagraphMatch[1] : rawBody)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  const description =
    (hasTranslation(`algorithms:${strategyName}.explanation.intro`)
      ? t(`algorithms:${strategyName}.explanation.intro`)
      : '')
    || cleanBody
    || t('sorting:descriptionFallback', { name: algorithmName });

  const codeByLang = metadata?.codeSnippets
    ? Object.fromEntries(
      Object.entries(metadata.codeSnippets).map(([codeLang, lines]) => [
        codeLang,
        lines.join('\n'),
      ]),
    )
    : null;

  return (
    <div className="sorting-page overflow-x-hidden p-3 pb-20 sm:p-4 sm:pb-20 xl:pb-4">
      <div className="sorting-header">
        <h2>{algorithmName}</h2>
      </div>

      <SortingControlBar
        algorithms={sortingAlgorithms}
        onStrategyChange={handleStrategyRouteChange}
      />

      <div className="flex flex-1 flex-col gap-4 min-h-0 xl:flex-row">
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <SortingVisualizerChart />
        </div>

        <aside className="grid w-full shrink-0 grid-cols-1 gap-4 md:grid-cols-2 xl:flex xl:w-[380px] xl:flex-col">
          <div className="md:col-span-2 xl:col-span-1">
            <SortingCodeBlock codeByLang={codeByLang} />
          </div>
          {complexity && (
            <Card size="sm" className="shrink-0">
              <CardHeader className="border-b pb-2">
                <CardTitle className="text-sm">{t('panel.complexity.title')}</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-xs">
                  <span className="font-medium text-muted-foreground">
                    {t('panel.complexity.best')}
                  </span>
                  <Badge variant="secondary" className="justify-self-end font-mono">
                    {complexity.best}
                  </Badge>

                  <span className="font-medium text-muted-foreground">
                    {t('panel.complexity.average')}
                  </span>
                  <Badge variant="secondary" className="justify-self-end font-mono">
                    {complexity.avg ?? complexity.average ?? '—'}
                  </Badge>

                  <span className="font-medium text-muted-foreground">
                    {t('panel.complexity.worst')}
                  </span>
                  <Badge variant="secondary" className="justify-self-end font-mono">
                    {complexity.worst}
                  </Badge>

                  <span className="font-medium text-muted-foreground">
                    {t('panel.complexity.space')}
                  </span>
                  <Badge variant="secondary" className="justify-self-end font-mono">
                    {complexity.space}
                  </Badge>
                </div>
                {complexityNote && (
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                    {complexityNote}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <Card size="sm" className="shrink-0">
            <CardHeader className="border-b pb-2">
              <CardTitle className="text-sm">{t('panel.description')}</CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            </CardContent>
          </Card>

        </aside>
      </div>
    </div>
  );
}
