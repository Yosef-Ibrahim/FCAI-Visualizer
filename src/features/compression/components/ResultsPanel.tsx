// @ts-check

import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber, formatPercent } from '@/i18n/format';
import LZ77TokenEditor from './LZ77TokenEditor';
import {
  CX_DECODED_CLASS,
  CX_DECODED_TEXT_CLASS,
  CX_ENCODED_CLASS,
  CX_FIELD_CLASS,
  CX_FIELD_LABEL_CLASS,
  CX_METRICS_CLASS,
  CX_METRIC_LABEL_CLASS,
  CX_RAIL_CARD_CLASS,
  CX_RAIL_CARD_HEAD_CLASS,
  CX_RAIL_CARD_TITLE_CLASS,
  CX_SCENE_EMPTY_CLASS,
  CX_TEXTAREA_CODE_CLASS,
  cxHintClass,
  cxLimitChipClass,
  cxMetricClass,
  cxMetricValueClass,
} from '../cxStyles';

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
interface ResultsPanelProps {
  algoId: string;
  part: string;
  summary: Record<string, number | null | undefined> | null;
  encodedText: string;
  decoded: { text?: string; steps?: Array<Record<string, unknown>> } | null;
  onEncodedChange: (value: string) => void;
  onDecode: () => void;
}

export default function ResultsPanel({
  algoId,
  part,
  summary,
  encodedText,
  decoded,
  onEncodedChange,
  onDecode,
}: ResultsPanelProps) {
  const t = useT();
  const { locale } = useLocale();

  if (!summary) {
    return (
      <section className={CX_RAIL_CARD_CLASS} aria-labelledby="cx-results-title">
        <div className={CX_RAIL_CARD_HEAD_CLASS}>
          <h2 id="cx-results-title" className={CX_RAIL_CARD_TITLE_CLASS}>{t('compression:visualizer.results.title')}</h2>
        </div>
        <p className={CX_SCENE_EMPTY_CLASS}>{t('compression:visualizer.results.empty')}</p>
      </section>
    );
  }

  const psnrExact = !Number.isFinite(summary.psnr) && summary.psnr !== undefined;

  return (
    <section className={CX_RAIL_CARD_CLASS} aria-labelledby="cx-results-title">
      <div className={CX_RAIL_CARD_HEAD_CLASS}>
        <h2 id="cx-results-title" className={CX_RAIL_CARD_TITLE_CLASS}>{t('compression:visualizer.results.title')}</h2>
        <span className={cxLimitChipClass()}>{t('compression:visualizer.results.estimate')}</span>
      </div>

      <dl className={CX_METRICS_CLASS}>
        <div className={cxMetricClass()}>
          <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.original')}</dt>
          <dd className={cxMetricValueClass()}>{t('compression:visualizer.results.bits', { count: summary.originalBits })}</dd>
        </div>
        <div className={cxMetricClass()}>
          <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.compressed')}</dt>
          <dd className={cxMetricValueClass()}>{t('compression:visualizer.results.bits', { count: summary.compressedBits })}</dd>
        </div>
        <div className={cxMetricClass(true)}>
          <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.ratio')}</dt>
          <dd className={cxMetricValueClass(true)}>{formatNumber(summary.ratio ?? 0, locale, { maximumFractionDigits: 2 })}×</dd>
        </div>
        <div className={cxMetricClass()}>
          <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.saved')}</dt>
          <dd className={cxMetricValueClass()}>{formatPercent(summary.saving ?? 0, locale)}</dd>
        </div>

        {part === 'lossless' ? (
          <>
            <div className={cxMetricClass()}>
              <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.entropy')}</dt>
              <dd className={cxMetricValueClass()}>{formatNumber(summary.entropy ?? 0, locale, { maximumFractionDigits: 3 })}</dd>
            </div>
            <div className={cxMetricClass()}>
              <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.symbols')}</dt>
              <dd className={cxMetricValueClass()}>{formatNumber(summary.symbolCount ?? 0, locale)}</dd>
            </div>
            {summary.tokenCount !== null ? (
              <div className={cxMetricClass()}>
                <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.tags')}</dt>
                <dd className={cxMetricValueClass()}>{formatNumber(summary.tokenCount ?? 0, locale)}</dd>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div className={cxMetricClass()}>
              <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.mse')}</dt>
              <dd className={cxMetricValueClass()}>{formatNumber(summary.mse ?? 0, locale, { maximumFractionDigits: 3 })}</dd>
            </div>
            <div className={cxMetricClass()}>
              <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.psnr')}</dt>
              <dd className={cxMetricValueClass()}>{psnrExact ? t('compression:visualizer.results.exact') : formatNumber(summary.psnr ?? 0, locale, { maximumFractionDigits: 2 })}</dd>
            </div>
            {algoId === 'dct' ? (
              <>
                <div className={cxMetricClass()}>
                  <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.retained')}</dt>
                  <dd className={cxMetricValueClass()}>{formatNumber(summary.retained ?? 0, locale)}</dd>
                </div>
                <div className={cxMetricClass()}>
                  <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.blocks')}</dt>
                  <dd className={cxMetricValueClass()}>{formatNumber(summary.blockCount ?? 0, locale)}</dd>
                </div>
              </>
            ) : (
              <div className={cxMetricClass()}>
                <dt className={CX_METRIC_LABEL_CLASS}>{t('compression:visualizer.results.samples')}</dt>
                <dd className={cxMetricValueClass()}>{formatNumber(summary.sampleCount ?? 0, locale)}</dd>
              </div>
            )}
          </>
        )}
      </dl>

      {part === 'lossy' ? (
        <p className={cxHintClass()}>{t('compression:visualizer.results.estimateNote')}</p>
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
          <div className={CX_ENCODED_CLASS}>
            <label className={CX_FIELD_CLASS}>
              <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.encoded')}</span>
              <textarea
                className={CX_TEXTAREA_CODE_CLASS}
                rows={5}
                dir="ltr"
                value={encodedText}
                onChange={(event) => onEncodedChange(event.target.value)}
                aria-describedby="cx-encoded-hint"
              />
              <span id="cx-encoded-hint" className={cxHintClass()}>
                {t('compression:visualizer.input.encodedHint')}
              </span>
            </label>
            <Button type="button" size="sm" variant="outline" onClick={onDecode} disabled={!encodedText}>
              <Check />
              {t('compression:visualizer.input.decode')}
            </Button>
            {decoded ? (
              <div className={CX_DECODED_CLASS}>
                <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.results.decoded')}</span>
                <output className={CX_DECODED_TEXT_CLASS} dir="auto">{decoded.text || '∅'}</output>
              </div>
            ) : null}
          </div>
        )
      ) : null}
    </section>
  );
}
