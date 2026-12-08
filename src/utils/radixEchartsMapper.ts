import type { SortingStep } from '../application/algorithms/sorting/strategies/index';
import type { SortingMapperOptions } from './sortingEchartsMapper';

import {
  computeAnimationDuration,
  resolveChartFontSizes,
  resolveSortingPalette,
} from './sortingEchartsMapper';

/** @typedef {import('../application/algorithms/sorting/strategies/index').SortingStep} SortingStep */
/** @typedef {import('echarts').EChartsCoreOption} EChartsCoreOption */

/**
 * @typedef {Object} RadixMapperOptions
 * @property {readonly number[]} initialArray
 * @property {number} speedMs
 * @property {'light' | 'dark'} [theme]
 * @property {'mobile' | 'tablet' | 'desktop'} [viewportMode]
 */

/**
 * Formats an integer using ECharts rich-text tags to highlight the active `digitPlace`.
 *
 * @param {number} num
 * @param {number} digitPlace
 * @returns {string}
 */
function formatRichDigitLabel(num: number | null | undefined, digitPlace: number): string {
  const str = String(Math.max(0, Math.trunc(num ?? 0)));
  const placeIndexFromRight = Math.round(Math.log10(Math.max(1, digitPlace)));
  const targetIdx = str.length - 1 - placeIndexFromRight;

  if (targetIdx < 0 || targetIdx >= str.length) {
    return `{muted|${str}}`;
  }

  const prefix = str.slice(0, targetIdx);
  const active = str[targetIdx];
  const suffix = str.slice(targetIdx + 1);
  return `${prefix ? `{muted|${prefix}}` : ''}{active|${active}}${suffix ? `{muted|${suffix}}` : ''}`;
}

/**
 * Top Panel: Radix Sort Main Array bar chart with Rich Text digit highlighting.
 *
 * @param {SortingStep | null} step
 * @param {RadixMapperOptions} options
 * @returns {EChartsCoreOption}
 */
export function mapRadixArrayOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { initialArray, speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const rawArr = step?.arr ?? initialArray ?? [];
  const digitPlace = step?.digitPlace ?? 1;
  const activeIdx = step?.activeIndex ?? -1;
  const sortedSet = new Set(step?.sorted ?? []);
  const compSet = new Set(step?.comp ?? []);
  const swapSet = new Set(step?.swap ?? []);

  const seriesData = rawArr.map((val: number | null, idx: number) => {
    const isEmpty = val === null || val === undefined;
    let color = palette.defaultBar;
    if (isEmpty) {
      color = 'transparent';
    } else if (swapSet.has(idx)) {
      color = palette.swap;
    } else if (compSet.has(idx) || idx === activeIdx) {
      color = palette.compare;
    } else if (sortedSet.has(idx)) {
      color = palette.sorted;
    }

    return {
      value: isEmpty ? 0 : Number(val),
      itemStyle: {
        color,
        borderColor: isEmpty ? palette.subtle : 'transparent',
        borderWidth: isEmpty ? 1 : 0,
        borderType: isEmpty ? 'dashed' : 'solid',
        borderRadius: [4, 4, 0, 0],
      },
    };
  });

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
      bottom: '14%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: rawArr.map((_: unknown, idx: number) => String(idx)),
      axisLabel: { color: palette.text, fontSize: fonts.axisLabel },
      axisLine: { lineStyle: { color: palette.subtle } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: true, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
    },
    series: [
      {
        name: 'Array',
        type: 'bar',
        barMaxWidth: 44,
        data: seriesData,
        label: {
          show: true,
          position: 'top',
          formatter: (params: Record<string, unknown>) => {
            const val = rawArr[Number(params.dataIndex)];
            if (val === null || val === undefined) return '';
            return formatRichDigitLabel(Number(val), digitPlace);
          },
          rich: {
            active: {
              color: palette.pivot,
              fontWeight: 700,
              fontSize: fonts.richActive,
              fontFamily: 'JetBrains Mono, monospace',
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              borderRadius: 3,
              padding: [1, 2],
            },
            muted: {
              color: palette.text,
              fontWeight: 500,
              fontSize: fonts.richMuted,
              fontFamily: 'JetBrains Mono, monospace',
            },
          },
        },
      },
    ],
  };
}

/**
 * Bottom Panel: Radix Sort 10-Bucket (0-9) stacked bar chart.
 *
 * @param {SortingStep | null} step
 * @param {RadixMapperOptions} options
 * @returns {EChartsCoreOption}
 */
export function mapRadixBucketsOption(step: SortingStep | null | undefined, options: SortingMapperOptions = {}) {
  const { speedMs, theme = 'dark', viewportMode = 'desktop' } = options;
  const palette = resolveSortingPalette(theme);
  const animDuration = computeAnimationDuration(speedMs);
  const fonts = resolveChartFontSizes(viewportMode);

  const buckets = step?.buckets ?? Array.from({ length: 10 }, () => []);
  const activeBucket = step?.activeBucket ?? -1;
  const maxDepth = Math.max(1, ...buckets.map((b: number[]) => b.length));

  const series = Array.from({ length: maxDepth }, (_, slotIdx) => ({
    name: `Slot ${slotIdx + 1}`,
    type: 'bar',
    stack: 'buckets',
    barMaxWidth: 46,
    data: buckets.map((bucket: number[], bucketIdx: number) => {
      const val = bucket[slotIdx];
      const hasVal = val !== undefined;
      return {
        value: hasVal ? 1 : 0,
        rawValue: hasVal ? val : null,
        itemStyle: {
          color: hasVal
            ? bucketIdx === activeBucket
              ? palette.pivot
              : palette.sorted
            : 'transparent',
          borderColor: hasVal ? palette.tooltipBg : 'transparent',
          borderWidth: hasVal ? 1.5 : 0,
          borderRadius: 4,
        },
      };
    }),
    label: {
      show: true,
      position: 'inside',
      color: '#ffffff',
      fontSize: fonts.bucketLabel,
      fontWeight: 700,
      fontFamily: 'JetBrains Mono, monospace',
      formatter: (params: { data?: { rawValue?: number } }) => {
        const raw = params.data?.rawValue;
        return raw === null || raw === undefined ? '' : String(raw);
      },
    },
  }));

  return {
    animation: true,
    animationDuration: 180,
    animationDurationUpdate: animDuration,
    animationEasingUpdate: 'cubicOut' as const,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: palette.tooltipBg,
      borderColor: palette.tooltipBorder,
      textStyle: { color: palette.text },
      formatter: (params: Record<string, unknown>) => {
        const first = Array.isArray(params) ? params[0] : params;
        const bIdx = first?.dataIndex ?? 0;
        const items = buckets[bIdx] ?? [];
        return `Bucket [${bIdx}]: ${items.length > 0 ? items.join(', ') : 'empty'}`;
      },
    },
    grid: {
      left: '3%',
      right: '3%',
      top: '12%',
      bottom: '16%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 10 }, (_, b) => `[${b}]`),
      axisLabel: { color: palette.text, fontSize: fonts.axisLabel, fontWeight: 600 },
      axisLine: { lineStyle: { color: palette.subtle } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      max: maxDepth,
      minInterval: 1,
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: true, lineStyle: { color: palette.subtle } },
      splitLine: { show: false },
    },
    series,
  };
}
