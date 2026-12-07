// @ts-check

import { useEffect, useMemo, useState } from 'react';
import EChartsPanelCanvas from '../../../components/shared/EChartsPanelCanvas';
import { useViewportMode } from '../../../hooks/useViewportMode';
import { mapSearchingStepToEChartsOption } from '../../../utils/searchingEchartsMapper';

function readDocumentTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/**
 * Searching playback scene for one Compare panel. Rendering only: the step
 * comes from the generated run.
 *
 * @param {{
 *   steps: any[],
 *   stepIndex: number,
 *   initialArray: number[],
 *   strategyName: string,
 *   ariaLabel: string,
 * }} props
 */
export interface CompareSearchingChartProps {
  steps: Array<import('../../../application/algorithms/searching/strategies/index').SearchingStep>;
  stepIndex: number;
  initialArray: number[];
  strategyName: string;
  ariaLabel: string;
}

export default function CompareSearchingChart({ steps, stepIndex, initialArray, strategyName, ariaLabel }: CompareSearchingChartProps) {
  const [theme, setTheme] = useState(readDocumentTheme);
  const viewportMode = useViewportMode();

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(readDocumentTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const activeStep = stepIndex >= 0 ? steps[stepIndex] ?? null : null;
  const option = useMemo(
    () => mapSearchingStepToEChartsOption(activeStep, {
      initialArray,
      strategyName,
      speedMs: 300,
      theme,
      viewportMode,
    }),
    [activeStep, initialArray, strategyName, theme, viewportMode],
  );

  return (
    <EChartsPanelCanvas
      option={option}
      notMerge
      ariaLabel={ariaLabel}
      className="h-full w-full min-h-[220px]"
    />
  );
}
