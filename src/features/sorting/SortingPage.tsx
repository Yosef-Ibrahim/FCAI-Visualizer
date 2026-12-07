// @ts-check

import { lazy, Suspense, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import {
  BubbleSort,
  SelectionSort,
  InsertionSort,
  MergeSort,
  QuickSort,
  HeapSort,
  CountingSort,
  RadixSort,
} from '@/application/algorithms/sorting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import SortingControlBar from './components/SortingControlBar';
import SortingCodeBlock from './components/SortingCodeBlock';
import { useT } from '@/hooks/useT';
import { useSortingEngine } from '@/hooks/useSortingEngine';
import {
  getMaxArraySizeForStrategy,
  getMinArraySizeForStrategy,
  useVisualizerSortingStore,
} from '@/store/useVisualizerSortingStore';
import { useLang } from '@/hooks/useLang';
import { hasTranslation } from '@/i18n/exists';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStrategyKey} SortingStrategyKey */

const SortingVisualizerChart = lazy(() => import('./components/SortingVisualizerChart'));
const sortingAlgorithms = Object.fromEntries(
  [
    new BubbleSort(),
    new SelectionSort(),
    new InsertionSort(),
    new MergeSort(),
    new QuickSort(),
    new HeapSort(),
    new CountingSort(),
    new RadixSort(),
  ].map((algorithm) => [algorithm.id, algorithm]),
);
const CODE_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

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
  const arraySize = useVisualizerSortingStore((s) => s.arraySize);
  const speedLevel = useVisualizerSortingStore((s) => s.speedLevel);
  const isPlaying = useVisualizerSortingStore((s) => s.isPlaying);
  const stepIndex = useVisualizerSortingStore((s) => s.stepIndex);
  const steps = useVisualizerSortingStore((s) => s.steps);
  const initialArray = useVisualizerSortingStore((s) => s.initialArray);
  const elementIds = useVisualizerSortingStore((s) => s.elementIds);
  const speedMs = useVisualizerSortingStore((s) => s.speedMs);
  const activeStep = useVisualizerSortingStore((s) =>
    s.stepIndex >= 0 && s.steps[s.stepIndex] ? s.steps[s.stepIndex] : null,
  );
  const customInput = useVisualizerSortingStore((s) => s.customInput);
  const codeLang = useVisualizerSortingStore((s) => s.codeLang);
  const activeCodeLine = useVisualizerSortingStore((s) => s.activeCodeLine);
  const setStrategy = useVisualizerSortingStore((s) => s.setStrategy);
  const generateRandomArray = useVisualizerSortingStore((s) => s.generateRandomArray);
  const setArray = useVisualizerSortingStore((s) => s.setArray);
  const setArraySize = useVisualizerSortingStore((s) => s.setArraySize);
  const setSpeed = useVisualizerSortingStore((s) => s.setSpeed);
  const setCustomInput = useVisualizerSortingStore((s) => s.setCustomInput);
  const togglePlay = useVisualizerSortingStore((s) => s.togglePlay);
  const prevStep = useVisualizerSortingStore((s) => s.prevStep);
  const nextStep = useVisualizerSortingStore((s) => s.nextStep);
  const reset = useVisualizerSortingStore((s) => s.reset);
  const setCodeLang = useVisualizerSortingStore((s) => s.setCodeLang);
  const [persistedLang, setPersistedLang] = useLang('js');

  // Sync URL parameter with store strategy
  useEffect(() => {
    if (urlAlgo && sortingAlgorithms[urlAlgo] && urlAlgo !== strategyName) {
      setStrategy(urlAlgo as Parameters<typeof setStrategy>[0], { regenerateArray: true });
    }
  }, [urlAlgo, strategyName, setStrategy]);

  const handleStrategyRouteChange = (nextAlgo: string) => {
    setStrategy(nextAlgo as Parameters<typeof setStrategy>[0]);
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

  const rawBody = typeof metadata?.explanation === 'string' ? metadata.explanation : (metadata?.explanation?.body ?? '');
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

  const codeByLang = useMemo(
    () => (metadata?.codeSnippets
      ? Object.fromEntries(
        Object.entries(metadata.codeSnippets).map(([language, lines]) => [
          language,
          (Array.isArray(lines) ? lines.join('\n') : String(lines ?? "")),
        ]),
      )
      : null),
    [metadata],
  );
  const availableCodeLangs = useMemo(
    () => (codeByLang
      ? CODE_LANGS.filter((language) => (codeByLang[language] ?? '').length > 0)
      : []),
    [codeByLang],
  );
  const effectiveCodeLang = availableCodeLangs.includes(codeLang)
    ? codeLang
    : availableCodeLangs.includes('js')
      ? 'js'
      : (availableCodeLangs[0] ?? 'js');

  useEffect(() => {
    if (persistedLang && persistedLang !== codeLang && availableCodeLangs.includes(persistedLang)) {
      setCodeLang(persistedLang);
    }
  }, [persistedLang, codeLang, availableCodeLangs, setCodeLang]);

  return (
    <div className="flex min-h-full w-full flex-col gap-4 overflow-x-hidden bg-background p-3 pb-20 max-md:h-auto max-md:min-h-full sm:p-4 sm:pb-20 xl:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 bg-[linear-gradient(135deg,var(--accent),var(--accent3))] bg-clip-text text-2xl text-transparent [font-family:var(--font-head)]">{algorithmName}</h2>
      </div>

      <SortingControlBar
        algorithms={sortingAlgorithms}
        strategyName={strategyName}
        arraySize={arraySize}
        speedLevel={speedLevel}
        isPlaying={isPlaying}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        activeStep={activeStep}
        customInput={customInput}
        minArraySize={getMinArraySizeForStrategy(strategyName)}
        maxArraySize={getMaxArraySizeForStrategy(strategyName)}
        onStrategyChange={handleStrategyRouteChange}
        onGenerateRandomArray={generateRandomArray}
        onSetArray={setArray}
        onArraySizeChange={setArraySize}
        onSpeedChange={setSpeed}
        onCustomInputChange={setCustomInput}
        onTogglePlay={togglePlay}
        onPrevStep={prevStep}
        onNextStep={nextStep}
        onReset={reset}
      />

      <div className="flex flex-1 flex-col gap-4 min-h-0 xl:flex-row">
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <Suspense fallback={<div className="min-h-[320px] flex-1" aria-busy="true" />}>
            <SortingVisualizerChart
              initialArray={initialArray}
              elementIds={elementIds}
              strategyName={strategyName}
              speedMs={speedMs}
              stepIndex={stepIndex}
              steps={steps}
            />
          </Suspense>
        </div>

        <aside className="grid w-full shrink-0 grid-cols-1 gap-4 md:grid-cols-2 xl:flex xl:w-[380px] xl:flex-col">
          <div className="md:col-span-2 xl:col-span-1">
            <SortingCodeBlock
              codeByLang={codeByLang}
              availableLangs={availableCodeLangs}
              codeLang={effectiveCodeLang}
              activeCodeLine={activeCodeLine}
              onSelectLang={(nextLang: string) => {
                setCodeLang(nextLang);
                setPersistedLang(nextLang);
              }}
            />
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
                    {String(complexity.avg ?? complexity.average ?? '—')}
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
                    {String(complexityNote)}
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
