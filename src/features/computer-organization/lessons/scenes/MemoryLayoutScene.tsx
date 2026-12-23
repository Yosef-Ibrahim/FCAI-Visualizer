import { useT } from '@/hooks/useT';
import { CO_SECTION_CLASS } from '../../computerOrganizationStyles';
import {
  WORD_BYTES,
  type MemoryCell,
  type MemoryLayoutStep,
} from '../../engine/memoryLayout';
import {
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_CELL_ADDRESS_CLASS,
  LESSON_CELL_BYTE_CLASS,
  LESSON_CELL_GRID_CLASS,
  LESSON_CELL_LABEL_CLASS,
  LESSON_FORMULA_CLASS,
  LESSON_MEMORY_CELL_ACTIVE_CLASS,
  LESSON_MEMORY_CELL_CLASS,
  LESSON_MEMORY_CELL_PAD_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_SCENE_NOTE_CLASS,
  LESSON_SCENE_SCROLL_CLASS,
} from '../lessonStyles';

const hex = (value: number): string => `0x${value.toString(16).toUpperCase()}`;

function cellClass(step: MemoryLayoutStep, cell: MemoryCell): string {
  if (cell.kind === 'padding') return LESSON_MEMORY_CELL_PAD_CLASS;
  if (step.kind === 'alignment' && step.address !== null) {
    const inMisaligned = cell.address >= step.address && cell.address < step.address + WORD_BYTES;
    return inMisaligned ? LESSON_MEMORY_CELL_ACTIVE_CLASS : LESSON_MEMORY_CELL_CLASS;
  }
  return step.kind === 'endianBig' || step.kind === 'endianLittle'
    ? LESSON_MEMORY_CELL_ACTIVE_CLASS
    : LESSON_MEMORY_CELL_CLASS;
}

function cellText(cell: MemoryCell, t: (key: string) => string): string {
  if (cell.byte) return cell.byte;
  if (!cell.label) return '—';
  if (cell.label.startsWith('A[')) return cell.label;
  if (cell.kind === 'padding') return t('memoryLayout.labels.pad');
  return t(`memoryLayout.labels.field.${cell.label}`);
}

export default function MemoryLayoutScene({ step }: { step: MemoryLayoutStep }) {
  const t = useT('coLessons');
  const showLegend = step.kind !== 'endianBig' && step.kind !== 'endianLittle';

  return (
    <div className={LESSON_SCENE_CLASS}>
      <div className={LESSON_SCENE_SCROLL_CLASS}>
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className={CO_SECTION_CLASS}>
            {t(`memoryLayout.labels.stepKind.${step.kind}`)}
          </span>
          <div className={LESSON_CELL_GRID_CLASS}>
            {step.cells.map((cell) => (
              <div key={`${cell.address}-${cell.label}`} className={cellClass(step, cell)}>
                <span className={LESSON_CELL_ADDRESS_CLASS}>{hex(cell.address)}</span>
                <span className={LESSON_CELL_BYTE_CLASS}>{cellText(cell, t)}</span>
                {cell.label.startsWith('A[') && !cell.byte && (
                  <span className={LESSON_CELL_LABEL_CLASS}>{hex(cell.address)}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="flex flex-wrap gap-3 text-[11px] text-text-subtle">
          <span>{t('memoryLayout.labels.legendData')}</span>
          <span>{t('memoryLayout.labels.legendPadding')}</span>
        </div>
      )}

      {step.word !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('labels.word')}</span>
          <span className={LESSON_FORMULA_CLASS}>
            {t('memoryLayout.labels.wordFormula', {
              word: hex(step.word),
              base: hex(step.base),
            })}
          </span>
        </div>
      )}

      {step.kind === 'array' && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('memoryLayout.labels.arrayTitle')}</span>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('memoryLayout.labels.arrayNote', {
              base: hex(step.base),
              count: step.cells.length / WORD_BYTES,
              stride: WORD_BYTES,
            })}
          </p>
        </div>
      )}

      {step.kind === 'arrayOffset' && step.offset !== null && step.address !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('memoryLayout.labels.arrayOffsetTitle')}</span>
          <p className={LESSON_FORMULA_CLASS}>
            {t('memoryLayout.labels.arrayFormula', {
              base: hex(step.base),
              index: step.arrayIndex ?? 0,
              stride: WORD_BYTES,
              offset: step.offset,
              address: hex(step.address),
            })}
          </p>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('memoryLayout.labels.arrayInstruction', {
              offset: step.offset,
              base: hex(step.base),
            })}
          </p>
        </div>
      )}

      {(step.kind === 'struct' || step.kind === 'structPacked') && step.structSize !== null && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('memoryLayout.labels.structTitle')}</span>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('memoryLayout.labels.structInfo', {
              size: step.structSize,
              padding: step.paddingBytes,
            })}
          </p>
        </div>
      )}

      {step.kind === 'alignment' && step.address !== null && step.alignment > 0 && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('memoryLayout.labels.alignmentTitle')}</span>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {t('memoryLayout.labels.alignmentNote', {
              alignment: step.alignment,
              start: hex(step.address),
              end: hex(step.address + WORD_BYTES - 1),
              boundary: hex(step.base + WORD_BYTES),
            })}
          </p>
        </div>
      )}
    </div>
  );
}
