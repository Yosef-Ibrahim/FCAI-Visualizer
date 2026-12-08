import type { SortingStep } from '../application/algorithms/sorting/strategies/index';
import type { SortingChartFonts, SortingMapperOptions, SortingPalette } from './sortingEchartsMapper';

import {
  computeAnimationDuration,
  resolveChartFontSizes,
  resolveSortingPalette,
} from './sortingEchartsMapper';

/** @typedef {import('../application/algorithms/sorting/strategies/index').SortingStep} SortingStep */
/** @typedef {import('echarts').EChartsCoreOption} EChartsCoreOption */

/**
 * @typedef {Object} CountingMapperOptions
 * @property {readonly number[]} initialArray
 * @property {number} speedMs
 * @property {'light' | 'dark'} [theme]
 * @property {'mobile' | 'tablet' | 'desktop'} [viewportMode]
 */

/**
 * Builds a clean single-row bar chart base configuration for Counting Sort panels.
 *
 * @param {string[]} xCategories
 * @param {Array<Record<string, any>>} seriesData
 * @param {string} seriesName
 * @param {ReturnType<typeof resolveSortingPalette>} palette
 * @param {number} animDuration
 * @param {(params: any) => string} [labelFormatter]
 * @returns {EChartsCoreOption}
 */
function buildPanelBarOption(
  xCategories: string[],
  seriesData: Array<Record<string, unknown>>,
  seriesName: string,
  palette: SortingPalette,
  animDuration: number,
  fonts: SortingChartFonts,
  labelFormatter?: (params: Record<string, unknown>) => string,
) {
  return {
    animation: true,
    animationDuration: 200,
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
      top: '18%',
      bottom: '16%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: xCategories,
      axisLabel: { color: palette.text, fontSize: fonts.axisLabel },
      axisLine: { lineStyle: { color: palette.subtle } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: true, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
    },
    series: [
      {
        name: seriesName,
        type: 'bar',
        barMaxWidth: 40,
        data: seriesData,
        label: {
          show: true,
          position: 'top',
          color: palette.text,
          fontSize: fonts.barLabel,
          fontWeight: 600,
          ...(labelFormatter ? { formatter: labelFormatter } : {}),
        },
      },
    ],
  };
}

/**
 * Top Panel: Counting Sort Input Array bar chart (highlighting `activeIndex`).
 *
 * @param {SortingStep | null} step
 * @param {CountingMapperOptions} options
 * @returns {EChartsCoreOption}
 */
export function mapCountingInputOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { initialArray, speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const origArr = step?.origArr ?? initialArray ?? [];
  const activeIdx = step?.activeIndex ?? step?.activeOrig ?? -1;

  const seriesData = origArr.map((val: number | null, idx: number) => ({
    value: val,
    itemStyle: {
      color: idx === activeIdx ? palette.compare : palette.defaultBar,
      borderRadius: [4, 4, 0, 0],
    },
  }));

  return buildPanelBarOption(
    origArr.map((_: unknown, idx: number) => String(idx)),
    seriesData,
    'Input',
    palette,
    animDuration,
    fonts,
  );
}

/**
 * Middle Panel: Counting Sort Frequency / Cumulative Count bar chart (`0..max`).
 *
 * @param {SortingStep | null} step
 * @param {CountingMapperOptions} options
 * @returns {EChartsCoreOption}
 */
export function mapCountingFrequencyOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { initialArray = [], speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const maxVal = initialArray.length > 0 ? Math.max(...initialArray) : 0;
  const countArr = step?.countArray ?? step?.countArr ?? new Array(maxVal + 1).fill(0);
  const activeCountIdx = step?.activeCountIndex ?? step?.activeCount ?? -1;
  const compareIndices = step?.compareCountIndices ?? [];

  const seriesData = countArr.map((freq: number, valIdx: number) => {
    let color = palette.current;
    if (valIdx === activeCountIdx) {
      color = palette.pivot;
    } else if (compareIndices.includes(valIdx)) {
      color = palette.compare;
    }

    return {
      value: freq,
      itemStyle: {
        color,
        borderRadius: [4, 4, 0, 0],
      },
    };
  });

  return buildPanelBarOption(
    countArr.map((_: unknown, idx: number) => String(idx)),
    seriesData,
    'Count',
    palette,
    animDuration,
    fonts,
  );
}

/**
 * Bottom Panel: Counting Sort Output Array bar chart (null slots as dashed placeholders).
 *
 * @param {SortingStep | null} step
 * @param {CountingMapperOptions} options
 * @returns {EChartsCoreOption}
 */
export function mapCountingOutputOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { initialArray = [], speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const outputArr =
    step?.outputArray ?? step?.outputArr ?? new Array(initialArray.length).fill(null);
  const activeOutputIdx = step?.activeOutputIndex ?? step?.activeOutput ?? -1;
  const sortedSet = new Set(step?.sorted ?? []);

  const seriesData = outputArr.map((val: number | null, idx: number) => {
    const isNull = val === null || val === undefined;
    let color = palette.sorted;
    if (isNull) {
      color = 'transparent';
    } else if (idx === activeOutputIdx) {
      color = palette.swap;
    } else if (sortedSet.has(idx)) {
      color = palette.sorted;
    }

    return {
      value: isNull ? 0 : val,
      itemStyle: {
        color,
        borderColor: isNull ? palette.subtle : 'transparent',
        borderWidth: isNull ? 1 : 0,
        borderType: isNull ? 'dashed' : 'solid',
        borderRadius: [4, 4, 0, 0],
      },
    };
  });

  return buildPanelBarOption(
    outputArr.map((_: unknown, idx: number) => String(idx)),
    seriesData,
    'Output',
    palette,
    animDuration,
    fonts,
    (params: Record<string, unknown>) => {
      const val = outputArr[Number(params.dataIndex)];
      return val === null || val === undefined ? '—' : String(val);
    },
  );
}
