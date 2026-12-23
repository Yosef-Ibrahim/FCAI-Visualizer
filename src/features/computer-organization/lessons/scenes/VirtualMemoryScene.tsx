import { useT } from '@/hooks/useT';
import { CO_SECTION_CLASS } from '../../computerOrganizationStyles';
import {
  TLB_ENTRIES,
  formatOffset,
  formatPa,
  formatPpn,
  formatVa,
  formatVpn,
  type VirtualMemoryStep,
} from '../../engine/virtualMemory';
import {
  LESSON_BADGE_OFF_CLASS,
  LESSON_BADGE_ON_CLASS,
  LESSON_CARD_ACTIVE_CLASS,
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_GRID_THREE_CLASS,
  LESSON_MONO_CLASS,
  LESSON_MONO_STRONG_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_SCENE_NOTE_CLASS,
  LESSON_TABLE_CELL_ACTIVE_CLASS,
  LESSON_TABLE_CELL_CLASS,
  LESSON_TABLE_CLASS,
  LESSON_TABLE_HEAD_CLASS,
} from '../lessonStyles';

export default function VirtualMemoryScene({ step }: { step: VirtualMemoryStep }) {
  const t = useT('coLessons');
  const vaActive = step.kind === 'split' || step.kind === 'tlbHit';
  const tlbActive = step.kind === 'tlbMiss' || step.kind === 'tlbFill' || step.kind === 'tlbHit';
  const tableActive = step.kind === 'pageWalk' || step.kind === 'pageFault' || step.kind === 'diskLoad';
  const paActive = step.pa !== null;

  return (
    <div className={LESSON_SCENE_CLASS}>
      <div className={LESSON_GRID_THREE_CLASS}>
        <section className={vaActive ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
          <h3 className={LESSON_CARD_TITLE_CLASS}>{t('virtualMemory.labels.vaTitle')}</h3>
          <span className={LESSON_MONO_STRONG_CLASS}>{formatVa(step.va)}</span>
          <div className="grid min-w-0 grid-cols-[minmax(0,5fr)_minmax(0,3fr)] gap-1 [direction:ltr]">
            <div className="flex flex-col gap-0.5 rounded-md border border-border bg-background/60 px-2 py-1">
              <span className="text-[10px] uppercase tracking-[0.06em] text-text-subtle">
                {t('labels.vpn')} · 20
              </span>
              <span className={LESSON_MONO_CLASS}>{formatVpn(step.vpn)}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-border bg-background/60 px-2 py-1">
              <span className="text-[10px] uppercase tracking-[0.06em] text-text-subtle">
                {t('labels.offset')} · 12
              </span>
              <span className={LESSON_MONO_CLASS}>{formatOffset(step.offset)}</span>
            </div>
          </div>
        </section>

        <section className={tlbActive ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={LESSON_CARD_TITLE_CLASS}>
              {t('virtualMemory.labels.tlbTitle', { entries: TLB_ENTRIES })}
            </h3>
            {step.tlbHit && (
              <span className={LESSON_BADGE_ON_CLASS}>{t('virtualMemory.labels.tlbHit')}</span>
            )}
            {(step.kind === 'tlbMiss' || step.kind === 'pageFault') && (
              <span className={LESSON_BADGE_OFF_CLASS}>{t('virtualMemory.labels.tlbMiss')}</span>
            )}
          </div>
          <div className="min-w-0 overflow-x-auto">
            <table className={LESSON_TABLE_CLASS}>
              <thead>
                <tr>
                  <th className={LESSON_TABLE_HEAD_CLASS}>{t('labels.vpn')}</th>
                  <th className={LESSON_TABLE_HEAD_CLASS}>{t('labels.ppn')}</th>
                </tr>
              </thead>
              <tbody>
                {step.tlb.map((entry, slot) => {
                  const active = entry !== null && entry.vpn === step.vpn;
                  return (
                    <tr key={slot}>
                      <td className={active ? LESSON_TABLE_CELL_ACTIVE_CLASS : LESSON_TABLE_CELL_CLASS}>
                        {entry ? formatVpn(entry.vpn) : '—'}
                      </td>
                      <td className={active ? LESSON_TABLE_CELL_ACTIVE_CLASS : LESSON_TABLE_CELL_CLASS}>
                        {entry ? formatPpn(entry.ppn) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className={tableActive ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
          <h3 className={LESSON_CARD_TITLE_CLASS}>{t('virtualMemory.labels.pageTableTitle')}</h3>
          <span className={LESSON_MONO_CLASS}>
            {step.ppn !== null
              ? t('virtualMemory.labels.pageEntry', {
                  vpn: formatVpn(step.vpn),
                  ppn: formatPpn(step.ppn),
                })
              : step.valid === false
                ? t('virtualMemory.labels.pageInvalid', { vpn: formatVpn(step.vpn) })
                : t('virtualMemory.labels.pageMissing', { vpn: formatVpn(step.vpn) })}
          </span>
          {step.valid !== null && (
            <span className={step.valid ? LESSON_BADGE_ON_CLASS : LESSON_BADGE_OFF_CLASS}>
              {step.valid ? t('virtualMemory.labels.validEntry') : t('virtualMemory.labels.invalidEntry')}
            </span>
          )}
          {step.pageFault && (
            <span className={LESSON_BADGE_OFF_CLASS}>{t('virtualMemory.labels.pageFault')}</span>
          )}
        </section>
      </div>

      <section className={paActive ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={LESSON_CARD_TITLE_CLASS}>{t('virtualMemory.labels.paTitle')}</h3>
          {step.retry && (
            <span className={LESSON_BADGE_ON_CLASS}>{t('virtualMemory.labels.retry')}</span>
          )}
        </div>
        {step.pa !== null && step.ppn !== null ? (
          <>
            <span className={LESSON_MONO_STRONG_CLASS}>{formatPa(step.pa)}</span>
            <div className="grid min-w-0 grid-cols-[minmax(0,5fr)_minmax(0,3fr)] gap-1 [direction:ltr]">
              <div className="flex flex-col gap-0.5 rounded-md border border-border bg-background/60 px-2 py-1">
                <span className="text-[10px] uppercase tracking-[0.06em] text-text-subtle">
                  {t('labels.ppn')} · 18
                </span>
                <span className={LESSON_MONO_CLASS}>{formatPpn(step.ppn)}</span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-md border border-border bg-background/60 px-2 py-1">
                <span className="text-[10px] uppercase tracking-[0.06em] text-text-subtle">
                  {t('labels.offset')} · 12
                </span>
                <span className={LESSON_MONO_CLASS}>{formatOffset(step.offset)}</span>
              </div>
            </div>
            <p className={LESSON_SCENE_NOTE_CLASS}>{t('virtualMemory.labels.physicalNote')}</p>
          </>
        ) : (
          <span className={LESSON_MONO_CLASS}>—</span>
        )}
      </section>

      {(step.kind === 'pageFault' || step.kind === 'diskLoad') && (
        <section className={LESSON_CARD_CLASS}>
          <span className={CO_SECTION_CLASS}>{t('virtualMemory.labels.diskTitle')}</span>
          <p className={LESSON_SCENE_NOTE_CLASS}>
            {step.kind === 'pageFault'
              ? t('virtualMemory.labels.pageFaultNote', { vpn: formatVpn(step.vpn) })
              : t('virtualMemory.labels.diskLoadNote', {
                  vpn: formatVpn(step.vpn),
                  ppn: formatPpn(step.ppn ?? 0),
                })}
          </p>
        </section>
      )}
    </div>
  );
}
