import type { SearchingStep } from '../application/algorithms/searching/strategies/index';
import type { ViewportMode } from '../hooks/useViewportMode';

export interface SearchingPalette {
  [key: string]: string;
}

export interface SearchingMapperOptions {
  initialArray?: number[];
  strategyName?: string;
  speedMs?: number;
  theme?: string;
  viewportMode?: ViewportMode;
  target?: number | string;
}

import { computeAnimationDuration, resolveChartFontSizes } from './sortingEchartsMapper';

/** @typedef {import('../application/algorithms/searching/strategies/index').SearchingStep} SearchingStep */
/** @typedef {import('../application/algorithms/searching/strategies/index').SearchingStrategyKey} SearchingStrategyKey */
/** @typedef {import('echarts').EChartsCoreOption} EChartsCoreOption */

/**
 * @typedef {Object} SearchingChartPalette
 * @property {string} defaultBar Uninspected bar fill.
 * @property {string} scanned Bar fill for eliminated indices.
 * @property {string} current Bar fill for the inspected index.
 * @property {string} found Bar fill for the found index.
 * @property {string} notFound Bar fill when the search fails.
 * @property {string} lo Binary-search lower boundary color.
 * @property {string} hi Binary-search upper boundary color.
 * @property {string} mid Binary-search midpoint color.
 * @property {string} block Jump-search block highlight color.
 * @property {string} scanPtr Jump-search scan pointer color.
 * @property {string} text Axis and label text color.
 * @property {string} subtle Muted axis/grid color.
 * @property {string} tooltipBg Tooltip background color.
 * @property {string} tooltipBorder Tooltip border color.
 */

/**
 * @typedef {Object} PointerDescriptor
 * @property {number} index Index the pointer marks.
 * @property {string} label Short pointer label.
 * @property {string} color Pointer color.
 * @property {number} row Row offset used when pointers overlap.
 */

/**
 * Resolves a theme-aware searching palette.
 *
 * @param {'light' | 'dark'} theme
 * @returns {SearchingChartPalette}
 */
export function resolveSearchingPalette(theme?: string): SearchingPalette {
  const isLight = theme === 'light';
  return {
    defaultBar: isLight ? '#cbd5e1' : '#334155',
    scanned: isLight ? '#e2e8f0' : '#1e293b',
    current: isLight ? '#fb923c' : '#f2c078',
    found: isLight ? '#22c55e' : '#6fcf97',
    notFound: isLight ? '#ff6584' : '#ef8585',
    lo: isLight ? '#3b82f6' : '#82a9e8',
    hi: isLight ? '#ff6584' : '#ef8585',
    mid: isLight ? '#6c63ff' : '#a78bfa',
    block: isLight ? 'rgba(108, 99, 255, 0.10)' : 'rgba(167, 139, 250, 0.12)',
    scanPtr: isLight ? '#f59e0b' : '#ffd166',
    text: isLight ? '#1e1d1a' : '#f5f3ef',
    subtle: isLight ? 'rgba(30, 29, 26, 0.12)' : 'rgba(255, 255, 255, 0.08)',
    tooltipBg: isLight ? '#ffffff' : '#18181b',
    tooltipBorder: isLight ? '#e2e8f0' : '#27272a',
  };
}

/**
 * Resolves the semantic bar color for one index.
 *
 * @param {number} idx
 * @param {SearchingStep | null} step
 * @param {SearchingChartPalette} palette
 * @returns {string}
 */
export function getSearchingBarColor(idx: number, step: SearchingStep | null | undefined, palette: SearchingPalette): string {
  if (!step) return palette.defaultBar;
  if (step.found === false) return palette.scanned;
  if (step.foundIdx === idx) return palette.found;
  if (Array.isArray(step.current) && step.current.includes(idx)) return palette.current;
  if (Array.isArray(step.scanned) && step.scanned.includes(idx)) return palette.scanned;
  return palette.defaultBar;
}

/**
 * Builds pointer descriptors for binary and jump search.
 *
 * @param {SearchingStep | null} step
 * @param {SearchingStrategyKey} strategyName
 * @param {SearchingChartPalette} palette
 * @returns {PointerDescriptor[]}
 */
export function buildSearchingPointers(step: SearchingStep | null | undefined, strategyName: string, palette: SearchingPalette) {
  if (!step) return [];

  if (strategyName === 'binary-search') {
    const pointers = [];
    if (typeof step.lo === 'number' && step.lo >= 0) {
      pointers.push({ index: step.lo, label: 'lo', color: palette.lo, row: 0 });
    }
    if (typeof step.hi === 'number' && step.hi >= 0) {
      pointers.push({ index: step.hi, label: 'hi', color: palette.hi, row: 0 });
    }
    if (typeof step.mid === 'number' && step.mid >= 0) {
      const collidesWithBoundary = step.lo === step.mid || step.hi === step.mid;
      pointers.push({
        index: step.mid,
        label: 'mid',
        color: palette.mid,
        row: collidesWithBoundary ? 1 : 0,
      });
    }
    return pointers;
  }

  if (strategyName === 'jump-search') {
    const pointers = [];
    if (typeof step.blockStart === 'number' && step.blockStart >= 0) {
      pointers.push({ index: step.blockStart, label: 'blk', color: palette.lo, row: 0 });
    }
    if (typeof step.blockEnd === 'number' && step.blockEnd >= 0) {
      pointers.push({ index: step.blockEnd, label: 'end', color: palette.hi, row: 0 });
    }
    if (typeof step.scanIdx === 'number' && step.scanIdx >= 0) {
      pointers.push({ index: step.scanIdx, label: 'scan', color: palette.scanPtr, row: 1 });
    }
    return pointers;
  }

  return [];
}

/**
 * Maps one searching playback frame to a complete Apache ECharts option.
 *
 * @param {SearchingStep | null} step
 * @param {Object} options
 * @param {readonly number[]} options.initialArray
 * @param {SearchingStrategyKey} options.strategyName
 * @param {number} options.speedMs
 * @param {'light' | 'dark'} [options.theme]
 * @param {'mobile' | 'tablet' | 'desktop'} [options.viewportMode]
 * @returns {EChartsCoreOption}
 */
export function mapSearchingStepToEChartsOption(step: SearchingStep | null | undefined, options: SearchingMapperOptions = {}) {
  const {
    initialArray,
    strategyName,
    speedMs,
    theme = 'dark',
    viewportMode = 'desktop',
  } = options;

  const palette = resolveSearchingPalette(theme);
  const fonts = resolveChartFontSizes(viewportMode);
  const rawArr = step && Array.isArray(step.arr) ? step.arr : (initialArray ?? []);
  const values = rawArr.map((value: number) => Number(value) || 0);
  const maxVal = Math.max(1, ...values);
  const showLabels = values.length <= 32;
  const pointers = buildSearchingPointers(step, strategyName ?? '', palette);
  const hasBlock =
    strategyName === 'jump-search' &&
    step &&
    typeof step.blockStart === 'number' &&
    typeof step.blockEnd === 'number';

  const seriesData = values.map((value: number, index: number) => ({
    value,
    itemStyle: { color: getSearchingBarColor(index, step, palette) },
  }));

  const markPointData = pointers.map((pointer) => ({
    coord: [String(pointer.index), 0],
    symbol: 'circle',
    symbolSize: 0,
    silent: true,
    label: {
      show: true,
      formatter: pointer.label,
      color: pointer.color,
      position: 'bottom',
      offset: [0, 6 + pointer.row * 15],
      fontSize: fonts.markLine,
      fontWeight: 'bold',
    },
  }));

  const markAreaData = hasBlock
    ? [
        [
          { xAxis: String(step?.blockStart) },
          { xAxis: String(step?.blockEnd) },
        ],
      ]
    : [];

  return {
    animation: true,
    animationDuration: 180,
    animationDurationUpdate: computeAnimationDuration(speedMs),
    animationEasingUpdate: 'cubicOut' as const,
    tooltip: {
      trigger: 'item',
      backgroundColor: palette.tooltipBg,
      borderColor: palette.tooltipBorder,
      textStyle: { color: palette.text },
      formatter: (params: Record<string, unknown>) => {
        const index = Number(params.dataIndex);
        const value = Number(params.value);
        return `Index ${index}: <b>${value}</b>`;
      },
    },
    grid: {
      left: '3%',
      right: '3%',
      top: showLabels ? '12%' : '6%',
      bottom: pointers.length > 0 ? '20%' : '9%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: values.map((_: unknown, index: number) => String(index)),
      axisLabel: {
        color: palette.text,
        fontSize: fonts.axisLabel,
        show: values.length <= 40,
        interval: values.length <= 20 ? 0 : 'auto',
      },
      axisLine: { onZero: false, lineStyle: { color: palette.subtle } },
      axisTick: { show: false },
      splitLine: { show: false },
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
        type: 'bar',
        barMaxWidth: 44,
        barCategoryGap: '24%',
        itemStyle: { borderRadius: [4, 4, 0, 0] },
        label: {
          show: showLabels,
          position: 'top',
          color: palette.text,
          fontSize: fonts.barLabel,
          fontWeight: 600,
          fontFamily: 'JetBrains Mono, monospace',
          formatter: (params: Record<string, unknown>) => String(params.value),
        },
        data: seriesData,
        markArea: markAreaData.length
          ? {
              silent: true,
              itemStyle: { color: palette.block },
              data: markAreaData,
            }
          : undefined,
        markPoint: markPointData.length
          ? {
              silent: true,
              data: markPointData,
            }
          : undefined,
      },
    ],
  };
}
