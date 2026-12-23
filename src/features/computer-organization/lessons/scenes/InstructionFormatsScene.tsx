import { useT } from '@/hooks/useT';
import { CO_SECTION_CLASS } from '../../computerOrganizationStyles';
import type { InstructionFormatsStep } from '../../engine/instructionFormats';
import {
  LESSON_CARD_ACTIVE_CLASS,
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_FIELD_BITS_CLASS,
  LESSON_FIELD_CLASS,
  LESSON_FIELD_NAME_CLASS,
  LESSON_FIELD_RANGE_CLASS,
  LESSON_FIELD_ROW_CLASS,
  LESSON_FIELD_VALUE_CLASS,
  LESSON_FORMULA_CLASS,
  LESSON_MONO_CLASS,
  LESSON_MONO_STRONG_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_SCENE_SCROLL_CLASS,
} from '../lessonStyles';

/** Groups a bit string in nibbles so 32 bits stay readable. */
function groupBits(bits: string): string {
  return bits.replace(/(.{4})(?=.)/g, '$1 ');
}

const hex32 = (value: number): string => `0x${value.toString(16).toUpperCase().padStart(8, '0')}`;

export default function InstructionFormatsScene({ step }: { step: InstructionFormatsStep }) {
  const t = useT('coLessons');
  const address = step.fields.find((field) => field.id === 'address')?.value ?? 0;

  return (
    <div className={LESSON_SCENE_CLASS}>
      <span className={CO_SECTION_CLASS}>{t(`instructionFormats.labels.format.${step.format}`)}</span>

      <div className={LESSON_SCENE_SCROLL_CLASS}>
        <div className={LESSON_FIELD_ROW_CLASS}>
          {step.fields.map((field) => (
            <div
              key={field.id}
              className={LESSON_FIELD_CLASS}
              style={{ flexGrow: field.width, flexBasis: 0 }}
            >
              <span className={LESSON_FIELD_NAME_CLASS}>{field.id}</span>
              <span className={LESSON_FIELD_BITS_CLASS}>{groupBits(field.bits)}</span>
              <span className={LESSON_FIELD_RANGE_CLASS}>
                {t('instructionFormats.labels.range', { hi: field.hi, lo: field.lo })}
              </span>
              <span className={LESSON_FIELD_VALUE_CLASS}>
                {field.register ? `${field.register} = ${field.value}` : field.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('instructionFormats.labels.machineWord')}</span>
        <span className={LESSON_MONO_STRONG_CLASS}>{step.hex}</span>
        <span className={`${LESSON_MONO_CLASS} break-all`}>{groupBits(step.binary)}</span>
      </div>

      <div className={LESSON_CARD_ACTIVE_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('labels.assembly')}</span>
        <span className={LESSON_MONO_STRONG_CLASS}>{step.assembly}</span>
      </div>

      {step.target !== null && step.pc !== null && step.pcPlus4 !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('instructionFormats.labels.jumpTitle')}</span>
          <p className={LESSON_FORMULA_CLASS}>
            {t('instructionFormats.labels.jumpFormula', {
              pc: hex32(step.pc),
              pcPlus4: hex32(step.pcPlus4),
              address,
              shifted: hex32((address << 2) >>> 0),
              target: hex32(step.target),
            })}
          </p>
        </div>
      )}
    </div>
  );
}
