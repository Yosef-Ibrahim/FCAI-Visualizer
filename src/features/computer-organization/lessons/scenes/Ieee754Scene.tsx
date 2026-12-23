import { useT } from '@/hooks/useT';
import { CO_SECTION_CLASS } from '../../computerOrganizationStyles';
import {
  DOUBLE_BIAS,
  DOUBLE_EXP_BITS,
  DOUBLE_FRAC_BITS,
  SINGLE_BIAS,
  SINGLE_EXP_BITS,
  SINGLE_FRAC_BITS,
  type Ieee754Step,
} from '../../engine/ieee754';
import {
  LESSON_CARD_ACTIVE_CLASS,
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_FIELD_BITS_CLASS,
  LESSON_FIELD_CLASS,
  LESSON_FIELD_NAME_CLASS,
  LESSON_FIELD_RANGE_CLASS,
  LESSON_FIELD_ROW_CLASS,
  LESSON_MONO_CLASS,
  LESSON_MONO_STRONG_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_SCENE_NOTE_CLASS,
  LESSON_SCENE_SCROLL_CLASS,
} from '../lessonStyles';

export default function Ieee754Scene({ step }: { step: Ieee754Step }) {
  const t = useT('coLessons');
  const exponentWidth = step.mode === 'double' ? DOUBLE_EXP_BITS : SINGLE_EXP_BITS;
  const fractionWidth = step.mode === 'double' ? DOUBLE_FRAC_BITS : SINGLE_FRAC_BITS;
  const isDouble = step.mode === 'double';

  return (
    <div className={LESSON_SCENE_CLASS}>
      <div className={LESSON_SCENE_SCROLL_CLASS}>
        <div className="flex min-w-[560px] flex-col gap-1.5">
          <span className={CO_SECTION_CLASS}>
            {t(isDouble ? 'ieee754.labels.doubleTitle' : 'ieee754.labels.singleTitle')}
          </span>
          <div className={LESSON_FIELD_ROW_CLASS}>
            <div className={LESSON_FIELD_CLASS} style={{ flexGrow: 1, flexBasis: 0 }}>
              <span className={LESSON_FIELD_NAME_CLASS}>{t('labels.sign')}</span>
              <span className={LESSON_FIELD_BITS_CLASS}>
                {step.sign === null ? '—' : step.sign}
              </span>
              <span className={LESSON_FIELD_RANGE_CLASS}>
                {t('ieee754.labels.signField', { bits: 1 })}
              </span>
            </div>
            <div className={LESSON_FIELD_CLASS} style={{ flexGrow: exponentWidth, flexBasis: 0 }}>
              <span className={LESSON_FIELD_NAME_CLASS}>{t('labels.exponentField')}</span>
              <span className={LESSON_FIELD_BITS_CLASS}>{step.exponentBits ?? '—'}</span>
              <span className={LESSON_FIELD_RANGE_CLASS}>
                {t('ieee754.labels.exponentField', { bits: exponentWidth })}
              </span>
            </div>
            <div className={LESSON_FIELD_CLASS} style={{ flexGrow: fractionWidth, flexBasis: 0 }}>
              <span className={LESSON_FIELD_NAME_CLASS}>{t('labels.fraction')}</span>
              <span className={`${LESSON_FIELD_BITS_CLASS} break-all`}>
                {step.fractionBits ?? '—'}
              </span>
              <span className={LESSON_FIELD_RANGE_CLASS}>
                {t('ieee754.labels.fractionField', { bits: fractionWidth })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {step.kind === 'layout' && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('ieee754.labels.layoutTitle')}</span>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('ieee754.labels.layoutNote', {
              sign: 1,
              exponent: SINGLE_EXP_BITS,
              fraction: SINGLE_FRAC_BITS,
              bias: SINGLE_BIAS,
            })}
          </p>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('ieee754.labels.layoutNote', {
              sign: 1,
              exponent: DOUBLE_EXP_BITS,
              fraction: DOUBLE_FRAC_BITS,
              bias: DOUBLE_BIAS,
            })}
          </p>
        </div>
      )}

      {step.hex !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('ieee754.labels.machineWord')}</span>
          <span className={LESSON_MONO_STRONG_CLASS}>{step.hex}</span>
          {step.bits !== null && (
            <span className={`${LESSON_MONO_CLASS} break-all`}>{step.bits}</span>
          )}
        </div>
      )}

      {step.normalized !== null && step.unbiased !== null && (
        <div className={LESSON_CARD_ACTIVE_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('ieee754.labels.normalized')}</span>
          <span className={LESSON_MONO_STRONG_CLASS}>
            {t('ieee754.labels.normalizedValue', {
              normalized: step.normalized,
              exponent: step.unbiased,
            })}
          </span>
        </div>
      )}

      {step.value !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('ieee754.labels.decodedValue')}</span>
          <span className={LESSON_MONO_STRONG_CLASS}>{step.value}</span>
        </div>
      )}
    </div>
  );
}
