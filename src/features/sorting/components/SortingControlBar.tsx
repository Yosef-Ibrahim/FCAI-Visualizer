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
import { STEP_MSG_CLASS } from '../../../components/shared/classTokens';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
 * @property {SortingStrategyKey} strategyName
 * @property {number} arraySize
 * @property {number} speedLevel
 * @property {boolean} isPlaying
 * @property {number} stepIndex
 * @property {number} totalSteps
 * @property {import('@/application/algorithms/sorting/strategies/index.js').SortingStep | null} activeStep
 * @property {string} customInput
 * @property {number} minArraySize
 * @property {number} maxArraySize
 * @property {(algoId: SortingStrategyKey) => void} onStrategyChange Route-aware strategy change.
 * @property {(size: number) => void} onGenerateRandomArray
 * @property {(values: number[]) => void} onSetArray
 * @property {(size: number) => void} onArraySizeChange
 * @property {(speed: number) => void} onSpeedChange
 * @property {(value: string) => void} onCustomInputChange
 * @property {() => void} onTogglePlay
 * @property {() => void} onPrevStep
 * @property {() => void} onNextStep
 * @property {() => void} onReset
 */

/**
 * Control bar for the Sorting Visualizer built strictly with shadcn/ui primitives.
 *
 * @param {SortingControlBarProps} props
 * @returns {import('react').ReactElement}
 */
export interface SortingControlBarProps {
  algorithms: Record<string, { id?: string; name?: string }>;
  strategyName: string;
  arraySize: number;
  speedLevel: number;
  isPlaying: boolean;
  stepIndex: number;
  totalSteps: number;
  activeStep: (import('@/utils/sortingEchartsMapper').SortingStep & { msg?: string; msgKey?: string; msgParams?: Record<string, unknown> }) | null | undefined;
  customInput: string;
  minArraySize: number;
  maxArraySize: number;
  onStrategyChange: (algoId: string) => void;
  onGenerateRandomArray: (size: number) => void;
  onSetArray: (values: number[]) => void;
  onArraySizeChange: (size: number) => void;
  onSpeedChange: (speed: number) => void;
  onCustomInputChange: (value: string) => void;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
}

export default function SortingControlBar({
  algorithms,
  strategyName,
  arraySize,
  speedLevel,
  isPlaying,
  stepIndex,
  totalSteps,
  activeStep,
  customInput,
  minArraySize,
  maxArraySize,
  onStrategyChange,
  onGenerateRandomArray,
  onSetArray,
  onArraySizeChange,
  onSpeedChange,
  onCustomInputChange,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onReset,
}: SortingControlBarProps) {
  const t = useT();
  const [inputError, setInputError] = useState(false);

  const algorithmOptions = useMemo(
    /** @returns {SortingAlgorithmOption[]} */
    () =>
      Object.entries(algorithms).map(([key, data]) => ({
        id: /** @type {SortingStrategyKey} */ (key),
        label: t(`algorithms:${key}.name`, { defaultValue: (data as { name?: string }).name }),
      })),
    [algorithms, t],
  );

  const handleApplyCustom = () => {
    const raw = customInput.trim();
    const nums = raw.split(',').map((s: string) => Number.parseInt(s.trim(), 10));
    if (raw === '' || nums.some(Number.isNaN) || nums.length < 2) {
      setInputError(true);
      window.setTimeout(() => setInputError(false), 1200);
      return;
    }
    setInputError(false);
    onSetArray(nums);
  };

  const handleCustomKeyDown = (e: import('react').KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleApplyCustom();
    }
  };

  return (
    <TooltipProvider>
      <Card size="sm">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Strategy Selector + Randomize */}
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select value={strategyName} onValueChange={onStrategyChange}>
              <SelectTrigger className="min-w-0 flex-1 sm:w-48 sm:flex-none">
                <SelectValue
                  placeholder={t('algorithms:bubble.name', { defaultValue: 'Select algorithm' })}
                />
              </SelectTrigger>
              <SelectContent align="start" className="p-1">
                {algorithmOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id} className="py-2 pl-2 pr-8">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => onGenerateRandomArray(arraySize)}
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
              onChange={(e) => onCustomInputChange(e.target.value)}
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
                  if (typeof next === 'number') onArraySizeChange(next);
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
                  if (typeof next === 'number') onSpeedChange(next);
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
              <div className={`${STEP_MSG_CLASS} w-full sm:w-auto`} role="status" aria-live="polite">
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
                    onClick={onPrevStep}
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
                onClick={onTogglePlay}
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
                    onClick={onNextStep}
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
                onClick={onReset}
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
