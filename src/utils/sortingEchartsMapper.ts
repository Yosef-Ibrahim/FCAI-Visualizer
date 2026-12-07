import type { SortingStep } from '../application/algorithms/sorting/strategies/index';
export type { SortingStep };
import type { ViewportMode } from '../hooks/useViewportMode';

export type SortingPalette = Record<string, string>;

export interface SortingChartFonts {
  barLabel: number;
  axisLabel: number;
  richActive: number;
  richMuted: number;
  bucketLabel: number;
  markLine: number;
}

export interface SortingMapperOptions {
  initialArray?: number[];
  elementIds?: string[];
  speedMs?: number;
  theme?: string;
  viewportMode?: ViewportMode;
  strategyName?: string;
}

/** @typedef {import('../application/algorithms/sorting/strategies/index').SortingStep} SortingStep */
/** @typedef {import('../application/algorithms/sorting/strategies/index').SortingStrategyKey} SortingStrategyKey */
/** @typedef {import('echarts').EChartsCoreOption} EChartsCoreOption */

/**
 * @typedef {Object} SortingChartPalette
 * @property {string} defaultBar Default bar fill color.
 * @property {string} compare Bar color for elements under comparison.
 * @property {string} swap Bar color for swapped/placed elements.
 * @property {string} pivot Bar color for pivot or found elements.
 * @property {string} current Bar color for active key/pointer elements.
 * @property {string} sorted Bar color for sorted elements.
 * @property {string} text Axis and label text color.
 * @property {string} subtle Muted axis/grid line color.
 * @property {string} tooltipBg Tooltip background color.
 * @property {string} tooltipBorder Tooltip border color.
 */

/**
 * Resolves a theme-aware color palette from light/dark theme tokens.
 *
 * @param {'light' | 'dark'} theme
 * @returns {SortingChartPalette}
 */
export function resolveSortingPalette(theme?: string): SortingPalette {
  const isLight = theme === 'light';
  return {
    defaultBar: isLight ? '#cbd5e1' : '#334155',
    compare: isLight ? '#ff6584' : '#ef8585',
    swap: isLight ? '#22c55e' : '#6fcf97',
    pivot: isLight ? '#f59e0b' : '#ffd166',
    current: isLight ? '#fb923c' : '#f2c078',
    sorted: isLight ? '#6c63ff' : '#a78bfa',
    text: isLight ? '#1e1d1a' : '#f5f3ef',
    subtle: isLight ? 'rgba(30, 29, 26, 0.12)' : 'rgba(255, 255, 255, 0.08)',
    tooltipBg: isLight ? '#ffffff' : '#18181b',
    tooltipBorder: isLight ? '#e2e8f0' : '#27272a',
  };
}

/**
 * Computes ECharts `animationDurationUpdate` from `speedMs` so rapid steps
 * stay smooth without overlapping transitions.
 *
 * @param {number} speedMs
 * @returns {number}
 */
export function computeAnimationDuration(speedMs = 500): number {
  return Math.min(450, Math.max(60, Math.floor(speedMs * 0.72)));
}

/**
 * Returns responsive ECharts font sizes for mobile, tablet, and desktop viewports.
 *
 * @param {'mobile' | 'tablet' | 'desktop'} [viewportMode]
 * @returns {{ barLabel: number, axisLabel: number, richActive: number, richMuted: number, bucketLabel: number, markLine: number }}
 */
export function resolveChartFontSizes(viewportMode: ViewportMode = 'desktop') {
  if (viewportMode === 'mobile') {
    return {
      barLabel: 8,
      axisLabel: 9,
      richActive: 10,
      richMuted: 8,
      bucketLabel: 8,
      markLine: 8,
    };
  }
  if (viewportMode === 'tablet') {
    return {
      barLabel: 9,
      axisLabel: 10,
      richActive: 11,
      richMuted: 9,
      bucketLabel: 9,
      markLine: 9,
    };
  }
  return {
    barLabel: 11,
    axisLabel: 11,
    richActive: 13,
    richMuted: 11,
    bucketLabel: 11,
    markLine: 10,
  };
}

/**
 * Determines whether index `idx` is actively involved in a swap in `step`.
 *
 * @param {number} idx
 * @param {SortingStep | null} step
 * @returns {boolean}
 */
function isSwappingIndex(idx: number, step: SortingStep | null | undefined): boolean {
  if (!step) return false;
  if (step.swap && step.swap.includes(idx)) return true;
  if (step.quickPartition && step.phase === 'swap' && (step.leftPtr === idx || step.rightPtr === idx)) {
    return true;
  }
  return false;
}

/**
 * Determines the semantic bar color for index `idx` in a `SortingStep`.
 *
 * @param {number} idx
 * @param {SortingStep | null} step
 * @param {SortingChartPalette} palette
 * @returns {string}
 */
function getBarColorForIndex(idx: number, step: SortingStep | null | undefined, palette: SortingPalette): string {
  if (!step) return palette.defaultBar;

  if (step.found && step.found.includes(idx)) return palette.pivot;
  if (step.quickPartition && step.pivotIdx === idx) return palette.pivot;

  if (step.swap && step.swap.includes(idx)) return palette.swap;
  if (step.quickPartition && step.phase === 'swap' && (step.leftPtr === idx || step.rightPtr === idx)) {
    return palette.swap;
  }
  if (step.mergeTree && (step.placedParentIdx === idx || step.placedSourceIdx === idx)) {
    return palette.swap;
  }

  if (step.compare && step.compare.includes(idx)) return palette.compare;
  if (step.comp && step.comp.includes(idx)) return palette.compare;
  if (step.quickPartition && step.phase === 'scan' && (step.leftPtr === idx || step.rightPtr === idx)) {
    return palette.compare;
  }
  if (step.mergeTree && (step.compareL === idx || step.compareR === idx)) {
    return palette.compare;
  }

  if (step.current && step.current.includes(idx)) return palette.current;
  if (step.sorted && step.sorted.includes(idx)) return palette.sorted;

  return palette.defaultBar;
}

/**
 * Pure mapper transforming a single `SortingStep` (or initial array when `step` is null)
 * into a complete Apache ECharts `option` object.
 * Uses a `custom` series with stable `elementIds` so swapped bars animate horizontally.
 *
 * @param {SortingStep | null} step
 * @param {Object} options
 * @param {readonly number[]} options.initialArray
 * @param {readonly string[]} [options.elementIds]
 * @param {SortingStrategyKey} options.strategyName
 * @param {number} options.speedMs
 * @param {'light' | 'dark'} [options.theme]
 * @param {'mobile' | 'tablet' | 'desktop'} [options.viewportMode]
 * @returns {EChartsCoreOption}
 */
export function mapSortingStepToEChartsOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { initialArray, elementIds = [], speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const rawArr = step && Array.isArray(step.arr) ? step.arr : (initialArray ?? []);
  const values = rawArr.map((v: number) => (v === null || v === undefined ? 0 : Number(v)));
  const maxVal = Math.max(1, ...values);
  const showLabels = values.length <= 32;

  const seriesData = values.map((val: number, idx: number) => {
    const isEmptySlot = rawArr[idx] === null || rawArr[idx] === undefined;
    const isSwapping = isSwappingIndex(idx, step);
    const color = isEmptySlot ? 'transparent' : getBarColorForIndex(idx, step, palette);
    const id = elementIds[idx] ?? `bar-${idx}`;

    return {
      id,
      name: String(idx),
      value: [idx, val, isEmptySlot ? 1 : 0, isSwapping ? 1 : 0],
      itemStyle: {
        color,
      },
    };
  });

  return {
    animation: true,
    animationDuration: 220,
    animationDurationUpdate: animDuration,
    animationEasingUpdate: 'cubicInOut' as const,
    tooltip: {
      trigger: 'item',
      backgroundColor: palette.tooltipBg,
      borderColor: palette.tooltipBorder,
      textStyle: { color: palette.text },
      formatter: (params: Record<string, unknown>) => {
        const valArr = Array.isArray(params.value) ? params.value : [0, 0, 0];
        const idx = Number(valArr[0]);
        const val = Number(valArr[1]);
        const isEmpty = Number(valArr[2]) === 1;
        return isEmpty ? `Index ${idx}: empty` : `Index ${idx}: <b>${val}</b>`;
      },
    },
    grid: {
      left: '3%',
      right: '3%',
      top: showLabels ? '12%' : '6%',
      bottom: '9%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      min: -1,
      max: Math.max(1, values.length),
      interval: 1,
      axisLabel: {
        color: palette.text,
        fontSize: fonts.axisLabel,
        show: values.length <= 40,
        formatter: (val: number) => (Number.isInteger(val) && val >= 0 && val < values.length ? String(val) : ''),
      },
      axisLine: { onZero: false, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: Math.ceil(maxVal * 1.12),
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: true, onZero: false, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
    },
    series: [
      {
        name: 'Value',
        type: 'custom',
        renderItem: (_params: Record<string, unknown>, api: { coord: (val: [number, number]) => [number, number]; size: (val: [number, number]) => [number, number]; value: (dim: number) => number; style: (extra?: Record<string, unknown>) => Record<string, unknown>; visual: (type: string) => unknown }) => {
          const idx = Number(api.value(0));
          const val = Number(api.value(1));
          const isEmptySlot = Number(api.value(2)) === 1;

          const bottomCoord = api.coord([idx, 0]);
          const topCoord = api.coord([idx, val]);
          const unitWidth = api.size([1, 0])[0];
          const barWidth = Math.min(44, Math.max(3, unitWidth * 0.72));
          const barHeight = Math.max(3, bottomCoord[1] - topCoord[1]);
          const x = bottomCoord[0] - barWidth / 2;
          const y = topCoord[1];
          const fill = api.visual('color');

          return {
            type: 'rect',
            transition: ['shape', 'style'],
            shape: {
              x,
              y,
              width: barWidth,
              height: barHeight,
              r: [4, 4, 0, 0],
            },
            style: {
              fill: isEmptySlot ? 'transparent' : fill,
              stroke: isEmptySlot ? palette.subtle : 'transparent',
              lineWidth: isEmptySlot ? 1 : 0,
              lineDash: isEmptySlot ? [3, 3] : undefined,
            },
            textContent:
              showLabels && !isEmptySlot
                ? {
                    type: 'text',
                    style: {
                      text: String(val),
                      fill: palette.text,
                      font: `600 ${fonts.barLabel}px JetBrains Mono, monospace`,
                    },
                  }
                : undefined,
            textConfig: {
              position: 'top',
              distance: 4,
            },
          };
        },
        data: seriesData,
      },
    ],
  };
}
