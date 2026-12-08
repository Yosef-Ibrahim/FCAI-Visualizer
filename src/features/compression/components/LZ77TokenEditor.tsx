// @ts-check

import { useMemo } from 'react';
import { Check, PencilLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { parseLZ77Tokens } from '../engine/lz77';
import { stepText } from '@/i18n/stepText';
import {
  CX_DECODED_CLASS,
  CX_DECODED_TEXT_CLASS,
  CX_FIELD_LABEL_CLASS,
  CX_RAIL_CARD_HEAD_CLASS,
  CX_RAIL_CARD_TITLE_CLASS,
  CX_TEXTAREA_CODE_CLASS,
  CX_TOKEN_EDITOR_CLASS,
  cxHintClass,
  cxLimitChipClass,
} from '../cxStyles';

/**
 * Dedicated editor for decoding hand-edited LZ77 tags.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {{ text: string, steps: object[] }|null} props.decoded
 * @param {(value: string) => void} props.onChange
 * @param {() => void} props.onDecode
 */
interface LZ77TokenEditorProps {
  value: string;
  decoded: { text?: string; steps?: Array<Record<string, unknown>> } | null;
  onChange: (value: string) => void;
  onDecode: () => void;
}

export default function LZ77TokenEditor({ value, decoded, onChange, onDecode }: LZ77TokenEditorProps) {
  const t = useT();
  const parsed = useMemo(() => {
    if (!value.trim()) return { count: 0, error: false };
    try {
      return { count: parseLZ77Tokens(value).length, error: false };
    } catch {
      return { count: 0, error: true };
    }
  }, [value]);

  return (
    <div className={CX_TOKEN_EDITOR_CLASS}>
      <div className={CX_RAIL_CARD_HEAD_CLASS}>
        <h3 className={CX_RAIL_CARD_TITLE_CLASS}>
          <PencilLine size={14} />
          {t('compression:visualizer.input.tokenEditor')}
        </h3>
        <span className={cxLimitChipClass(parsed.error)}>
          {parsed.error
            ? t('compression:errors.tokensInvalid')
            : t('compression:visualizer.input.tokenCount', { count: parsed.count })}
        </span>
      </div>
      <textarea
        className={CX_TEXTAREA_CODE_CLASS}
        rows={5}
        dir="ltr"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={t('compression:visualizer.input.tokenEditor')}
        aria-invalid={parsed.error}
      />
      <p className={cxHintClass()}>{t('catalog:compression.visualizer.tokenFormat')}</p>
      <Button type="button" size="sm" variant="outline" onClick={onDecode}>
        <Check />
        {t('compression:visualizer.input.decode')}
      </Button>
      {decoded ? (
        <div className={CX_DECODED_CLASS}>
          <span className={CX_FIELD_LABEL_CLASS}>{t('compression:visualizer.results.decoded')}</span>
          <output className={CX_DECODED_TEXT_CLASS} dir="auto">{decoded.text || '∅'}</output>
          {(decoded.steps ?? []).length ? (
            <p className={cxHintClass()}>{stepText((decoded.steps ?? []).at(-1))}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
