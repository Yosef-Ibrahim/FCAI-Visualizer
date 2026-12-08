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
import { STEP_MSG_CLASS } from '../../../components/shared/classTokens';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

/**
 * @typedef {Object} SearchingAlgorithmOption
 * @property {string} id Strategy key.
 * @property {string} label Display name.
 */

/**
 * @typedef {import('@/domain/algorithms/Step.js').Step & { found?: boolean, foundIdx?: number }} SearchingStep
 *
 * @typedef {Object} SearchingControlsProps
 * @property {Record<string, { name: string }>} algorithms Search options.
 * @property {string} strategyName
 * @property {number} arraySize
 * @property {string | number} target
 * @property {boolean} isPlaying
 * @property {number} speedLevel
 * @property {number} stepIndex
 * @property {number} totalSteps
 * @property {string} customInput
 * @property {number} minArraySize
 * @property {number} maxArraySize
 * @property {SearchingStep | null} activeStep
 * @property {(name: string) => void} onStrategyChange Route-aware strategy switch.
 * @property {(size: number) => void} onArraySizeChange
 * @property {(value: string) => void} onCustomInputChange
 * @property {(value: string) => void} onTargetChange
 * @property {(speed: number) => void} onSpeedChange
 * @property {(size: number) => void} onGenerateRandomArray
 * @property {(input: string) => boolean} onApplyCustomInput
 * @property {() => void} onTogglePlay
 * @property {() => void} onReset
 * @property {() => void} onNextStep
 * @property {() => void} onPrevStep
 */

/** Shared pill shape for the search result badge. */
const RESULT_BADGE_CLASS = [
  'inline-flex items-center gap-1.5 rounded-[20px] border px-3 py-1',
  'font-mono text-xs font-semibold animate-[fadeIn_0.3s_ease]',
].join(' ');

const FOUND_BADGE_CLASS = `${RESULT_BADGE_CLASS} border-accent-3 bg-[color-mix(in_srgb,var(--accent3)_15%,transparent)] text-accent-3`;

const MISSING_BADGE_CLASS = `${RESULT_BADGE_CLASS} border-accent-2 bg-[color-mix(in_srgb,var(--accent2)_15%,transparent)] text-accent-2`;

/**
 * shadcn/ui control bar for the Searching Visualizer matching SortingControlBar's layout.
 *
 * @param {SearchingControlsProps} props
 * @returns {import('react').ReactElement}
 */
export interface SearchingControlsProps {
  algorithms: Record<string, { name?: string }>;
  strategyName: string;
  arraySize: number;
  target: number | string;
  isPlaying: boolean;
  speedLevel: number;
  stepIndex: number;
  totalSteps: number;
  customInput: string;
  minArraySize: number;
  maxArraySize: number;
  activeStep: (import('../../../domain/algorithms/Step').StepParams & { foundIdx?: number | null; msgKey?: string; msgParams?: Record<string, unknown> }) | null | undefined;
  onStrategyChange: (name: string) => void;
  onArraySizeChange: (size: number) => void;
  onCustomInputChange: (value: string) => void;
  onTargetChange: (value: string) => void;
  onSpeedChange: (speed: number) => void;
  onGenerateRandomArray: (size: number) => void;
  onApplyCustomInput: (input: string) => boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
}

export default function SearchingControls({
  algorithms,
  strategyName,
  arraySize,
  target,
  isPlaying,
  speedLevel,
  stepIndex,
  totalSteps,
  customInput,
  minArraySize,
  maxArraySize,
  activeStep,
  onStrategyChange,
  onArraySizeChange,
  onCustomInputChange,
  onTargetChange,
  onSpeedChange,
  onGenerateRandomArray,
  onApplyCustomInput,
  onTogglePlay,
  onReset,
  onNextStep,
  onPrevStep,
}: SearchingControlsProps) {
  const t = useT();
  const { locale } = useLocale();
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inputError, setInputError] = useState(false);

  useEffect(() => () => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
  }, []);

  const algorithmOptions = useMemo(
    /** @returns {SearchingAlgorithmOption[]} */
    () =>
      Object.entries(algorithms).map(([key, data]) => ({
        id: key,
        label: t(`algorithms:${key}.name`, { defaultValue: (data as { name?: string }).name }),
      })),
    [algorithms, t],
  );

  const flashInputError = () => {
    setInputError(true);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => setInputError(false), 1200);
  };

  const handleApplyCustom = () => {
    if (!onApplyCustomInput(customInput)) flashInputError();
  };

  const resultFound = activeStep?.found;
  const resultIdx = activeStep?.foundIdx ?? -1;

  return (
    <TooltipProvider>
      <Card size="sm" className="searching-controls-card">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Strategy Selector + Randomize */}
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select value={strategyName} onValueChange={onStrategyChange}>
              <SelectTrigger className="min-w-0 flex-1 sm:w-48 sm:flex-none">
                <SelectValue placeholder={t('searching:title')} />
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
            <Edit3 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Input
              type="text"
              className="h-8 min-w-0 flex-1 text-xs sm:h-7 sm:w-44 sm:flex-none"
              aria-invalid={inputError}
              placeholder={t('actions.customInputPlaceholder')}
              value={customInput}
              onChange={(event) => onCustomInputChange(event.target.value)}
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
                onChange={(event) => onTargetChange(event.target.value)}
                placeholder="?"
                min="0"
              />
              {resultFound === true && (
                <Badge className={FOUND_BADGE_CLASS} variant="outline">
                  {t('searching:result.foundAt', { index: formatNumber(resultIdx, locale) })}
                </Badge>
              )}
              {resultFound === false && (
                <Badge className={MISSING_BADGE_CLASS} variant="outline">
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
                min={minArraySize}
                max={maxArraySize}
                step={1}
                value={[arraySize]}
                onValueChange={(values) => {
                  const next = Array.isArray(values) ? values[0] : values;
                  if (typeof next === 'number') onArraySizeChange(next);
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
                  if (typeof next === 'number') onSpeedChange(next);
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
                    onClick={() => {
                      if (!isPlaying) onPrevStep();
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
                    onClick={() => {
                      if (!isPlaying) onNextStep();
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
