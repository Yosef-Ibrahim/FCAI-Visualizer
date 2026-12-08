// @ts-check

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import EChartsPanelCanvas from '@/components/shared/EChartsPanelCanvas';
import { buildHeapArrayOption, buildHeapTreeOption } from '@/utils/heapEchartsMapper';
import { useViewportMode } from '@/hooks/useViewportMode';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */

/**
 * @typedef {Object} HeapVisualizerPanelProps
 * @property {'light' | 'dark'} theme Active document theme.
 * @property {number[]} initialArray
 * @property {string[]} elementIds
 * @property {number} speedMs
 * @property {number} stepIndex
 * @property {SortingStep[]} steps
 * @property {SortingStep | null} activeStep
 */

/**
 * Formats the Heap Sort phase key into a human-readable badge label.
 *
 * @param {'build-heap' | 'heapify' | 'extract-max' | 'complete' | string | undefined} phase
 * @returns {string}
 */
function formatHeapPhaseLabel(phase: string | undefined): string {
  switch (phase) {
    case 'build-heap':
      return 'Building Max-Heap';
    case 'heapify':
      return 'Sift Down / Heapify';
    case 'extract-max':
      return 'Extract Max & Swap';
    case 'complete':
      return 'Sorting Complete';
    default:
      return 'Max-Heap Ready';
  }
}

/**
 * Dual Synchronized Visualization Panel for Heap Sort:
 * Top: Complete Binary Max-Heap Tree (ECharts `graph`).
 * Bottom: Partitioned Array Bar Chart (ECharts `bar`).
 *
 * @param {HeapVisualizerPanelProps} props
 * @returns {import('react').ReactElement}
 */
export interface HeapVisualizerPanelProps {
  theme: string;
  initialArray: number[];
  elementIds: string[];
  speedMs: number;
  stepIndex: number;
  steps: Array<import('@/utils/sortingEchartsMapper').SortingStep>;
  activeStep: (import('@/utils/sortingEchartsMapper').SortingStep & { phase?: string; heap?: { heapSize?: number }; heapSize?: number }) | null | undefined;
}

export default function HeapVisualizerPanel({
  theme,
  initialArray,
  elementIds,
  speedMs,
  stepIndex,
  steps,
  activeStep,
}: HeapVisualizerPanelProps) {
  const viewportMode = useViewportMode();
  const totalSteps = steps.length;

  const totalCount = (activeStep?.arr ?? initialArray).length;
  const heapSize = activeStep?.heap?.heapSize ?? activeStep?.heapSize ?? totalCount;
  const treeNotMerge =
    stepIndex <= 0 ||
    activeStep?.phase === 'extract-max' ||
    activeStep?.phase === 'complete';

  const mapperOptions = useMemo(
    () => ({ initialArray, elementIds, theme, viewportMode }),
    [initialArray, elementIds, theme, viewportMode],
  );

  const treeOption = useMemo(
    () => buildHeapTreeOption(activeStep, speedMs, mapperOptions),
    [activeStep, speedMs, mapperOptions],
  );
  const arrayOption = useMemo(
    () => buildHeapArrayOption(activeStep, speedMs, mapperOptions),
    [activeStep, speedMs, mapperOptions],
  );

  const sortedCount = Math.max(0, totalCount - heapSize);
  const phaseLabel = formatHeapPhaseLabel(activeStep?.heap?.phase ?? activeStep?.phase);

  return (
    <div className="flex flex-1 flex-col gap-3 min-w-0">
      <Card size="sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-2.5">
          <CardTitle className="text-sm font-medium">
            Heap Sort — Dual Tree &amp; Array View
          </CardTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="default">{phaseLabel}</Badge>
            <Badge variant="outline" className="tabular-nums">
              Heap: {heapSize}
            </Badge>
            <Badge variant="outline" className="tabular-nums">
              Sorted: {sortedCount}
            </Badge>
            <Badge variant="secondary" className="tabular-nums">
              {stepIndex < 0 ? 0 : stepIndex + 1} / {totalSteps}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-3 pt-3">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full border-2 border-[#f59e0b]" />
              Root (Max)
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full bg-[#3b82f6]" />
              Parent
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full bg-[#f59e0b]" />
              Children
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full bg-[#ef4444]" />
              Swapping
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full bg-[#10b981]" />
              Sorted
            </Badge>
          </div>

          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                1. Complete Binary Max-Heap Tree
              </CardTitle>
              <Badge variant="outline" className="tabular-nums">
                Active Nodes: {heapSize}
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={treeOption}
                notMerge={treeNotMerge}
                ariaLabel="Heap Sort Binary Max-Heap Tree"
                className="h-48 sm:h-60 w-full"
              />
            </CardContent>
          </Card>

          <Separator />

          <Card size="sm" className="bg-muted/20">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                2. Partitioned Array (Active Heap vs. Sorted)
              </CardTitle>
              <Badge variant="outline" className="tabular-nums">
                0..{Math.max(0, heapSize - 1)} | {heapSize}..{Math.max(0, totalCount - 1)}
              </Badge>
            </CardHeader>
            <CardContent className="pt-1">
              <EChartsPanelCanvas
                option={arrayOption}
                ariaLabel="Heap Sort Partitioned Array Bar Chart"
                className="h-36 sm:h-44 w-full"
              />
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
