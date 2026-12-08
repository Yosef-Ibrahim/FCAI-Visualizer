// @ts-check

import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import { LZ77_LIMITS, TEXT_LIMITS, WAVEFORM_LIMITS, IMAGE_LIMITS, QUALITY_LIMITS } from '../engine/limits';
import { IMAGE_PRESETS } from '../engine/media/image';
import { WAVEFORM_PRESETS } from '../engine/media/waveform';
import {
  CX_ERROR_CLASS,
  CX_FIELD_CLASS,
  CX_FIELD_LABEL_CLASS,
  CX_FIELD_LABEL_ROW_CLASS,
  CX_FIELD_LABEL_STRONG_CLASS,
  CX_FIELD_ROW_CLASS,
  CX_QUICK_CHIPS_CLASS,
  CX_QUICK_CHIP_CLASS,
  CX_RAIL_CARD_ACTIONS_CLASS,
  CX_RAIL_CARD_CLASS,
  CX_RAIL_CARD_HEAD_CLASS,
  CX_RAIL_CARD_TITLE_CLASS,
  CX_SEGMENTED_CLASS,
  CX_TEXTAREA_CLASS,
  CX_TEXTAREA_CODE_CLASS,
  CX_TOGGLE_ITEM_CLASS,
  cxHintClass,
  cxLimitChipClass,
} from '../cxStyles';

const SIGNAL_COUNT_STEPS = [16, 32, 64, 128, 256, 512, 1024, 2048];
const IMAGE_SIZES = [8, 16, 32, 64];

/**
 * @param {object} props
 * @param {string} props.algoId
 * @param {string} props.inputKind
 * @param {object} props.input
 * @param {object} props.params
 * @param {string} props.mediaPreset
 * @param {{ key: string }|null} props.error
 * @param {(field: string, value: unknown) => void} props.onField
 * @param {(field: string, value: unknown) => void} props.onParam
 * @param {(preset: string) => void} props.onMediaPreset
 * @param {(source: string) => void} props.onSource
 * @param {(count: number) => void} props.onSampleCount
 * @param {(size: number) => void} props.onImageSize
 * @param {() => void} props.onRun
 * @param {() => void} props.onReset
 */
interface InputPanelProps {
  algoId: string;
  inputKind: string;
  input: Record<string, string | number | undefined>;
  params: Record<string, string | number | undefined>;
  mediaPreset: string;
  error: { key?: string; detail?: string } | null;
  onField: (field: string, value: unknown) => void;
  onParam: (field: string, value: unknown) => void;
  onMediaPreset: (preset: string) => void;
  onSource: (source: string) => void;
  onSampleCount: (count: number) => void;
  onImageSize: (size: number) => void;
  onRun: () => void;
  onReset: () => void;
}

export default function InputPanel({
  algoId,
  inputKind,
  input,
  params,
  mediaPreset,
  error,
  onField,
  onParam,
  onMediaPreset,
  onSource,
  onSampleCount,
  onImageSize,
  onRun,
  onReset,
}: InputPanelProps) {
  const t = useT();
  const { locale } = useLocale();
  const textLength = Array.from(String(input.text ?? '')).length;

  return (
    <section className={CX_RAIL_CARD_CLASS} aria-labelledby="cx-input-title">
      <div className={CX_RAIL_CARD_HEAD_CLASS}>
        <h2 id="cx-input-title" className={CX_RAIL_CARD_TITLE_CLASS}>{t('compression:visualizer.input.title')}</h2>
        <span className={cxLimitChipClass()}>
          {inputKind === 'signal'
            ? t('compression:visualizer.input.sampleLimit', { max: formatNumber(WAVEFORM_LIMITS.maxSamples, locale) })
            : inputKind === 'dct'
              ? t('compression:visualizer.input.imageLimit', { max: IMAGE_LIMITS.maxSize })
              : t('compression:visualizer.input.textLimit', { max: TEXT_LIMITS.maxTextLength })}
        </span>
      </div>

      {inputKind === 'text' ? (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.text')}</span>
          <textarea
            className={CX_TEXTAREA_CLASS}
            rows={3}
            value={input.text ?? ''}
            onChange={(event) => onField('text', event.target.value)}
            aria-describedby="cx-text-count"
          />
          <span id="cx-text-count" className={cxHintClass(textLength > TEXT_LIMITS.maxTextLength)}>
            {t('compression:visualizer.input.characters', {
              count: textLength,
              max: formatNumber(TEXT_LIMITS.maxTextLength, locale),
            })}
          </span>
        </label>
      ) : null}

      {inputKind === 'lz77' ? (
        <>
          <label className={CX_FIELD_CLASS}>
            <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.text')}</span>
            <textarea
              className={CX_TEXTAREA_CLASS}
              rows={3}
              value={input.text ?? ''}
              onChange={(event) => onField('text', event.target.value)}
              aria-describedby="cx-text-count"
            />
            <span id="cx-text-count" className={cxHintClass(textLength > LZ77_LIMITS.maxInputLength)}>
              {t('compression:visualizer.input.characters', {
                count: textLength,
                max: formatNumber(LZ77_LIMITS.maxInputLength, locale),
              })}
            </span>
          </label>
          <div className={CX_FIELD_ROW_CLASS}>
            <label className={CX_FIELD_CLASS}>
              <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.search')}</span>
              <Input
                type="number"
                min={1}
                max={LZ77_LIMITS.maxWindowSize}
                value={input.search ?? 5}
                onChange={(event) => onField('search', Number(event.target.value))}
              />
            </label>
            <label className={CX_FIELD_CLASS}>
              <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.lookahead')}</span>
              <Input
                type="number"
                min={1}
                max={LZ77_LIMITS.maxWindowSize}
                value={input.lookahead ?? 5}
                onChange={(event) => onField('lookahead', Number(event.target.value))}
              />
            </label>
          </div>
          <p className={cxHintClass()}>{t('compression:visualizer.input.windowHint', { max: LZ77_LIMITS.maxWindowSize })}</p>
        </>
      ) : null}

      {algoId === 'arithmetic' ? (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.frequencies')}</span>
          <textarea
            className={CX_TEXTAREA_CODE_CLASS}
            rows={2}
            dir="ltr"
            value={input.frequenciesText ?? ''}
            onChange={(event) => onField('frequenciesText', event.target.value)}
          />
          <span className={cxHintClass()}>{t('compression:visualizer.input.frequenciesHint')}</span>
        </label>
      ) : null}

      {algoId === 'modifiedHuffman' ? (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.threshold')}</span>
          <Input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={input.threshold ?? 0.05}
            onChange={(event) => onField('threshold', Number(event.target.value))}
          />
          <span className={cxHintClass()}>{t('catalog:compression.visualizer.thresholdHelp')}</span>
        </label>
      ) : null}

      {inputKind === 'signal' ? (
        <SignalFields
          input={input}
          params={params}
          algoId={algoId}
          mediaPreset={mediaPreset}
          onMediaPreset={onMediaPreset}
          onSource={onSource}
          onSampleCount={onSampleCount}
          onField={onField}
          onParam={onParam}
        />
      ) : null}

      {inputKind === 'dct' ? (
        <DctFields
          input={input}
          params={params}
          mediaPreset={mediaPreset}
          onMediaPreset={onMediaPreset}
          onSource={onSource}
          onImageSize={onImageSize}
          onField={onField}
          onParam={onParam}
        />
      ) : null}

      <div className={CX_RAIL_CARD_ACTIONS_CLASS}>
        <Button type="button" size="sm" onClick={onRun}>
          <Play />
          {t('compression:visualizer.input.run')}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onReset}>
          <RotateCcw />
          {t('compression:visualizer.input.reset')}
        </Button>
      </div>

      {error ? (
        <p className={CX_ERROR_CLASS} role="alert">
          {t(`compression:errors.${error.key}`)}
        </p>
      ) : null}
    </section>
  );
}

function SignalFields({ input, params, algoId, mediaPreset, onMediaPreset, onSource, onSampleCount, onField, onParam }: {
  input: Record<string, string | number | undefined>;
  params: Record<string, string | number | undefined>;
  algoId: string;
  mediaPreset: string;
  onMediaPreset: (preset: string) => void;
  onSource: (source: string) => void;
  onSampleCount: (count: number) => void;
  onField: (field: string, value: unknown) => void;
  onParam: (field: string, value: unknown) => void;
}) {
  const t = useT();
  const { locale } = useLocale();
  const source = input.source ?? 'preset';
  const count = Number(input.count) || 64;

  return (
    <>
      <div className={CX_FIELD_CLASS}>
        <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.signalSource')}</span>
        <ToggleGroup
          type="single"
          value={String(source)}
          onValueChange={(value) => { if (value) onSource(value); }}
          variant="outline"
          size="sm"
          aria-label={t('compression:visualizer.input.signalSource')}
          className={CX_SEGMENTED_CLASS}
        >
          <ToggleGroupItem value="preset" className={CX_TOGGLE_ITEM_CLASS}>{t('compression:visualizer.input.sourcePreset')}</ToggleGroupItem>
          <ToggleGroupItem value="custom" className={CX_TOGGLE_ITEM_CLASS}>{t('compression:visualizer.input.sourceCustom')}</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {source === 'preset' ? (
        <>
          <div className={CX_FIELD_CLASS}>
            <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.waveform')}</span>
            <ToggleGroup
            type="single"
            value={String(mediaPreset)}
            onValueChange={(value) => { if (value) onMediaPreset(value); }}
            variant="outline"
            size="sm"
            aria-label={t('compression:visualizer.input.waveform')}
            className={CX_SEGMENTED_CLASS}
          >
            {WAVEFORM_PRESETS.map((preset) => (
              <ToggleGroupItem key={preset} value={preset} className={CX_TOGGLE_ITEM_CLASS}>
                  {t(`compression:visualizer.presets.${preset}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className={CX_FIELD_CLASS}>
            <div className={CX_FIELD_LABEL_ROW_CLASS}>
              <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.samples')}</span>
              <strong className={CX_FIELD_LABEL_STRONG_CLASS}>{formatNumber(count, locale)}</strong>
            </div>
            <Slider
              min={8}
              max={WAVEFORM_LIMITS.maxSamples}
              step={8}
              value={[count]}
              onValueChange={(values) => {
                const [value] = values;
                if (typeof value === 'number') onSampleCount(value);
              }}
              aria-label={t('compression:visualizer.input.samples')}
            />
            <div className={CX_QUICK_CHIPS_CLASS}>
              {SIGNAL_COUNT_STEPS.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={CX_QUICK_CHIP_CLASS}
                  onClick={() => onSampleCount(size)}
                  aria-pressed={count === size}
                >
                  {formatNumber(size, locale)}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.customSamples')}</span>
          <textarea
            className={CX_TEXTAREA_CODE_CLASS}
            rows={3}
            dir="ltr"
            value={input.signalText ?? ''}
            onChange={(event) => onField('signalText', event.target.value)}
          />
          <span className={cxHintClass()}>{t('compression:visualizer.input.customSamplesHint')}</span>
        </label>
      )}

      <QualityField params={params} onParam={onParam} />

      {algoId === 'linear' ? (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.coefficients')}</span>
          <Input
            dir="ltr"
            value={params.coefficientsText ?? ''}
            onChange={(event) => onParam('coefficientsText', event.target.value)}
          />
          <span className={cxHintClass()}>{t('catalog:compression.lossy.coefficientsHint')}</span>
        </label>
      ) : null}
    </>
  );
}

function DctFields({ input, params, mediaPreset, onMediaPreset, onSource, onImageSize, onField, onParam }: {
  input: Record<string, string | number | undefined>;
  params: Record<string, string | number | undefined>;
  mediaPreset: string;
  onMediaPreset: (preset: string) => void;
  onSource: (source: string) => void;
  onImageSize: (size: number) => void;
  onField: (field: string, value: unknown) => void;
  onParam: (field: string, value: unknown) => void;
}) {
  const t = useT();
  const source = input.source ?? 'image';
  const size = Number(input.imageSize) || IMAGE_LIMITS.maxSize;

  return (
    <>
      <div className={CX_FIELD_CLASS}>
        <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.imageSource')}</span>
        <ToggleGroup
          type="single"
          value={String(source)}
          onValueChange={(value) => { if (value) onSource(value); }}
          variant="outline"
          size="sm"
          aria-label={t('compression:visualizer.input.imageSource')}
          className={CX_SEGMENTED_CLASS}
        >
          <ToggleGroupItem value="image" className={CX_TOGGLE_ITEM_CLASS}>{t('compression:visualizer.input.sourceImage')}</ToggleGroupItem>
          <ToggleGroupItem value="block" className={CX_TOGGLE_ITEM_CLASS}>{t('compression:visualizer.input.sourceBlock')}</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {source === 'image' ? (
        <>
          <div className={CX_FIELD_CLASS}>
            <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.imagePreset')}</span>
            <ToggleGroup
              type="single"
              value={String(mediaPreset)}
              onValueChange={(value) => { if (value) onMediaPreset(value); }}
              variant="outline"
              size="sm"
              aria-label={t('compression:visualizer.input.imagePreset')}
              className={CX_SEGMENTED_CLASS}
            >
              {IMAGE_PRESETS.map((preset) => (
                <ToggleGroupItem key={preset} value={preset} className={CX_TOGGLE_ITEM_CLASS}>
                  {t(`compression:visualizer.presets.${preset}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className={CX_FIELD_CLASS}>
            <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.imageSize')}</span>
            <ToggleGroup
              type="single"
              value={String(String(size))}
              onValueChange={(value) => { if (value) onImageSize(Number(value)); }}
              variant="outline"
              size="sm"
              aria-label={t('compression:visualizer.input.imageSize')}
              className={CX_SEGMENTED_CLASS}
            >
              {IMAGE_SIZES.map((value) => (
                <ToggleGroupItem key={value} value={String(value)} className={CX_TOGGLE_ITEM_CLASS}>
                  {value}×{value}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </>
      ) : (
        <label className={CX_FIELD_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.blockText')}</span>
          <textarea
            className={CX_TEXTAREA_CODE_CLASS}
            rows={8}
            dir="ltr"
            value={input.blockText ?? ''}
            onChange={(event) => onField('blockText', event.target.value)}
          />
          <span className={cxHintClass()}>{t('catalog:compression.lossy.blockHint')}</span>
        </label>
      )}

      <QualityField params={params} onParam={onParam} dct />
    </>
  );
}

function QualityField({ params, onParam, dct = false }: { params: Record<string, string | number | undefined>; onParam: (field: string, value: unknown) => void; dct?: boolean }) {
  const t = useT();
  const { locale } = useLocale();
  const step = Number(params.stepSize) || (dct ? 8 : 1);
  const presets = dct ? QUALITY_LIMITS.presets : [1, 2, 4, 8];

  return (
    <div className={CX_FIELD_CLASS}>
      <div className={CX_FIELD_LABEL_ROW_CLASS}>
        <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.input.quality')}</span>
        <strong className={CX_FIELD_LABEL_STRONG_CLASS}>{formatNumber(step, locale, { maximumFractionDigits: 2 })}</strong>
      </div>
      <Slider
        min={dct ? 1 : 0.5}
        max={dct ? 64 : 16}
        step={dct ? 1 : 0.5}
        value={[step]}
        onValueChange={(values) => {
          const [value] = values;
          if (typeof value === 'number') onParam('stepSize', value);
        }}
        aria-label={t('compression:visualizer.input.quality')}
      />
      <div className={CX_QUICK_CHIPS_CLASS}>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className={CX_QUICK_CHIP_CLASS}
            onClick={() => onParam('stepSize', preset)}
            aria-pressed={step === preset}
          >
            {formatNumber(preset, locale)}
          </button>
        ))}
      </div>
      <span className={cxHintClass()}>{t('compression:visualizer.input.qualityHint')}</span>
    </div>
  );
}
