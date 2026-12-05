// @ts-check

import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber, formatPercent } from '@/i18n/format';
import LZ77TokenEditor from './LZ77TokenEditor.jsx';

/**
 * @param {object} props
 * @param {string} props.algoId
 * @param {'lossless'|'lossy'} props.part
 * @param {object|null} props.summary
 * @param {string} props.encodedText
 * @param {{ text: string, steps: object[] }|null} props.decoded
 * @param {(value: string) => void} props.onEncodedChange
 * @param {() => void} props.onDecode
 */
export default function ResultsPanel({
  algoId,
  part,
  summary,
  encodedText,
  decoded,
  onEncodedChange,
  onDecode,
}) {
  const t = useT();
  const { locale } = useLocale();

  if (!summary) {
    return (
      <section className="cx-rail-card cx-results" aria-labelledby="cx-results-title">
        <div className="cx-rail-card__head">
          <h2 id="cx-results-title">{t('compression:visualizer.results.title')}</h2>
        </div>
        <p className="cx-scene__empty">{t('compression:visualizer.results.empty')}</p>
      </section>
    );
  }

  const psnrExact = !Number.isFinite(summary.psnr) && summary.psnr !== undefined;

  return (
    <section className="cx-rail-card cx-results" aria-labelledby="cx-results-title">
      <div className="cx-rail-card__head">
        <h2 id="cx-results-title">{t('compression:visualizer.results.title')}</h2>
        <span className="cx-limit-chip">{t('compression:visualizer.results.estimate')}</span>
      </div>

      <dl className="cx-metrics">
        <div className="cx-metric">
          <dt>{t('compression:visualizer.results.original')}</dt>
          <dd>{t('compression:visualizer.results.bits', { count: summary.originalBits })}</dd>
        </div>
        <div className="cx-metric">
          <dt>{t('compression:visualizer.results.compressed')}</dt>
          <dd>{t('compression:visualizer.results.bits', { count: summary.compressedBits })}</dd>
        </div>
        <div className="cx-metric cx-metric--accent">
          <dt>{t('compression:visualizer.results.ratio')}</dt>
          <dd>{formatNumber(summary.ratio, locale, { maximumFractionDigits: 2 })}×</dd>
        </div>
        <div className="cx-metric">
          <dt>{t('compression:visualizer.results.saved')}</dt>
          <dd>{formatPercent(summary.saving, locale)}</dd>
        </div>

        {part === 'lossless' ? (
          <>
            <div className="cx-metric">
              <dt>{t('compression:visualizer.results.entropy')}</dt>
              <dd>{formatNumber(summary.entropy, locale, { maximumFractionDigits: 3 })}</dd>
            </div>
            <div className="cx-metric">
              <dt>{t('compression:visualizer.results.symbols')}</dt>
              <dd>{formatNumber(summary.symbolCount, locale)}</dd>
            </div>
            {summary.tokenCount !== null ? (
              <div className="cx-metric">
                <dt>{t('compression:visualizer.results.tags')}</dt>
                <dd>{formatNumber(summary.tokenCount, locale)}</dd>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div className="cx-metric">
              <dt>{t('compression:visualizer.results.mse')}</dt>
              <dd>{formatNumber(summary.mse, locale, { maximumFractionDigits: 3 })}</dd>
            </div>
            <div className="cx-metric">
              <dt>{t('compression:visualizer.results.psnr')}</dt>
              <dd>{psnrExact ? t('compression:visualizer.results.exact') : formatNumber(summary.psnr, locale, { maximumFractionDigits: 2 })}</dd>
            </div>
            {algoId === 'dct' ? (
              <>
                <div className="cx-metric">
                  <dt>{t('compression:visualizer.results.retained')}</dt>
                  <dd>{formatNumber(summary.retained, locale)}</dd>
                </div>
                <div className="cx-metric">
                  <dt>{t('compression:visualizer.results.blocks')}</dt>
                  <dd>{formatNumber(summary.blockCount, locale)}</dd>
                </div>
              </>
            ) : (
              <div className="cx-metric">
                <dt>{t('compression:visualizer.results.samples')}</dt>
                <dd>{formatNumber(summary.sampleCount, locale)}</dd>
              </div>
            )}
          </>
        )}
      </dl>

      {part === 'lossy' ? (
        <p className="cx-field__hint">{t('compression:visualizer.results.estimateNote')}</p>
      ) : null}

      {part === 'lossless' ? (
        algoId === 'lz77' ? (
          <LZ77TokenEditor
            value={encodedText}
            decoded={decoded}
            onChange={onEncodedChange}
            onDecode={onDecode}
          />
        ) : (
          <div className="cx-encoded">
            <label className="cx-field">
              <span className="cx-field__label">{t('compression:visualizer.input.encoded')}</span>
              <textarea
                className="cx-textarea cx-textarea--code"
                rows={5}
                dir="ltr"
                value={encodedText}
                onChange={(event) => onEncodedChange(event.target.value)}
                aria-describedby="cx-encoded-hint"
              />
              <span id="cx-encoded-hint" className="cx-field__hint">
                {t('compression:visualizer.input.encodedHint')}
              </span>
            </label>
            <Button type="button" size="sm" variant="outline" onClick={onDecode} disabled={!encodedText}>
              <Check />
              {t('compression:visualizer.input.decode')}
            </Button>
            {decoded ? (
              <div className="cx-decoded">
                <span className="cx-field__label">{t('compression:visualizer.results.decoded')}</span>
                <output className="cx-decoded__text" dir="auto">{decoded.text || '∅'}</output>
              </div>
            ) : null}
          </div>
        )
      ) : null}
    </section>
  );
}
