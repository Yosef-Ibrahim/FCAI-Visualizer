// @ts-check

import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { LinearSearch, BinarySearch, JumpSearch } from '@/application/algorithms/searching';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SearchingControls from './components/SearchingControls';
import SearchingVisualizerChart from './components/SearchingVisualizerChart';
import SearchingCodeBlock from './components/SearchingCodeBlock';
import { useT } from '@/hooks/useT';
import { useVisualizerSearchingStore } from '@/store/useVisualizerSearchingStore';
import { MAX_ARRAY_SIZE, MIN_ARRAY_SIZE } from '@/store/searchingStoreUtils';
import { stepText } from '@/i18n/stepText';
import { hasTranslation } from '@/i18n/exists';

const SEARCH_KEYS = ['linear-search', 'binary-search', 'jump-search'];

const searchAlgorithms = Object.fromEntries(
  [new LinearSearch(), new BinarySearch(), new JumpSearch()]
    .filter((algorithm) => SEARCH_KEYS.includes(algorithm.id))
    .map((algorithm) => [algorithm.id, algorithm]),
);

/**
 * Searching Visualizer page — aligned with Sorting.jsx layout and Zustand playback orchestration.
 *
 * @returns {import('react').ReactElement}
 */
export default function Searching() {
  const { algo: urlAlgo } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const t = useT();

  const initialAlgo = urlAlgo && searchAlgorithms[urlAlgo] ? urlAlgo : 'linear-search';
  const initialAlgoRef = useRef(initialAlgo);
  const hasMountedRef = useRef(false);

  const setStrategy = useVisualizerSearchingStore((s) => s.setStrategy);
  const reset = useVisualizerSearchingStore((s) => s.reset);
  const nextStep = useVisualizerSearchingStore((s) => s.nextStep);
  const prevStep = useVisualizerSearchingStore((s) => s.prevStep);
  const arraySize = useVisualizerSearchingStore((s) => s.arraySize);
  const target = useVisualizerSearchingStore((s) => s.target);
  const isPlaying = useVisualizerSearchingStore((s) => s.isPlaying);
  const speedLevel = useVisualizerSearchingStore((s) => s.speedLevel);
  const speedMs = useVisualizerSearchingStore((s) => s.speedMs);
  const initialArray = useVisualizerSearchingStore((s) => s.initialArray);
  const steps = useVisualizerSearchingStore((s) => s.steps);
  const customInput = useVisualizerSearchingStore((s) => s.customInput);
  const codeLang = useVisualizerSearchingStore((s) => s.codeLang);
  const activeCodeLine = useVisualizerSearchingStore((s) => s.activeCodeLine);
  const setArraySize = useVisualizerSearchingStore((s) => s.setArraySize);
  const setCustomInput = useVisualizerSearchingStore((s) => s.setCustomInput);
  const setTarget = useVisualizerSearchingStore((s) => s.setTarget);
  const setSpeed = useVisualizerSearchingStore((s) => s.setSpeed);
  const generateRandomArray = useVisualizerSearchingStore((s) => s.generateRandomArray);
  const applyCustomInput = useVisualizerSearchingStore((s) => s.applyCustomInput);
  const togglePlay = useVisualizerSearchingStore((s) => s.togglePlay);
  const setCodeLang = useVisualizerSearchingStore((s) => s.setCodeLang);
  const algo = useVisualizerSearchingStore((s) => s.strategyName);
  const stepIndex = useVisualizerSearchingStore((s) => s.stepIndex);
  const activeStep = useVisualizerSearchingStore((s) =>
    s.stepIndex >= 0 && s.steps[s.stepIndex] ? s.steps[s.stepIndex] : null,
  );

  // Fresh state for every mount; clear it again when the route unmounts.
  useEffect(() => {
    hasMountedRef.current = true;
    useVisualizerSearchingStore.getState().initialize(initialAlgoRef.current);
    return () => {
      hasMountedRef.current = false;
      useVisualizerSearchingStore.getState().resetAll();
    };
  }, []);

  // URL-driven strategy sync (deep links and browser navigation).
  useEffect(() => {
    if (!hasMountedRef.current) return;
    if (urlAlgo && searchAlgorithms[urlAlgo] && urlAlgo !== algo) {
      setStrategy(urlAlgo);
    }
  }, [urlAlgo, algo, setStrategy]);

  // Playback loop. `nextStep` pauses itself when the trace is exhausted.
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => nextStep(), speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, speedMs, nextStep]);

  /** @param {string} nextAlgo */
  const handleStrategyChange = (nextAlgo) => {
    if (!searchAlgorithms[nextAlgo]) return;
    setStrategy(nextAlgo);
    const base = location.pathname.startsWith('/courses/data-structure/searching')
      ? '/courses/data-structure/searching'
      : '/searching';
    navigate(`${base}/${nextAlgo}`);
    reset();
  };

  const metadata = searchAlgorithms[algo];
  const algorithmName = t(`algorithms:${algo}.name`, {
    defaultValue: metadata?.name || t('searching:title'),
  });
  const complexity = metadata?.complexity;
  const complexityNote = algo
    ? t(`algorithms:${algo}.complexityNote`, { defaultValue: complexity?.note || '' })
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
    (hasTranslation(`algorithms:${algo}.explanation.intro`)
      ? t(`algorithms:${algo}.explanation.intro`)
      : '')
    || cleanBody
    || t('searching:descriptionFallback', { name: algorithmName });

  const codeByLang = metadata?.codeSnippets
    ? Object.fromEntries(
        Object.entries(metadata.codeSnippets).map(([codeLang, lines]) => [
          codeLang,
          (Array.isArray(lines) ? lines.join('\n') : String(lines ?? "")),
        ]),
      )
    : null;

  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 overflow-x-hidden bg-background p-3 pb-20 max-md:h-auto max-md:min-h-full sm:p-4 sm:pb-20 xl:pb-4">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 bg-[linear-gradient(135deg,var(--accent3),var(--accent))] bg-clip-text text-2xl text-transparent [font-family:var(--font-head)]">{algorithmName}</h2>
        <div aria-live="polite" className="sr-only">
          {activeStep ? stepText(activeStep) : ''}
        </div>
      </div>

      <SearchingControls
        algorithms={searchAlgorithms}
        strategyName={algo}
        arraySize={arraySize}
        target={target}
        minArraySize={MIN_ARRAY_SIZE}
        maxArraySize={MAX_ARRAY_SIZE}
        isPlaying={isPlaying}
        speedLevel={speedLevel}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        customInput={customInput}
        activeStep={activeStep}
        onStrategyChange={handleStrategyChange}
        onArraySizeChange={setArraySize}
        onCustomInputChange={setCustomInput}
        onTargetChange={setTarget}
        onSpeedChange={setSpeed}
        onGenerateRandomArray={generateRandomArray}
        onApplyCustomInput={applyCustomInput}
        onTogglePlay={togglePlay}
        onReset={reset}
        onNextStep={nextStep}
        onPrevStep={prevStep}
      />

      <div className="flex flex-1 flex-col gap-4 min-h-0 xl:flex-row">
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <SearchingVisualizerChart
            strategyName={algo}
            initialArray={initialArray}
            speedMs={speedMs}
            stepIndex={stepIndex}
            steps={steps}
          />
        </div>

        <aside className="grid w-full shrink-0 grid-cols-1 gap-4 md:grid-cols-2 xl:flex xl:w-[380px] xl:flex-col">
          <div className="md:col-span-2 xl:col-span-1">
            <SearchingCodeBlock
              codeByLang={codeByLang}
              codeLang={codeLang}
              activeCodeLine={activeCodeLine}
              onCodeLangChange={setCodeLang}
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
