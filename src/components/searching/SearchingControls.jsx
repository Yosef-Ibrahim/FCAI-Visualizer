// @ts-check

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Edit3,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Square,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useLocale } from '@/hooks/useLocale';
import { useT } from '@/hooks/useT';
import { formatNumber } from '@/i18n/format';
import { stepText } from '@/i18n/stepText';
import { useVisualizerSearchingStore } from '@/store/useVisualizerSearchingStore';
import { MAX_ARRAY_SIZE, MIN_ARRAY_SIZE } from '@/store/searchingStoreUtils';

/**
 * @typedef {Object} SearchingAlgorithmOption
 * @property {string} id Strategy key.
 * @property {string} label Display name.
 */

/**
 * @typedef {Object} SearchingControlsProps
 * @property {Record<string, { name: string }>} algorithms Search options.
 * @property {(name: string) => void} onStrategyChange Route-aware strategy switch.
 */

/**
 * shadcn/ui control bar for the Searching Visualizer matching SortingControlBar's layout.
 *
 * @param {SearchingControlsProps} props
 * @returns {import('react').ReactElement}
 */
export default function SearchingControls({ algorithms, onStrategyChange }) {
  const t = useT();
  const { locale } = useLocale();
  const errorTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));
  const [inputError, setInputError] = useState(false);

  const strategyName = useVisualizerSearchingStore((s) => s.strategyName);
  const arraySize = useVisualizerSearchingStore((s) => s.arraySize);
  const target = useVisualizerSearchingStore((s) => s.target);
  const isPlaying = useVisualizerSearchingStore((s) => s.isPlaying);
  const speedLevel = useVisualizerSearchingStore((s) => s.speedLevel);
  const stepIndex = useVisualizerSearchingStore((s) => s.stepIndex);
  const totalSteps = useVisualizerSearchingStore((s) => s.steps.length);
  const customInput = useVisualizerSearchingStore((s) => s.customInput);
  const activeStep = useVisualizerSearchingStore((s) =>
    s.stepIndex >= 0 && s.steps[s.stepIndex] ? s.steps[s.stepIndex] : null,
  );

  const setArraySize = useVisualizerSearchingStore((s) => s.setArraySize);
  const setCustomInput = useVisualizerSearchingStore((s) => s.setCustomInput);
  const setTarget = useVisualizerSearchingStore((s) => s.setTarget);
  const setSpeed = useVisualizerSearchingStore((s) => s.setSpeed);
  const generateRandomArray = useVisualizerSearchingStore((s) => s.generateRandomArray);
  const applyCustomInput = useVisualizerSearchingStore((s) => s.applyCustomInput);
  const togglePlay = useVisualizerSearchingStore((s) => s.togglePlay);
  const reset = useVisualizerSearchingStore((s) => s.reset);
  const nextStep = useVisualizerSearchingStore((s) => s.nextStep);
  const prevStep = useVisualizerSearchingStore((s) => s.prevStep);

  useEffect(() => () => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
  }, []);

  const algorithmOptions = useMemo(
    /** @returns {SearchingAlgorithmOption[]} */
    () =>
      Object.entries(algorithms).map(([key, data]) => ({
        id: key,
        label: t(`algorithms:${key}.name`, { defaultValue: data.name }),
      })),
    [algorithms, t],
  );

  const selectedOption = useMemo(
    () => algorithmOptions.find((opt) => opt.id === strategyName) ?? algorithmOptions[0] ?? null,
    [algorithmOptions, strategyName],
  );

  const flashInputError = () => {
    setInputError(true);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => setInputError(false), 1200);
  };

  const handleApplyCustom = () => {
    if (!applyCustomInput(customInput)) flashInputError();
  };

  /** @param {SearchingAlgorithmOption | null} nextOption */
  const handleSelectAlgorithm = (nextOption) => {
    if (!nextOption) return;
    onStrategyChange(nextOption.id);
  };

  const resultFound = activeStep?.found;
  const resultIdx = activeStep?.foundIdx ?? -1;

  return (
    <TooltipProvider>
      <Card size="sm" className="searching-controls-card">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Strategy Selector + Randomize */}
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Combobox
              items={algorithmOptions}
              value={selectedOption}
              onValueChange={handleSelectAlgorithm}
              itemToStringLabel={(item) => (item ? item.label : '')}
            >
              <ComboboxInput
                className="min-w-0 flex-1 sm:w-48 sm:flex-none"
                placeholder={t('searching:title')}
              />
              <ComboboxContent>
                <ComboboxEmpty>No algorithm found.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item.id} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => generateRandomArray(arraySize)}
            >
              <RefreshCw />
              {t('actions.random')}
            </Button>
          </div>

          <Separator orientation="vertical" className="hidden h-6 xl:block" />

          {/* Custom Array Input */}
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Edit3 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Input
              type="text"
              className="h-8 min-w-0 flex-1 text-xs sm:h-7 sm:w-44 sm:flex-none"
              aria-invalid={inputError}
              placeholder={t('actions.customInputPlaceholder')}
              value={customInput}
              onChange={(event) => setCustomInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') handleApplyCustom();
              }}
              title={t('actions.customInputHint')}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="shrink-0"
              onClick={handleApplyCustom}
              title={t('actions.applyCustom')}
            >
              <Check />
              {t('actions.apply')}
            </Button>
          </div>

          <Separator orientation="vertical" className="hidden h-6 xl:block" />

          {/* Target Input + Array Size & Speed Sliders */}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="search-target" className="text-xs font-medium text-muted-foreground">
                {t('searching:target')}
              </label>
              <Input
                id="search-target"
                type="number"
                className="h-7 w-20 text-center font-mono text-xs"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder="?"
                min="0"
              />
              {resultFound === true && (
                <Badge className="search-result-badge found" variant="outline">
                  {t('searching:result.foundAt', { index: formatNumber(resultIdx, locale) })}
                </Badge>
              )}
              {resultFound === false && (
                <Badge className="search-result-badge not-found" variant="outline">
                  {t('searching:result.notFound')}
                </Badge>
              )}
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <span className="w-12 shrink-0 text-xs font-medium text-muted-foreground sm:w-auto">
                {t('actions.size')}
              </span>
              <Slider
                className="flex-1 sm:w-24 sm:flex-none"
                min={MIN_ARRAY_SIZE}
                max={MAX_ARRAY_SIZE}
                step={1}
                value={[arraySize]}
                onValueChange={(values) => {
                  const next = Array.isArray(values) ? values[0] : values;
                  if (typeof next === 'number') setArraySize(next);
                }}
                aria-label={t('actions.size')}
              />
              <Badge variant="secondary" className="tabular-nums shrink-0">
                {arraySize}
              </Badge>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <span className="w-12 shrink-0 text-xs font-medium text-muted-foreground sm:w-auto">
                {t('actions.speed')}
              </span>
              <Slider
                className="flex-1 sm:w-24 sm:flex-none"
                min={1}
                max={15}
                step={1}
                value={[speedLevel]}
                onValueChange={(values) => {
                  const next = Array.isArray(values) ? values[0] : values;
                  if (typeof next === 'number') setSpeed(next);
                }}
                aria-label={t('actions.speed')}
              />
              <Badge variant="secondary" className="tabular-nums shrink-0">
                {speedLevel}x
              </Badge>
            </div>
          </div>

          {/* Step Narration (Left) + Playback Controls (Right) */}
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            {activeStep ? (
              <div className="step-msg w-full sm:w-auto" role="status" aria-live="polite">
                {stepText(activeStep)}
              </div>
            ) : (
              <div className="hidden sm:block" />
            )}

            <div className="flex w-full flex-wrap items-center justify-end gap-1.5 sm:ml-auto sm:w-auto">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      if (!isPlaying) prevStep();
                    }}
                    disabled={isPlaying || stepIndex < 0}
                    aria-label={t('actions.stepBack')}
                  >
                    <SkipBack />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t('actions.stepBack')}</TooltipContent>
              </Tooltip>

              <Button
                type="button"
                variant={isPlaying ? 'destructive' : 'default'}
                size="sm"
                onClick={togglePlay}
                disabled={totalSteps === 0}
              >
                {isPlaying ? <Pause /> : <Play />}
                {isPlaying ? t('actions.pause') : t('actions.start')}
              </Button>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      if (!isPlaying) nextStep();
                    }}
                    disabled={isPlaying || stepIndex >= totalSteps - 1}
                    aria-label={t('actions.stepForward')}
                  >
                    <SkipForward />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t('actions.stepForward')}</TooltipContent>
              </Tooltip>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={reset}
              >
                <Square />
                {t('actions.reset')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
