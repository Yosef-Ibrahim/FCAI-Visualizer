// @ts-check

// The predictive-coding medium: the original and reconstructed waveform are
// overlaid on one axis, the prediction residual is plotted against its
// quantized value, and a histogram shows where the quantized residuals land.
// Every current-step highlight is drawn from `step` data, not local state.

import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import {
  CX_CHIP_ACCENT_CLASS,
  CX_CHIP_CLASS,
  CX_DATA_TABLE_CLASS,
  CX_DATA_TABLE_HEAD_CLASS,
  CX_DATA_TABLE_WRAP_CLASS,
  CX_DETAILS_CLASS,
  CX_DETAILS_SUMMARY_CLASS,
  CX_READOUT_CLASS,
  CX_SCENE_CLASS,
  CX_SCENE_EMPTY_CLASS,
  CX_SCENE_SVG_CLASS,
  CX_WAVE_ACTIVE_NOTE_CLASS,
  CX_WAVE_CURSOR_CLASS,
  CX_WAVE_DOT_ORIGINAL_CLASS,
  CX_WAVE_DOT_RECON_CLASS,
  CX_WAVE_DOT_RESIDUAL_CLASS,
  CX_WAVE_GRID_CLASS,
  CX_WAVE_LABEL_CLASS,
  CX_WAVE_LEGEND_CLASS,
  CX_WAVE_LEGEND_ITEM_CLASS,
  CX_WAVE_LINE_ORIGINAL_CLASS,
  CX_WAVE_LINE_QUANTIZED_CLASS,
  CX_WAVE_LINE_RECON_CLASS,
  CX_WAVE_LINE_RESIDUAL_CLASS,
  CX_WAVE_SWATCH_CLASS,
  CX_WAVE_SWATCH_RECON_CLASS,
  CX_WAVE_SWATCH_RESIDUAL_CLASS,
  cxDataTableCellClass,
  cxWaveBarClass,
} from '../cxStyles';

const WAVE_HEIGHT = 210;
const ERROR_HEIGHT = 104;
const HIST_HEIGHT = 104;
const PAD = { left: 40, right: 14, top: 16, bottom: 20 };
const HIST_BINS = 11;
const TABLE_WINDOW = 64;

interface Point2D { x: number; y: number; }
interface WaveformResult {
  kind?: string;
  stepSize?: number;
  chunked?: boolean;
  chunks?: number;
  coefficients?: number[];
  samples?: number[];
  reconstructed?: number[];
  residuals?: number[];
  quantizedResiduals?: number[];
  metrics?: { mse?: number; psnr?: number; mae?: number; [key: string]: unknown };
  [key: string]: unknown;
}
interface WaveformStep {
  index?: number;
  stepSize?: number;
  sample?: number;
  prediction?: number;
  residual?: number;
  quantized?: number;
  reconstructed?: number;
  type?: string;
  [key: string]: unknown;
}

function pathFor(points: Point2D[]) {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ');
}

function axisPoints(values: number[], xFor: (i: number) => number, yFor: (v: number) => number): Point2D[] {
  return values.map((value, index) => ({ x: xFor(index), y: yFor(value) }));
}

/**
 * @param {object|null} result
 * @param {object|null} step
 */
function activeSampleIndex(result: WaveformResult | null, step: WaveformStep | null) {
  const total = result?.samples?.length ?? 0;
  if (!total) return -1;
  if (Number.isInteger(step?.index)) return Math.min(total - 1, Math.max(0, step?.index ?? 0));
  if (step?.type === 'complete') return total - 1;
  return -1;
}

/**
 * @param {object} props
 * @param {object|null} props.result
 * @param {object|null} props.step
 */
export default function WaveformScene({ result, step }: { result: WaveformResult | null; step: WaveformStep | null }) {
  const t = useT();
  const { locale } = useLocale();
  const fmt = (value: number) => formatNumber(value, locale, { maximumFractionDigits: 2 });
  const samples = result?.samples ?? [];
  const reconstructed = result?.reconstructed ?? [];
  const residuals = result?.residuals ?? [];
  const quantized = result?.quantizedResiduals ?? [];

  if (!samples.length) {
    return (
      <div className={CX_SCENE_CLASS}>
        <p className={CX_SCENE_EMPTY_CLASS}>{t('compression:visualizer.scenes.empty')}</p>
      </div>
    );
  }

  const active = activeSampleIndex(result, step);
  const width = 720;
  const innerWidth = width - PAD.left - PAD.right;
  const xFor = (index: number) => (samples.length === 1
    ? PAD.left + innerWidth / 2
    : PAD.left + (index / (samples.length - 1)) * innerWidth);

  const peak = Math.max(1, ...samples.map((value) => Math.abs(value)), ...reconstructed.map((value) => Math.abs(value)));
  const waveTop = PAD.top;
  const waveBottom = WAVE_HEIGHT - PAD.bottom;
  const yFor = (value: number) => waveTop + ((peak - value) / (peak * 2)) * (waveBottom - waveTop);

  const residualPeak = Math.max(1, ...residuals.map((value) => Math.abs(value)), ...quantized.map((value) => Math.abs(value)));
  const residualTop = PAD.top;
  const residualBottom = ERROR_HEIGHT - PAD.bottom;
  const yResidual = (value: number) => residualTop + ((residualPeak - value) / (residualPeak * 2)) * (residualBottom - residualTop);
  const zeroY = yResidual(0);

  const bins = Array.from({ length: HIST_BINS }, () => 0);
  quantized.forEach((value) => {
    const ratio = (value + residualPeak) / (residualPeak * 2);
    const bin = Math.min(HIST_BINS - 1, Math.max(0, Math.floor(ratio * HIST_BINS)));
    bins[bin] += 1;
  });
  const maxBin = Math.max(1, ...bins);
  const activeBin = active >= 0 && quantized[active] !== undefined
    ? Math.min(HIST_BINS - 1, Math.max(0, Math.floor(((quantized[active] + residualPeak) / (residualPeak * 2)) * HIST_BINS)))
    : -1;
  const histTop = PAD.top;
  const histBottom = HIST_HEIGHT - PAD.bottom;
  const binWidth = innerWidth / HIST_BINS;

  const activeSample = active >= 0 ? samples[active] : null;
  const activePrediction = active >= 0 ? samples[active] - residuals[active] : null;
  const activeResidual = active >= 0 ? residuals[active] : null;
  const activeQuantized = active >= 0 ? quantized[active] : null;

  const tableStart = active >= 0 ? Math.max(0, active - Math.floor(TABLE_WINDOW / 2)) : 0;
  const tableEnd = Math.min(samples.length, tableStart + TABLE_WINDOW);

  return (
    <div className={CX_SCENE_CLASS}>
      <div className={CX_READOUT_CLASS} role="status" aria-live="polite">
        <span className={CX_CHIP_CLASS}>{t('compression:visualizer.scenes.sampleCount', { count: samples.length })}</span>
        <span className={CX_CHIP_CLASS}>
          {t('compression:visualizer.scenes.quality', { value: fmt(result?.stepSize ?? step?.stepSize ?? 0) })}
        </span>
        {result?.chunked ? (
          <span className={CX_CHIP_CLASS}>{t('compression:visualizer.scenes.chunked', { count: result.chunks })}</span>
        ) : null}
        {result?.kind === 'linear' && result.coefficients ? (
          <span className={CX_CHIP_CLASS}>
            {t('compression:visualizer.scenes.linearCoefficients', {
              values: result.coefficients.map((value) => fmt(value)).join(', '),
            })}
          </span>
        ) : null}
        {active >= 0 ? (
          <span className={CX_CHIP_ACCENT_CLASS}>
            {t('compression:visualizer.scenes.sample', { index: fmt(active + 1) })}
          </span>
        ) : null}
        {active >= 0 ? (
          <span className={CX_CHIP_CLASS}>
            {t('compression:visualizer.scenes.prediction', { value: fmt(activePrediction ?? 0) })}
          </span>
        ) : null}
        {active >= 0 ? (
          <span className={CX_CHIP_CLASS}>
            {t('compression:visualizer.scenes.residual', {
              value: fmt(activeResidual ?? 0),
              quantized: fmt(activeQuantized ?? 0),
            })}
          </span>
        ) : null}
      </div>

      <div className={CX_WAVE_LEGEND_CLASS} aria-hidden="true">
        <span className={CX_WAVE_LEGEND_ITEM_CLASS}><i className={CX_WAVE_SWATCH_CLASS} />{t('compression:visualizer.scenes.waveformLegendOriginal')}</span>
        <span className={CX_WAVE_LEGEND_ITEM_CLASS}><i className={CX_WAVE_SWATCH_RECON_CLASS} />{t('compression:visualizer.scenes.waveformLegendReconstructed')}</span>
        <span className={CX_WAVE_LEGEND_ITEM_CLASS}><i className={CX_WAVE_SWATCH_RESIDUAL_CLASS} />{t('compression:visualizer.scenes.waveformLegendResidual')}</span>
      </div>

      <svg
        className={CX_SCENE_SVG_CLASS}
        viewBox={`0 0 ${width} ${WAVE_HEIGHT}`}
        role="img"
        aria-label={t('compression:visualizer.scenes.waveformAria', { count: samples.length })}
      >
        <line className={CX_WAVE_GRID_CLASS} x1={PAD.left} x2={width - PAD.right} y1={yFor(0)} y2={yFor(0)} />
        <line className={CX_WAVE_GRID_CLASS} x1={PAD.left} x2={width - PAD.right} y1={yFor(peak)} y2={yFor(peak)} />
        <line className={CX_WAVE_GRID_CLASS} x1={PAD.left} x2={width - PAD.right} y1={yFor(-peak)} y2={yFor(-peak)} />
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left - 6} y={yFor(peak) + 3} textAnchor="end">{fmt(peak)}</text>
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left - 6} y={yFor(-peak) + 3} textAnchor="end">{fmt(-peak)}</text>
        {active >= 0 ? (
          <line className={CX_WAVE_CURSOR_CLASS} x1={xFor(active)} x2={xFor(active)} y1={waveTop} y2={waveBottom + 8} />
        ) : null}
        <path className={CX_WAVE_LINE_ORIGINAL_CLASS} d={pathFor(axisPoints(samples, xFor, yFor))} />
        <path className={CX_WAVE_LINE_RECON_CLASS} d={pathFor(axisPoints(reconstructed, xFor, yFor))} />
        {active >= 0 ? (
          <>
            <circle className={CX_WAVE_DOT_ORIGINAL_CLASS} cx={xFor(active)} cy={yFor(samples[active])} r={4} />
            <circle className={CX_WAVE_DOT_RECON_CLASS} cx={xFor(active)} cy={yFor(reconstructed[active])} r={3.2} />
          </>
        ) : null}
      </svg>

      <svg
        className={CX_SCENE_SVG_CLASS}
        viewBox={`0 0 ${width} ${ERROR_HEIGHT}`}
        role="img"
        aria-label={t('compression:visualizer.scenes.residualAria', { count: samples.length })}
      >
        <line className={CX_WAVE_GRID_CLASS} x1={PAD.left} x2={width - PAD.right} y1={zeroY} y2={zeroY} />
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left - 6} y={residualTop + 8} textAnchor="end">{fmt(residualPeak)}</text>
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left - 6} y={residualBottom} textAnchor="end">{fmt(-residualPeak)}</text>
        {active >= 0 ? (
          <line className={CX_WAVE_CURSOR_CLASS} x1={xFor(active)} x2={xFor(active)} y1={residualTop} y2={residualBottom} />
        ) : null}
        <path className={CX_WAVE_LINE_RESIDUAL_CLASS} d={pathFor(axisPoints(residuals, xFor, yResidual))} />
        <path className={CX_WAVE_LINE_QUANTIZED_CLASS} d={pathFor(axisPoints(quantized, xFor, yResidual))} />
        {active >= 0 ? (
          <>
            <circle className={CX_WAVE_DOT_RESIDUAL_CLASS} cx={xFor(active)} cy={yResidual(residuals[active])} r={4} />
            <circle className={CX_WAVE_DOT_ORIGINAL_CLASS} cx={xFor(active)} cy={yResidual(quantized[active])} r={3} />
          </>
        ) : null}
      </svg>

      <svg
        className={CX_SCENE_SVG_CLASS}
        viewBox={`0 0 ${width} ${HIST_HEIGHT}`}
        role="img"
        aria-label={t('compression:visualizer.scenes.histogramAria')}
      >
        <line className={CX_WAVE_GRID_CLASS} x1={PAD.left} x2={width - PAD.right} y1={histBottom} y2={histBottom} />
        {bins.map((count, index) => {
          const height = (count / maxBin) * (histBottom - histTop);
          return (
            <rect
              key={index}
              className={cxWaveBarClass(index === activeBin)}
              x={PAD.left + index * binWidth + 2}
              y={histBottom - height}
              width={Math.max(2, binWidth - 4)}
              height={Math.max(count ? 2 : 0, height)}
            />
          );
        })}
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left} y={histBottom + 14}>{fmt(-residualPeak)}</text>
        <text className={CX_WAVE_LABEL_CLASS} x={width - PAD.right} y={histBottom + 14} textAnchor="end">{fmt(residualPeak)}</text>
        <text className={CX_WAVE_LABEL_CLASS} x={PAD.left} y={histTop + 6}>{t('compression:visualizer.scenes.histogram')}</text>
      </svg>

      {active >= 0 ? (
        <p className={CX_WAVE_ACTIVE_NOTE_CLASS}>
          {t('compression:visualizer.scenes.waveformActive', {
            index: fmt(active + 1),
            original: fmt(activeSample ?? 0),
            prediction: fmt(activePrediction ?? 0),
            reconstructed: fmt(reconstructed[active]),
            residual: fmt(activeResidual ?? 0),
            quantized: fmt(activeQuantized ?? 0),
          })}
        </p>
      ) : null}

      <details className={CX_DETAILS_CLASS}>
        <summary className={CX_DETAILS_SUMMARY_CLASS}>{t('compression:visualizer.scenes.sampleTable')}</summary>
        <div className={CX_DATA_TABLE_WRAP_CLASS}>
          <table className={CX_DATA_TABLE_CLASS}>
            <thead>
              <tr>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tableIndex')}</th>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tableOriginal')}</th>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tablePrediction')}</th>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tableReconstructed')}</th>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tableResidual')}</th>
                <th scope="col" className={CX_DATA_TABLE_HEAD_CLASS}>{t('compression:visualizer.scenes.tableQuantized')}</th>
              </tr>
            </thead>
            <tbody>
              {samples.slice(tableStart, tableEnd).map((sample, offset) => {
                const index = tableStart + offset;
                const cell = cxDataTableCellClass(index === active);
                return (
                  <tr key={index}>
                    <td className={cell}>{fmt(index + 1)}</td>
                    <td className={cell}>{fmt(sample)}</td>
                    <td className={cell}>{fmt(sample - residuals[index])}</td>
                    <td className={cell}>{fmt(reconstructed[index])}</td>
                    <td className={cell}>{fmt(residuals[index])}</td>
                    <td className={cell}>{fmt(quantized[index])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
