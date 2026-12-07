// @ts-check

import { useEffect, useMemo, useState } from 'react';
import EChartsPanelCanvas from '@/components/shared/EChartsPanelCanvas';
import { mapSortingStepToEChartsOption } from '@/utils/sortingEchartsMapper';
import { buildHeapArrayOption } from '@/utils/heapEchartsMapper';
import { mapRadixArrayOption } from '@/utils/radixEchartsMapper';
import {
  mapCountingInputOption,
  mapCountingOutputOption,
} from '@/utils/countingEchartsMapper';
import { useViewportMode } from '@/hooks/useViewportMode';

/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */
/** @typedef {import('@/application/algorithms/sorting/strategies/index.js').SortingStrategyKey} SortingStrategyKey */

/**
 * Reads the current `data-theme` attribute from `<html>`.
 *
 * @returns {'light' | 'dark'}
 */
function readDocumentTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/**
 * Computes stable bar IDs at `stepIndex` by replaying `swap` pairs.
 *
 * @param {readonly SortingStep[]} steps
 * @param {number} stepIndex
 * @param {number} length
 * @returns {string[]}
 */
function computeElementIds(steps: readonly import('@/utils/sortingEchartsMapper').SortingStep[], stepIndex: number, length: number): string[] {
  const ids = Array.from({ length }, (_, idx) => `cmp-bar-${idx}`);
  if (stepIndex < 0 || steps.length === 0) return ids;
  const limit = Math.min(stepIndex, steps.length - 1);
  for (let k = 0; k <= limit; k++) {
    const s = steps[k];
    if (s && Array.isArray(s.swap) && s.swap.length === 2) {
      const [i, j] = s.swap;
      if (i >= 0 && j >= 0 && i < ids.length && j < ids.length) {
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
  }
  return ids;
}

/**
 * @typedef {Object} SortingCompareChartProps
 * @property {SortingStep[]} steps Pre-computed steps for the compared algorithm.
 * @property {number} stepIndex Current step index (-1 for initial array).
 * @property {number[]} initialArray Original unsorted input array.
 * @property {SortingStrategyKey} strategyName Sorting algorithm key.
 * @property {string} ariaLabel Accessible label for the chart.
 * @property {number} [speedMs] Animation duration budget in ms.
 */

/**
 * Lightweight Apache ECharts sorting renderer for `Compare.jsx` panels.
 *
 * @param {SortingCompareChartProps} props
 * @returns {import('react').ReactElement}
 */
export interface SortingCompareChartProps {
  steps: Array<import('@/utils/sortingEchartsMapper').SortingStep>;
  stepIndex: number;
  initialArray: number[];
  strategyName: string;
  ariaLabel: string;
  speedMs?: number;
}

export default function SortingCompareChart({
  steps,
  stepIndex,
  initialArray,
  strategyName,
  ariaLabel,
  speedMs = 300,
}: SortingCompareChartProps) {
  const [theme, setTheme] = useState(readDocumentTheme);
  const viewportMode = useViewportMode();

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

  const activeStep = stepIndex >= 0 && steps[stepIndex] ? steps[stepIndex] : null;
  const elementIds = useMemo(
    () => computeElementIds(steps, stepIndex, initialArray.length),
    [steps, stepIndex, initialArray.length],
  );

  const option = useMemo(() => {
    if (strategyName === 'heap') {
      return buildHeapArrayOption(activeStep, speedMs, {
        initialArray,
        theme,
        viewportMode,
      });
    }
    if (strategyName === 'radix') {
      return mapRadixArrayOption(activeStep, {
        initialArray,
        speedMs,
        theme,
        viewportMode,
      });
    }
    if (strategyName === 'counting') {
      const hasOutput = Boolean(activeStep?.outputArr?.some((v: number | null) => v !== null));
      return hasOutput
        ? mapCountingOutputOption(activeStep, { initialArray, speedMs, theme, viewportMode })
        : mapCountingInputOption(activeStep, { initialArray, speedMs, theme, viewportMode });
    }
    return mapSortingStepToEChartsOption(activeStep, {
      initialArray,
      elementIds,
      strategyName,
      speedMs,
      theme,
      viewportMode,
    });
  }, [activeStep, initialArray, elementIds, strategyName, speedMs, theme, viewportMode]);

  const notMerge =
    stepIndex <= 0 ||
    strategyName === 'heap' ||
    strategyName === 'radix' ||
    strategyName === 'counting';

  return (
    <EChartsPanelCanvas
      option={option}
      notMerge={notMerge}
      ariaLabel={ariaLabel}
      className="h-full w-full min-h-[220px]"
    />
  );
}
