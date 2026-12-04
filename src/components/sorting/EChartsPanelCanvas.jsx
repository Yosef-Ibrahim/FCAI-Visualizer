// @ts-check

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

/**
 * @typedef {Object} EChartsPanelCanvasProps
 * @property {import('echarts').EChartsCoreOption} option ECharts option object.
 * @property {string} ariaLabel Accessible label for the chart region.
 * @property {boolean} [notMerge] Whether to replace the entire ECharts option instead of merging.
 * @property {string} [className] Optional container height/layout classes.
 */

/**
 * Reusable Apache ECharts container with ResizeObserver and lifecycle cleanup.
 *
 * @param {EChartsPanelCanvasProps} props
 * @returns {import('react').ReactElement}
 */
export default function EChartsPanelCanvas({
  option,
  ariaLabel,
  notMerge = true,
  className = 'h-48 w-full',
}) {
  const containerRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const chartRef = useRef(/** @type {import('echarts').ECharts | null} */ (null));

  useEffect(() => {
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
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.setOption(option, { notMerge, lazyUpdate: false });
  }, [option, notMerge]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={className}
    />
  );
}
