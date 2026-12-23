import { useT } from '@/hooks/useT';
import {
  CO_SECTION_CLASS,
  CO_STAGE_TOP_CLASS,
  CO_STAT_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
} from '../../computerOrganizationStyles';
import {
  DRAM_COLS,
  DRAM_ROWS,
  type DramStep,
} from '../../engine/dram';
import {
  LESSON_BADGE_OFF_CLASS,
  LESSON_BADGE_ON_CLASS,
  LESSON_BIT_ACTIVE_CLASS,
  LESSON_BIT_CLASS,
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_DRAM_CELL_ACTIVE_CLASS,
  LESSON_DRAM_CELL_CLASS,
  LESSON_DRAM_CELL_OPEN_CLASS,
  LESSON_DRAM_GRID_CLASS,
  LESSON_MONO_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_STAT_GRID_CLASS,
} from '../lessonStyles';

export default function DramScene({ step }: { step: DramStep }) {
  const t = useT('coLessons');
  return (
    <div className={LESSON_SCENE_CLASS}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className={CO_SECTION_CLASS}>{t('dram.labels.addressTitle')}</span>
        <div className="flex min-w-0 flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-text-subtle">{t('labels.row')}</span>
            <div className="flex gap-0.5 [direction:ltr]">
              {step.rowBits.split('').map((bit, position) => (
                <span key={position} className={LESSON_BIT_ACTIVE_CLASS}>
                  {bit}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-text-subtle">{t('labels.column')}</span>
            <div className="flex gap-0.5 [direction:ltr]">
              {step.colBits.split('').map((bit, position) => (
                <span key={position} className={LESSON_BIT_CLASS}>
                  {bit}
                </span>
              ))}
            </div>
          </div>
          <span className={`${LESSON_MONO_CLASS} pb-1`}>
            {t('dram.labels.addressValue', {
              binary: step.binary,
              address: step.address,
              row: step.row,
              column: step.column,
            })}
          </span>
        </div>
      </div>

      <div className={CO_STAGE_TOP_CLASS}>
        <span className={CO_SECTION_CLASS}>{t('dram.labels.gridTitle')}</span>
        <span className={step.rowHit ? LESSON_BADGE_ON_CLASS : LESSON_BADGE_OFF_CLASS}>
          {t(step.rowHit ? 'labels.rowHit' : 'labels.rowMiss')}
        </span>
      </div>

      <div className="min-w-0 overflow-x-auto">
        <div className="flex w-fit flex-col gap-1 [direction:ltr]">
          {Array.from({ length: DRAM_ROWS }, (_, row) => (
            <div key={row} className="flex items-center gap-2">
              <span className="w-12 shrink-0 font-mono text-[10px] text-text-subtle">
                {t('dram.labels.rowLabel', { row })}
              </span>
              <div className={LESSON_DRAM_GRID_CLASS}>
                {Array.from({ length: DRAM_COLS }, (_, column) => {
                  const isActive = row === step.row && column === step.column;
                  const isOpen = row === step.rowBuffer;
                  const className = isActive
                    ? LESSON_DRAM_CELL_ACTIVE_CLASS
                    : isOpen
                      ? LESSON_DRAM_CELL_OPEN_CLASS
                      : LESSON_DRAM_CELL_CLASS;
                  return (
                    <span key={column} className={className} title={`${row}:${column}`}>
                      {row}
                      {column}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className={LESSON_CARD_CLASS}>
        <h3 className={LESSON_CARD_TITLE_CLASS}>{t('dram.labels.rowBuffer')}</h3>
        <span className={LESSON_MONO_CLASS}>
          {step.rowBufferBefore === null
            ? t('dram.labels.bufferEmpty', { row: step.rowBuffer })
            : t('dram.labels.bufferMoved', {
                before: step.rowBufferBefore,
                after: step.rowBuffer,
              })}
        </span>
      </section>

      <div className={LESSON_STAT_GRID_CLASS}>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('labels.accessTime')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {t('labels.timeValue', { value: step.accessNs })}
          </span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('labels.elapsed')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {t('labels.timeValue', { value: step.elapsedNs })}
          </span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('labels.rowHits')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {step.rowHits}
          </span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('labels.rowMisses')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {step.rowMisses}
          </span>
        </div>
      </div>
    </div>
  );
}
