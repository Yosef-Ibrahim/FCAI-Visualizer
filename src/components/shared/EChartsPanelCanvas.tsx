import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import * as echarts from 'echarts';
import type { ECharts, EChartsCoreOption } from 'echarts';

export interface EChartsPanelCanvasProps {
  /** ECharts option object. */
  option: EChartsCoreOption;
  /** Accessible label for the chart region. */
  ariaLabel: string;
  /** Whether to replace the entire ECharts option instead of merging. */
  notMerge?: boolean;
  /** Optional container height/layout classes. */
  className?: string;
}

/**
 * Reusable Apache ECharts container with ResizeObserver and lifecycle cleanup.
 */
export default function EChartsPanelCanvas({
  option,
  ariaLabel,
  notMerge = true,
  className = 'h-48 w-full',
}: EChartsPanelCanvasProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ECharts | null>(null);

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
