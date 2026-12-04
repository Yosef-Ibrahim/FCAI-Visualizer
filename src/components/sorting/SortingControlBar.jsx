// @ts-check

import { useMemo, useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  getMaxArraySizeForStrategy,
  getMinArraySizeForStrategy,
  useVisualizerSortingStore,
} from '@/store/useVisualizerSortingStore';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStrategyKey} SortingStrategyKey */

/**
 * @typedef {Object} SortingAlgorithmOption
 * @property {SortingStrategyKey} id
 * @property {string} label
 */

/**
 * @typedef {Object} SortingControlBarProps
 * @property {Record<string, { id: string, name: string }>} algorithms Available sorting algorithm metadata map.
 * @property {(algoId: SortingStrategyKey) => void} [onStrategyChange] Optional callback for route synchronization.
 */

/**
 * Control bar for the Sorting Visualizer built strictly with shadcn/ui primitives.
 *
 * @param {SortingControlBarProps} props
 * @returns {import('react').ReactElement}
 */
export default function SortingControlBar({ algorithms, onStrategyChange }) {
  const t = useT();
  const [inputError, setInputError] = useState(false);

  const strategyName = useVisualizerSortingStore((s) => s.strategyName);
  const arraySize = useVisualizerSortingStore((s) => s.arraySize);
  const speedLevel = useVisualizerSortingStore((s) => s.speedLevel);
  const isPlaying = useVisualizerSortingStore((s) => s.isPlaying);
  const stepIndex = useVisualizerSortingStore((s) => s.stepIndex);
  const totalSteps = useVisualizerSortingStore((s) => s.steps.length);
  const activeStep = useVisualizerSortingStore((s) =>
    s.stepIndex >= 0 && s.steps[s.stepIndex] ? s.steps[s.stepIndex] : null,
  );
  const customInput = useVisualizerSortingStore((s) => s.customInput);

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

  const algorithmOptions = useMemo(
    /** @returns {SortingAlgorithmOption[]} */
    () =>
      Object.entries(algorithms).map(([key, data]) => ({
        id: /** @type {SortingStrategyKey} */ (key),
        label: t(`algorithms:${key}.name`, { defaultValue: data.name }),
      })),
    [algorithms, t],
  );

  const selectedOption = useMemo(
    () => algorithmOptions.find((opt) => opt.id === strategyName) ?? algorithmOptions[0] ?? null,
    [algorithmOptions, strategyName],
  );

  const minArraySize = getMinArraySizeForStrategy(strategyName);
  const maxArraySize = getMaxArraySizeForStrategy(strategyName);

  const handleApplyCustom = () => {
    const raw = customInput.trim();
    const nums = raw.split(',').map((s) => Number.parseInt(s.trim(), 10));
    if (raw === '' || nums.some(Number.isNaN) || nums.length < 2) {
      setInputError(true);
      window.setTimeout(() => setInputError(false), 1200);
      return;
    }
    setInputError(false);
    setArray(nums);
  };

  /** @param {import('react').KeyboardEvent<HTMLInputElement>} e */
  const handleCustomKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleApplyCustom();
    }
  };

  /** @param {SortingAlgorithmOption | null} nextOption */
  const handleSelectAlgorithm = (nextOption) => {
    if (!nextOption) return;
    setStrategy(nextOption.id);
    if (onStrategyChange) {
      onStrategyChange(nextOption.id);
    }
  };

  return (
    <TooltipProvider>
      <Card size="sm">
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
                placeholder={t('algorithms:bubble.name', { defaultValue: 'Select algorithm' })}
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
            <Edit3 className="size-3.5 text-muted-foreground shrink-0" />
            <Input
              type="text"
              className="h-8 min-w-0 flex-1 text-xs sm:h-7 sm:w-44 sm:flex-none"
              aria-invalid={inputError}
              placeholder={t('actions.customInputPlaceholder')}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={handleCustomKeyDown}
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

          {/* Array Size & Speed Sliders */}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <span className="w-12 shrink-0 text-xs font-medium text-muted-foreground sm:w-auto">
                {t('actions.size')}
              </span>
              <Slider
                className="flex-1 sm:w-24 sm:flex-none"
                min={minArraySize}
                max={maxArraySize}
                step={1}
                value={[arraySize]}
                onValueChange={(vals) => {
                  const next = Array.isArray(vals) ? vals[0] : vals;
                  if (typeof next === 'number') setArraySize(next);
                }}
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
                onValueChange={(vals) => {
                  const next = Array.isArray(vals) ? vals[0] : vals;
                  if (typeof next === 'number') setSpeed(next);
                }}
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
                    onClick={prevStep}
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
                    onClick={nextStep}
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
