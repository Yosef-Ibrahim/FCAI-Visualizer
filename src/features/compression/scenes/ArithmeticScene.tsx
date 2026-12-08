// @ts-check

import { useMemo } from 'react';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import { cumulativeIntervals } from '../utils/sceneData';

const WIDTH = 960;
const BAR_Y = 46;
const BAR_HEIGHT = 38;

/**
 * @param {object} props
 * @param {object|null} props.result
 * @param {object|null} props.step
 * @param {string} props.text
 */
interface ArithmeticResult {
  payload?: {
    frequencies?: Record<string, number>;
    decimal?: string;
    numerator?: string | number;
    denominator?: string | number;
    length?: number;
  };
  [key: string]: unknown;
}
interface ArithmeticStep {
  frequencies?: Record<string, number>;
  lowValue?: number;
  highValue?: number;
  symbol?: string;
  index?: number;
  code?: { decimal?: number };
  type?: string;
  [key: string]: unknown;
}

export default function ArithmeticScene({ result, step, text }: { result: ArithmeticResult | null; step: ArithmeticStep | null; text: string }) {
  const t = useT();
  const { locale } = useLocale();
  const intervals = useMemo(
    () => cumulativeIntervals(result?.payload?.frequencies ?? step?.frequencies ?? {}),
    [result, step],
  );
  const low = step?.lowValue ?? 0;
  const high = step?.highValue ?? 1;
  const activeSymbol = typeof step?.symbol === 'string' ? step.symbol : null;
  const payload = result?.payload;
  const symbols = Array.from(text ?? '');
  const codeValue = typeof step?.code?.decimal === 'number'
    ? step.code.decimal
    : payload
      ? Number((BigInt(payload.numerator ?? 0) * 10n ** 15n) / BigInt(payload.denominator ?? 1)) / 1e15
      : null;

  return (
    <div className="cx-scene cx-scene--interval">
      <div className="cx-scene__readout" role="status" aria-live="polite">
        <span className="cx-chip">
          {t('compression:visualizer.scenes.interval', {
            low: formatNumber(low, locale, { maximumFractionDigits: 6 }),
            high: formatNumber(high, locale, { maximumFractionDigits: 6 }),
          })}
        </span>
        <span className="cx-chip">
          {t('compression:visualizer.scenes.width', {
            value: formatNumber(high - low, locale, { maximumFractionDigits: 8 }),
          })}
        </span>
        {codeValue !== null ? (
          <span className="cx-chip cx-chip--accent">
            {t('compression:visualizer.scenes.code', {
              value: formatNumber(codeValue, locale, { maximumFractionDigits: 8 }),
            })}
          </span>
        ) : null}
      </div>

      <svg
        className="cx-interval"
        viewBox={`0 0 ${WIDTH} 150`}
        role="img"
        aria-label={t('compression:visualizer.scenes.intervalLabel', {
          count: intervals.length,
          low: formatNumber(low, locale, { maximumFractionDigits: 6 }),
          high: formatNumber(high, locale, { maximumFractionDigits: 6 }),
        })}
      >
        <line className="cx-interval__axis" x1={20} y1={BAR_Y + BAR_HEIGHT + 18} x2={WIDTH - 20} y2={BAR_Y + BAR_HEIGHT + 18} />
        {intervals.map((interval, index) => {
          const x = 20 + interval.start * (WIDTH - 40);
          const width = Math.max(1, (interval.end - interval.start) * (WIDTH - 40));
          const active = interval.symbol === activeSymbol;
          return (
            <g key={interval.symbol} className={`cx-interval__segment${active ? ' is-active' : ''}`}>
              <rect
                x={x}
                y={BAR_Y}
                width={width}
                height={BAR_HEIGHT}
                className={index % 2 === 0 ? 'cx-interval__fill is-even' : 'cx-interval__fill'}
              />
              <text x={x + width / 2} y={BAR_Y + BAR_HEIGHT / 2} textAnchor="middle" dy="0.35em">
                {interval.symbol === ' ' ? '␠' : interval.symbol}
              </text>
              {width > 42 ? (
                <text className="cx-interval__probability" x={x + width / 2} y={BAR_Y + BAR_HEIGHT + 14} textAnchor="middle">
                  {formatNumber(interval.end - interval.start, locale, { style: 'percent', maximumFractionDigits: 1 })}
                </text>
              ) : null}
            </g>
          );
        })}

        <rect
          className="cx-interval__current"
          x={20 + low * (WIDTH - 40)}
          y={BAR_Y - 12}
          width={Math.max(2, (high - low) * (WIDTH - 40))}
          height={BAR_HEIGHT + 24}
          rx={6}
        />
        <text className="cx-interval__marker" x={20 + low * (WIDTH - 40)} y={BAR_Y - 20} textAnchor="middle">
          low
        </text>
        <text className="cx-interval__marker" x={20 + high * (WIDTH - 40)} y={BAR_Y - 20} textAnchor="middle">
          high
        </text>
      </svg>

      <div className="cx-message-track" aria-label={t('compression:visualizer.scenes.message')}>
        {symbols.slice(0, 64).map((symbol, index) => (
          <span
            key={`${symbol}-${index}`}
            className={`cx-message-symbol${index === step?.index ? ' is-active' : ''}${index < (step?.index ?? -1) ? ' is-done' : ''}`}
          >
            {symbol === ' ' ? '␠' : String(symbol)}
          </span>
        ))}
      </div>
    </div>
  );
}
