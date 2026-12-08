// @ts-check

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import EChartsPanelCanvas from '@/components/shared/EChartsPanelCanvas';
import {
  mapRadixArrayOption,
  mapRadixBucketsOption,
} from '@/utils/radixEchartsMapper';
import { useViewportMode } from '@/hooks/useViewportMode';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */

/**
 * @typedef {Object} RadixSortPanelsProps
 * @property {'light' | 'dark'} theme Active document theme.
 * @property {number[]} initialArray
 * @property {number} speedMs
 * @property {number} stepIndex
 * @property {SortingStep[]} steps
 * @property {SortingStep | null} activeStep
 */

/**
 * Formats a numeric `digitPlace` into a human-readable badge label.
 *
 * @param {number} digitPlace
 * @returns {string}
 */
function formatDigitPlaceBadge(digitPlace: number): string {
  if (digitPlace === 1) return '1s Place';
  if (digitPlace === 10) return '10s Place';
  if (digitPlace === 100) return '100s Place';
  return `${digitPlace}s Place`;
}

/**
 * 2-Panel Apache ECharts layout for Radix Sort:
 * Top: Main Array with Rich Text active-digit highlighting.
 * Bottom: 10-Bucket (0-9) stacked distribution & collection chart.
 *
 * @param {RadixSortPanelsProps} props
 * @returns {import('react').ReactElement}
 */
export interface RadixSortPanelsProps {
  theme: string;
  initialArray: number[];
  speedMs: number;
  stepIndex: number;
  steps: Array<import('@/utils/sortingEchartsMapper').SortingStep>;
  activeStep: (import('@/utils/sortingEchartsMapper').SortingStep & { phaseDescription?: string }) | null | undefined;
}

export default function RadixSortPanels({
  theme,
  initialArray,
  speedMs,
  stepIndex,
  steps,
  activeStep,
}: RadixSortPanelsProps) {
  const viewportMode = useViewportMode();
  const totalSteps = steps.length;

  const mapperOptions = useMemo(
    () => ({ initialArray, speedMs, theme, viewportMode }),
    [initialArray, speedMs, theme, viewportMode],
  );

  const arrayOption = useMemo(
    () => mapRadixArrayOption(activeStep, mapperOptions),
    [activeStep, mapperOptions],
  );
  const bucketsOption = useMemo(
    () => mapRadixBucketsOption(activeStep, mapperOptions),
    [activeStep, mapperOptions],
  );

  const digitPlace = activeStep?.digitPlace ?? 1;
  const phaseLabel = activeStep?.phaseDescription || 'Ready for LSD Pass';

  return (
    <div className="flex flex-1 flex-col gap-3 min-w-0">
      <Card size="sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-2.5">
          <CardTitle className="text-sm font-medium">
            Radix Sort — Digit &amp; Bucket View
          </CardTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="default">{formatDigitPlaceBadge(digitPlace)}</Badge>
            <Badge variant="outline">{phaseLabel}</Badge>
            <Badge variant="secondary" className="tabular-nums">
              {stepIndex < 0 ? 0 : stepIndex + 1} / {totalSteps}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-3">
          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Main Array (Active Digit Highlighted)
              </CardTitle>
              <Badge variant="outline">
                n = {initialArray.length}
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={arrayOption}
                ariaLabel="Radix Sort Main Array"
                className="h-36 sm:h-44 w-full"
              />
            </CardContent>
          </Card>

          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Digit Buckets (0–9)
              </CardTitle>
              <Badge variant="outline">
                {activeStep && activeStep.activeBucket !== undefined && activeStep.activeBucket >= 0
                  ? `Active Bucket [${activeStep.activeBucket}]`
                  : 'FIFO Queues'}
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={bucketsOption}
                ariaLabel="Radix Sort Digit Buckets 0 to 9"
                className="h-44 sm:h-52 w-full"
              />
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
