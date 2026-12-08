import type { SortingStep } from '../application/algorithms/sorting/strategies/index';
import type { SortingMapperOptions } from './sortingEchartsMapper';
import type { EChartsCoreOption } from 'echarts';

import { computeHeapTreeLayout } from './heapTreeLayout';
import {
  computeAnimationDuration,
  resolveChartFontSizes,
  resolveSortingPalette,
} from './sortingEchartsMapper';

/** @typedef {import('../application/algorithms/sorting/strategies/index').SortingStep} SortingStep */

/**
 * Subtle depth-based border/fill accents to help learners map tree levels to flat array indices.
 *
 * @type {readonly string[]}
 */
const LEVEL_ACCENTS: readonly string[] = ['#6366f1', '#0ea5e9', '#14b8a6', '#8b5cf6', '#ec4899', '#64748b'];

/**
 * Resolves Heap Sort node/bar color & border styling from the current step state.
 *
 * @param {number} idx
 * @param {number} depth
 * @param {SortingStep | null} step
 * @param {number} heapSize
 * @param {'light' | 'dark'} theme
 * @returns {{ fill: string, borderColor: string, borderWidth: number }}
 */
function resolveHeapNodeStyle(idx: number, depth: number, step: SortingStep | null | undefined, heapSize: number, theme?: string): { fill: string; borderColor: string; borderWidth: number; } {
  const palette = resolveSortingPalette(theme);
  const swapSet = new Set(step?.swapping ?? step?.swap ?? []);
  const childrenSet = new Set(step?.heap?.childrenIndices ?? step?.childrenIndices ?? []);
  const parentIndex = step?.heap?.parentIndex ?? step?.parentIndex ?? null;
  const sortedSet = new Set(step?.sorted ?? []);
  const levelColor = LEVEL_ACCENTS[depth % LEVEL_ACCENTS.length];

  if (idx >= heapSize || sortedSet.has(idx)) {
    return {
      fill: '#10b981',
      borderColor: '#059669',
      borderWidth: 1.5,
    };
  }

  if (swapSet.has(idx)) {
    return {
      fill: '#ef4444',
      borderColor: '#dc2626',
      borderWidth: 2.5,
    };
  }

  if (parentIndex === idx) {
    return {
      fill: '#3b82f6',
      borderColor: idx === 0 ? '#f59e0b' : '#2563eb',
      borderWidth: idx === 0 ? 3 : 2,
    };
  }

  if (childrenSet.has(idx)) {
    return {
      fill: '#f59e0b',
      borderColor: '#d97706',
      borderWidth: 2,
    };
  }

  if (idx === 0) {
    return {
      fill: palette.defaultBar,
      borderColor: '#f59e0b',
      borderWidth: 3,
    };
  }

  return {
    fill: palette.defaultBar,
    borderColor: levelColor,
    borderWidth: 1.5,
  };
}

/**
 * Builds an Apache ECharts `graph` option for the Binary Max-Heap Tree.
 * Sorted nodes (`index >= heapSize`) are detached from the active tree.
 *
 * @param {SortingStep | null} step
 * @param {number} speedMs
 * @param {{ initialArray?: readonly number[], elementIds?: readonly string[], theme?: 'light' | 'dark', viewportMode?: 'mobile' | 'tablet' | 'desktop' }} [options]
 * @returns {EChartsCoreOption}
 */
export function buildHeapTreeOption(step: SortingStep | null | undefined, speedMs: number, options: SortingMapperOptions = {}): EChartsCoreOption {
  const { initialArray = [], elementIds = [], theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);

  const nodeSizing =
    viewportMode === 'mobile'
      ? { root: 24, node: 20, valFont: 7, idxFont: 5.5, valLine: 8, idxLine: 6 }
      : viewportMode === 'tablet'
        ? { root: 30, node: 26, valFont: 8.5, idxFont: 6.5, valLine: 10, idxLine: 8 }
        : { root: 44, node: 38, valFont: 12, idxFont: 9, valLine: 14, idxLine: 11 };

  const arr = step?.arr ?? initialArray;
  const heapSize = step?.heap?.heapSize ?? step?.heapSize ?? arr.length;
  const layout = computeHeapTreeLayout(heapSize);

  const graphNodes = layout.nodes.map(({ index, depth, x, y }) => {
    const val = arr[index];
    const style = resolveHeapNodeStyle(index, depth, step, heapSize, theme);
    const isRoot = index === 0;
    const nodeId = elementIds[index] ?? String(index);

    return {
      id: nodeId,
      name: `${val}`,
      x,
      y,
      symbolSize: isRoot ? nodeSizing.root : nodeSizing.node,
      value: val,
      itemStyle: {
        color: style.fill,
        borderColor: style.borderColor,
        borderWidth: style.borderWidth,
      },
      label: {
        show: true,
        position: 'inside',
        formatter: `{val|${val}}\n{idx|[${index}]}`,
        rich: {
          val: {
            color: style.fill === palette.defaultBar ? palette.text : '#ffffff',
            fontSize: nodeSizing.valFont,
            fontWeight: 700,
            fontFamily: 'JetBrains Mono, monospace',
            lineHeight: nodeSizing.valLine,
          },
          idx: {
            color: style.fill === palette.defaultBar ? palette.text : 'rgba(255,255,255,0.85)',
            fontSize: nodeSizing.idxFont,
            fontFamily: 'JetBrains Mono, monospace',
            lineHeight: nodeSizing.idxLine,
          },
        },
      },
    };
  });

  const graphLinks = layout.edges.map((edge) => ({
    source: elementIds[Number(edge.source)] ?? edge.source,
    target: elementIds[Number(edge.target)] ?? edge.target,
    lineStyle: {
      color: palette.subtle,
      width: 2,
      curveness: 0,
    },
  }));

  return {
    animation: true,
    animationDuration: 220,
    animationDurationUpdate: animDuration,
    animationEasingUpdate: 'cubicOut' as const,
    tooltip: {
      trigger: 'item',
      backgroundColor: palette.tooltipBg,
      borderColor: palette.tooltipBorder,
      textStyle: { color: palette.text },
      formatter: (params: { dataType?: string; data?: { id?: string; value?: number; nodeIndex?: number; depth?: number } }) => {
        if (params.dataType === 'node' && params.data) {
          return `Index [${params.data.id}]: <b>${params.data.value}</b>${params.data.id === '0' ? ' (Max Root)' : ''}`;
        }
        return '';
      },
    },
    series: [
      {
        type: 'graph',
        layout: 'none',
        symbol: 'circle',
        symbolKeepAspect: true,
        roam: false,
        left: '4%',
        right: '4%',
        top: '10%',
        bottom: '10%',
        edgeSymbol: ['none', 'none'],
        data: graphNodes,
        links: graphLinks,
        emphasis: {
          focus: 'adjacency',
        },
      },
    ],
  };
}

/**
 * Builds an Apache ECharts `bar` option for the Partitioned Array Bar Chart,
 * separating Active Heap (`0..heapSize-1`) from Sorted Partition (`heapSize..n-1`).
 *
 * @param {SortingStep | null} step
 * @param {number} speedMs
 * @param {{ initialArray?: readonly number[], theme?: 'light' | 'dark', viewportMode?: 'mobile' | 'tablet' | 'desktop' }} [options]
 * @returns {EChartsCoreOption}
 */
export function buildHeapArrayOption(step: SortingStep | null | undefined, speedMs: number, options: SortingMapperOptions = {}): EChartsCoreOption {
  const { initialArray = [], theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const arr = step?.arr ?? initialArray;
  const heapSize = step?.heap?.heapSize ?? step?.heapSize ?? arr.length;
  const maxVal = Math.max(1, ...arr.map((v: number) => Number(v) || 0));

  const seriesData = arr.map((val: number, idx: number) => {
    const depth = Math.floor(Math.log2(idx + 1));
    const style = resolveHeapNodeStyle(idx, depth, step, heapSize, theme);
    return {
      value: val,
      itemStyle: {
        color: style.fill,
        borderColor: style.borderColor,
        borderWidth: style.borderWidth,
        borderRadius: [4, 4, 0, 0],
      },
    };
  });

  const markLineData =
    heapSize > 0 && heapSize < arr.length
      ? [
          {
            xAxis: heapSize - 0.5,
            lineStyle: {
              color: '#10b981',
              type: 'dashed',
              width: 2,
            },
            label: {
              formatter: 'Heap | Sorted',
              color: '#10b981',
              fontSize: fonts.markLine,
              fontWeight: 600,
              position: 'end',
              distance: 6,
            },
          },
        ]
      : [];

  return {
    animation: true,
    animationDuration: 220,
    animationDurationUpdate: animDuration,
    animationEasingUpdate: 'cubicOut' as const,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: palette.tooltipBg,
      borderColor: palette.tooltipBorder,
      textStyle: { color: palette.text },
    },
    grid: {
      left: '3%',
      right: '3%',
      top: '24%',
      bottom: '14%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: arr.map((_: unknown, idx: number) => String(idx)),
      axisLabel: { color: palette.text, fontSize: fonts.axisLabel },
      axisLine: { lineStyle: { color: palette.subtle } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: Math.ceil(maxVal * 1.2),
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: true, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
    },
    series: [
      {
        name: 'Heap Array',
        type: 'bar',
        barMaxWidth: 42,
        data: seriesData,
        label: {
          show: arr.length <= 32,
          position: 'top',
          color: palette.text,
          fontSize: fonts.barLabel,
          fontWeight: 600,
        },
        markLine: {
          symbol: ['none', 'none'],
          silent: true,
          data: markLineData,
        },
      },
    ],
  };
}
