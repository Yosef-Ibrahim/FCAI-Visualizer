// @ts-check

// The DCT medium: the original image/blob, its block-DCT reconstruction and
// the absolute error are painted on canvases at one device pixel per sample,
// with a block grid, a quantized-coefficient heat map and collapsible numeric
// tables. Geometry never depends on DOM measurement.

import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import PixelCanvas from '../components/PixelCanvas';

const BLOCK_SIZE = 8;

function flatten(matrix: number[][]): number[] {
  return matrix.flat();
}

interface DctBlock {
  index?: number;
  row?: number;
  col?: number;
  coefficients?: number[][];
  quantizedCoefficients?: number[][];
  retainedCoefficients?: number;
  mse?: number;
  [key: string]: unknown;
}
interface DctResult {
  kind?: string;
  width?: number;
  height?: number;
  original?: number[] | number[][] | Uint8Array | Uint8ClampedArray;
  reconstructed?: number[] | number[][] | Uint8Array | Uint8ClampedArray;
  error?: number[] | Uint8Array | Uint8ClampedArray;
  maxError?: number;
  stepSize?: number;
  compressedBitsEstimate?: number;
  quantizedCoefficients?: number[][];
  coefficients?: number[][];
  blocks?: DctBlock[];
  metrics?: { mse?: number; psnr?: number; mae?: number; [key: string]: unknown };
  retainedCoefficients?: number;
  totalCoefficients?: number;
  [key: string]: unknown;
}
interface DctStep {
  blockIndex?: number;
  u?: number;
  v?: number;
  quantized?: number;
  coefficient?: number;
  stepSize?: number;
  type?: string;
  [key: string]: unknown;
}

function errorOf(original: ArrayLike<number>, reconstruction: ArrayLike<number>) {
  return Array.from(original, (value: number, index: number) => Math.abs(value - (reconstruction[index] ?? 0)));
}

/**
 * @param {object} props
 * @param {object|null} props.result
 * @param {object|null} props.step
 */
export default function DctScene({ result, step }: { result: DctResult | null; step: DctStep | null }) {
  const t = useT();
  const { locale } = useLocale();
  const fmt = (value: number, digits = 2) => formatNumber(value, locale, { maximumFractionDigits: digits });

  if (!result) {
    return (
      <div className="cx-scene cx-scene--dct">
        <p className="cx-scene__empty">{t('compression:visualizer.scenes.empty')}</p>
      </div>
    );
  }

  const isImage = result.kind === 'image';
  const width = isImage ? (result.width ?? BLOCK_SIZE) : BLOCK_SIZE;
  const height = isImage ? (result.height ?? BLOCK_SIZE) : BLOCK_SIZE;
  const original = isImage ? (result.original as ArrayLike<number>) : flatten(result.original as number[][]);
  const reconstruction = isImage ? (result.reconstructed as ArrayLike<number>) : flatten(result.reconstructed as number[][]);
  const error = isImage ? (result.error as number[]) : errorOf(original, reconstruction);
  const maxError = isImage ? (result.maxError ?? 0) : Math.max(0, ...Array.from(error));
  const blocks: DctBlock[] = isImage
    ? (result.blocks ?? [])
    : [{
      index: 0,
      row: 0,
      col: 0,
      coefficients: result.coefficients,
      quantizedCoefficients: result.quantizedCoefficients,
      retainedCoefficients: result.retainedCoefficients,
      mse: result.metrics?.mse,
    }];
  const activeIndex = Number.isInteger(step?.blockIndex)
    ? Math.min(blocks.length - 1, Math.max(0, step!.blockIndex!))
    : blocks.length - 1;
  const activeBlock = blocks[activeIndex];
  const matrix = activeBlock?.quantizedCoefficients ?? [];
  const maxCoefficient = Math.max(1, ...matrix.flat().map((value) => Math.abs(value)));
  const totalCoefficients = isImage ? width * height : BLOCK_SIZE * BLOCK_SIZE;
  const activeCoefficient = step?.type === 'dctQuantize'
    ? { row: step.u, column: step.v, value: step.quantized ?? step.coefficient }
    : null;

  let gridPath = '';
  for (let x = BLOCK_SIZE; x < width; x += BLOCK_SIZE) gridPath += `M${x} 0V${height}`;
  for (let y = BLOCK_SIZE; y < height; y += BLOCK_SIZE) gridPath += `M0 ${y}H${width}`;

  return (
    <div className="cx-scene cx-scene--dct">
      <div className="cx-scene__readout" role="status" aria-live="polite">
        <span className="cx-chip">{t('compression:visualizer.scenes.blockCount', { count: blocks.length })}</span>
        <span className="cx-chip">
          {t('compression:visualizer.scenes.quality', { value: fmt(result.stepSize ?? step?.stepSize ?? 0, 0) })}
        </span>
        <span className="cx-chip">
          {t('compression:visualizer.scenes.dctRetained', {
            retained: fmt(result.retainedCoefficients ?? 0, 0),
            total: fmt(totalCoefficients, 0),
          })}
        </span>
        {isImage && Number.isFinite(result.compressedBitsEstimate) ? (
          <span className="cx-chip">
            {t('compression:visualizer.scenes.dctEstimate', {
              bits: fmt(result.compressedBitsEstimate ?? 0, 0),
            })}
          </span>
        ) : null}
        {Number.isFinite(result.metrics?.psnr) ? (
          <span className="cx-chip">{t('compression:visualizer.scenes.dctPsnr', { value: fmt(result.metrics?.psnr ?? 0, 2) })}</span>
        ) : (
          <span className="cx-chip cx-chip--accent">{t('compression:visualizer.scenes.dctExact')}</span>
        )}
        <span className="cx-chip cx-chip--accent">
          {t('compression:visualizer.scenes.blockCurrent', {
            row: fmt((activeBlock?.row ?? 0) + 1, 0),
            column: fmt((activeBlock?.col ?? 0) + 1, 0),
          })}
        </span>
        {activeCoefficient ? (
          <span className="cx-chip cx-chip--accent">
            {t('compression:visualizer.scenes.dctActiveCoefficient', {
              row: fmt((activeCoefficient.row ?? 0) + 1, 0),
              column: fmt((activeCoefficient.column ?? 0) + 1, 0),
              value: fmt(activeCoefficient.value ?? 0, 1),
            })}
          </span>
        ) : null}
      </div>

      <div className="cx-dct__panels">
        <figure className="cx-dct__panel">
          <div className="cx-dct__frame">
            <PixelCanvas
              width={width}
              height={height}
              data={original}
              label={t('compression:visualizer.scenes.dctOriginalAria', { width, height })}
            />
            <svg className="cx-dct__grid" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={gridPath} className="cx-dct__grid-line" vectorEffect="non-scaling-stroke" />
              <rect
                className="cx-dct__active-block"
                x={(activeBlock?.col ?? 0) * BLOCK_SIZE}
                y={(activeBlock?.row ?? 0) * BLOCK_SIZE}
                width={BLOCK_SIZE}
                height={BLOCK_SIZE}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <figcaption>
            <span>{t('compression:visualizer.scenes.dctOriginal')}</span>
            <span>{width}×{height}</span>
          </figcaption>
        </figure>

        <figure className="cx-dct__panel">
          <div className="cx-dct__frame">
            <PixelCanvas
              width={width}
              height={height}
              data={reconstruction}
              label={t('compression:visualizer.scenes.dctReconstructedAria', { width, height })}
            />
            <svg className="cx-dct__grid" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={gridPath} className="cx-dct__grid-line" vectorEffect="non-scaling-stroke" />
              <rect
                className="cx-dct__active-block"
                x={(activeBlock?.col ?? 0) * BLOCK_SIZE}
                y={(activeBlock?.row ?? 0) * BLOCK_SIZE}
                width={BLOCK_SIZE}
                height={BLOCK_SIZE}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <figcaption>
            <span>{t('compression:visualizer.scenes.dctReconstructed')}</span>
            <span>{width}×{height}</span>
          </figcaption>
        </figure>

        <figure className="cx-dct__panel">
          <div className="cx-dct__frame">
            <PixelCanvas
              width={width}
              height={height}
              data={error}
              kind="error"
              maxError={maxError}
              label={t('compression:visualizer.scenes.dctErrorAria')}
            />
            <svg className="cx-dct__grid" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={gridPath} className="cx-dct__grid-line" vectorEffect="non-scaling-stroke" />
              <rect
                className="cx-dct__active-block"
                x={(activeBlock?.col ?? 0) * BLOCK_SIZE}
                y={(activeBlock?.row ?? 0) * BLOCK_SIZE}
                width={BLOCK_SIZE}
                height={BLOCK_SIZE}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <figcaption>
            <span>{t('compression:visualizer.scenes.dctError')}</span>
            <span>max {fmt(maxError, 0)}</span>
          </figcaption>
        </figure>
      </div>

      <div className="cx-dct__block">
        <span className="cx-field__label">
          {t('compression:visualizer.scenes.dctHeatmap', {
            row: fmt((activeBlock?.row ?? 0) + 1, 0),
            column: fmt((activeBlock?.col ?? 0) + 1, 0),
          })}
        </span>
        <div
          className="cx-dct__heat"
          role="img"
          aria-label={t('compression:visualizer.scenes.dctHeatmapAria', {
            row: fmt((activeBlock?.row ?? 0) + 1, 0),
            column: fmt((activeBlock?.col ?? 0) + 1, 0),
          })}
        >
          {matrix.flatMap((row, rowIndex) => row.map((value, columnIndex) => {
            const retained = value !== 0;
            const ratio = Math.abs(value) / maxCoefficient;
            const isActive = activeCoefficient
              ? activeCoefficient.row === rowIndex && activeCoefficient.column === columnIndex
              : false;
            return (
              <span
                key={`${rowIndex}-${columnIndex}`}
                className={`cx-dct__heat-cell${retained ? ' is-retained' : ''}${isActive ? ' is-active' : ''}`}
                style={retained
                  ? { background: `color-mix(in srgb, var(--accent) ${12 + Math.round(ratio * 72)}%, var(--surface))` }
                  : undefined}
                title={`(${rowIndex + 1}, ${columnIndex + 1}): ${fmt(value, 1)}`}
              />
            );
          }))}
        </div>
      </div>

      {isImage ? (
        <details className="cx-details">
          <summary>{t('compression:visualizer.scenes.dctBlockTable')}</summary>
          <div className="cx-data-table-wrap">
            <table className="cx-data-table">
              <thead>
                <tr>
                  <th scope="col">{t('compression:visualizer.scenes.tableBlockRow')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableBlockColumn')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableRetained')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableMse')}</th>
                </tr>
              </thead>
              <tbody>
                {blocks.map((block, index) => (
                  <tr key={block.index} className={index === activeIndex ? 'is-active' : undefined}>
                    <td>{fmt((block.row ?? 0) + 1, 0)}</td>
                    <td>{fmt((block.col ?? 0) + 1, 0)}</td>
                    <td>{fmt(block.retainedCoefficients ?? 0, 0)}</td>
                    <td>{fmt(block.mse ?? 0, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : (
        <details className="cx-details">
          <summary>{t('compression:visualizer.scenes.dctCoefficientTable')}</summary>
          <div className="cx-data-table-wrap">
            <table className="cx-data-table">
              <thead>
                <tr>
                  <th scope="col">{t('compression:visualizer.scenes.tableBlockRow')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableBlockColumn')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableCoefficient')}</th>
                  <th scope="col">{t('compression:visualizer.scenes.tableQuantized')}</th>
                </tr>
              </thead>
              <tbody>
                {matrix.flatMap((row, rowIndex) => row.map((value, columnIndex) => {
                  const isActive = activeCoefficient
                    ? activeCoefficient.row === rowIndex && activeCoefficient.column === columnIndex
                    : false;
                  return (
                    <tr key={`${rowIndex}-${columnIndex}`} className={isActive ? 'is-active' : undefined}>
                      <td>{fmt(rowIndex + 1, 0)}</td>
                      <td>{fmt(columnIndex + 1, 0)}</td>
                      <td>{fmt(activeBlock?.coefficients?.[rowIndex]?.[columnIndex] ?? 0, 2)}</td>
                      <td>{fmt(value, 2)}</td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
