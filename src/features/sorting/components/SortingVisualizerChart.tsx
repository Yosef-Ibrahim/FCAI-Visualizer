// @ts-check

import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import CountingSortPanels from './CountingSortPanels';
import RadixSortPanels from './RadixSortPanels';
import HeapVisualizerPanel from './HeapVisualizerPanel';
import { mapSortingStepToEChartsOption } from '@/utils/sortingEchartsMapper';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */

/**
 * @typedef {Object} SortingVisualizerChartProps
 * @property {number[]} initialArray
 * @property {string[]} elementIds
 * @property {string} strategyName
 * @property {number} speedMs
 * @property {number} stepIndex
 * @property {SortingStep[]} steps
 */

/**
 * Reads the current `data-theme` attribute from `<html>`.
 *
 * @returns {'light' | 'dark'}
 */
function readDocumentTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/**
 * Apache ECharts visualization component for the Sorting Visualizer.
 * Routes to multi-panel layouts for Counting Sort and Radix Sort, and renders
 * the comparison-sort ECharts canvas with positional swap animation otherwise.
 *
 * @returns {import('react').ReactElement}
 */
export interface SortingVisualizerChartProps {
  initialArray: number[];
  elementIds: string[];
  strategyName: string;
  speedMs: number;
  stepIndex: number;
  steps: Array<import('@/utils/sortingEchartsMapper').SortingStep>;
}

export default function SortingVisualizerChart({
  initialArray,
  elementIds,
  strategyName,
  speedMs,
  stepIndex,
  steps,
}: SortingVisualizerChartProps) {
  const t = useT();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<import('echarts').ECharts | null>(null);
  const prevLayoutSignatureRef = useRef('');
  const [theme, setTheme] = useState(readDocumentTheme);
  const viewportMode = useViewportMode();

  const totalSteps = steps.length;
  const activeStep = stepIndex >= 0 && steps[stepIndex] ? steps[stepIndex] : null;

  const isSpecialLayout =
    strategyName === 'counting' || strategyName === 'radix' || strategyName === 'heap';

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(readDocumentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isSpecialLayout) return undefined;
    const el = containerRef.current;
    if (!el) return undefined;

    const chart = echarts.init(el);
    chartRef.current = chart;

    const resizeObserver = new ResizeObserver(() => {
      chart.resize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
      chartRef.current = null;
      prevLayoutSignatureRef.current = '';
    };
  }, [isSpecialLayout]);

  useEffect(() => {
    if (isSpecialLayout) return;
    const chart = chartRef.current;
    if (!chart) return;

    const layoutSignature = `single-${initialArray.length}`;
    const shouldReplaceAll = prevLayoutSignatureRef.current !== layoutSignature;
    prevLayoutSignatureRef.current = layoutSignature;

    const option = mapSortingStepToEChartsOption(activeStep, {
      initialArray,
      elementIds,
      strategyName,
      speedMs,
      theme,
      viewportMode,
    });

    // Preserve bar identities across steps (notMerge: false) so ECharts animates swaps horizontally.
    chart.setOption(option, { notMerge: shouldReplaceAll, lazyUpdate: false });
  }, [isSpecialLayout, activeStep, initialArray, elementIds, strategyName, speedMs, theme, viewportMode]);

  if (strategyName === 'counting') {
    return (
      <CountingSortPanels
        theme={theme}
        initialArray={initialArray}
        speedMs={speedMs}
        stepIndex={stepIndex}
        steps={steps}
        activeStep={activeStep}
      />
    );
  }

  if (strategyName === 'radix') {
    return (
      <RadixSortPanels
        theme={theme}
        initialArray={initialArray}
        speedMs={speedMs}
        stepIndex={stepIndex}
        steps={steps}
        activeStep={activeStep}
      />
    );
  }

  if (strategyName === 'heap') {
    return (
      <HeapVisualizerPanel
        theme={theme}
        initialArray={initialArray}
        elementIds={elementIds}
        speedMs={speedMs}
        stepIndex={stepIndex}
        steps={steps}
        activeStep={activeStep}
      />
    );
  }

  return (
    <Card className="flex flex-1 flex-col min-h-[280px] sm:min-h-[360px] lg:min-h-[400px] min-w-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-3">
        <CardTitle className="text-sm font-medium">
          {t('sorting:canvasAria', { defaultValue: 'Sorting Visualization' })}
        </CardTitle>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full bg-[#ff6584]" />
            Compare
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full bg-[#22c55e]" />
            Swap
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full bg-[#f59e0b]" />
            Pivot / Key
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full bg-[#6c63ff]" />
            Sorted
          </Badge>
          <Badge variant="secondary" className="tabular-nums">
            {stepIndex < 0 ? 0 : stepIndex + 1} / {totalSteps}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pt-3 min-h-[240px] sm:min-h-[300px]">
        <div
          ref={containerRef}
          role="img"
          aria-label={t('sorting:canvasAria')}
          className="h-full min-h-[240px] sm:min-h-[300px] w-full flex-1"
        />
      </CardContent>
    </Card>
  );
}
