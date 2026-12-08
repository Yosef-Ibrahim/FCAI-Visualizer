// @ts-check

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import EChartsPanelCanvas from '@/components/shared/EChartsPanelCanvas';
import {
  mapCountingFrequencyOption,
  mapCountingInputOption,
  mapCountingOutputOption,
} from '@/utils/countingEchartsMapper';
import { useViewportMode } from '@/hooks/useViewportMode';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */

/**
 * @typedef {Object} CountingSortPanelsProps
 * @property {'light' | 'dark'} theme Active document theme.
 * @property {number[]} initialArray
 * @property {number} speedMs
 * @property {number} stepIndex
 * @property {SortingStep[]} steps
 * @property {SortingStep | null} activeStep
 */

/**
 * 3-tier synchronized Apache ECharts layout for Counting Sort:
 * Input Array -> Frequency/Cumulative Count Array -> Output Array.
 *
 * @param {CountingSortPanelsProps} props
 * @returns {import('react').ReactElement}
 */
export interface CountingSortPanelsProps {
  theme: string;
  initialArray: number[];
  speedMs: number;
  stepIndex: number;
  steps: Array<import('@/utils/sortingEchartsMapper').SortingStep>;
  activeStep: (import('@/utils/sortingEchartsMapper').SortingStep & { phaseDescription?: string }) | null | undefined;
}

export default function CountingSortPanels({
  theme,
  initialArray,
  speedMs,
  stepIndex,
  steps,
  activeStep,
}: CountingSortPanelsProps) {
  const viewportMode = useViewportMode();
  const totalSteps = steps.length;

  const mapperOptions = useMemo(
    () => ({ initialArray, speedMs, theme, viewportMode }),
    [initialArray, speedMs, theme, viewportMode],
  );

  const inputOption = useMemo(
    () => mapCountingInputOption(activeStep, mapperOptions),
    [activeStep, mapperOptions],
  );
  const frequencyOption = useMemo(
    () => mapCountingFrequencyOption(activeStep, mapperOptions),
    [activeStep, mapperOptions],
  );
  const outputOption = useMemo(
    () => mapCountingOutputOption(activeStep, mapperOptions),
    [activeStep, mapperOptions],
  );

  const phaseLabel = activeStep?.phaseDescription || 'Ready to Count';

  return (
    <div className="flex flex-1 flex-col gap-3 min-w-0">
      <Card size="sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-2.5">
          <CardTitle className="text-sm font-medium">
            Counting Sort — 3-Tier Array View
          </CardTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="default">{phaseLabel}</Badge>
            <Badge variant="secondary" className="tabular-nums">
              {stepIndex < 0 ? 0 : stepIndex + 1} / {totalSteps}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-3">
          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                1. Input Array (Read &amp; Highlight Active)
              </CardTitle>
              <Badge variant="outline">
                n = {initialArray.length}
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={inputOption}
                ariaLabel="Counting Sort Input Array"
                className="h-28 sm:h-36 w-full"
              />
            </CardContent>
          </Card>

          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                2. Frequency / Cumulative Count Array (0..max)
              </CardTitle>
              <Badge variant="outline">
                Prefix Sum &amp; Indices
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={frequencyOption}
                ariaLabel="Counting Sort Frequency Array"
                className="h-28 sm:h-36 w-full"
              />
            </CardContent>
          </Card>

          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                3. Output Array (Right-to-Left Stable Placement)
              </CardTitle>
              <Badge variant="outline">
                Sorted Output
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={outputOption}
                ariaLabel="Counting Sort Output Array"
                className="h-28 sm:h-36 w-full"
              />
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
