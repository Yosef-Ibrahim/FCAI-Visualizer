import { useT } from '@/hooks/useT';
import { aluControlSummary, readSignals } from '../engine/control';
import {
  CONTROL,
  type InstructionKind,
} from '../engine/instructions';
import {
  CO_STACK_CARD_CLASS,
  CO_STACK_HEAD_CLASS,
  CO_STACK_LIST_CLASS,
  CO_STACK_TITLE_CLASS,
  CO_PANEL_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_PANEL_TITLE_CLASS,
  CO_SECTION_CLASS,
  CO_SIGNAL_HEAD_CLASS,
  CO_SIGNAL_NAME_CLASS,
  CO_SIGNAL_ROW_OFF_CLASS,
  CO_SIGNAL_ROW_ON_CLASS,
  CO_SIGNAL_TABLE_CLASS,
  CO_SIGNAL_VALUE_CLASS,
  CO_SIGNAL_WHAT_CLASS,
} from '../computerOrganizationStyles';

interface ControlPanelProps {
  kind: InstructionKind;
  /** Assembled text of the current instruction, printed in the heading line. */
  text: string;
}

/** The main Control unit and ALU control, shown as the book's signal table. */
export default function ControlPanel({ kind, text }: ControlPanelProps) {
  const t = useT('computerOrganization');
  const signals = readSignals(CONTROL[kind]);
  const alu = aluControlSummary(kind);

  return (
    <section className={CO_PANEL_CLASS} aria-label={t('control.title')}>
      <h2 className={CO_PANEL_TITLE_CLASS}>{t('control.title')}</h2>
      <p className={CO_PANEL_TEXT_CLASS}>{t('control.lead')}</p>
      <span className={CO_SECTION_CLASS}>{t('control.current', { text })}</span>
      {/* Wide: the book's table, with the signal name pinned in view. */}
      <div className="hidden min-w-0 overflow-x-auto [scrollbar-width:thin] sm:block">
        <table className={CO_SIGNAL_TABLE_CLASS}>
          <thead>
            <tr>
              <th scope="col" className={CO_SIGNAL_HEAD_CLASS}>
                {t('control.columnSignal')}
              </th>
              <th scope="col" className={CO_SIGNAL_HEAD_CLASS}>
                {t('control.columnValue')}
              </th>
              <th scope="col" className={CO_SIGNAL_HEAD_CLASS}>
                {t('control.columnWhat')}
              </th>
            </tr>
          </thead>
          <tbody>
            {signals.map((signal) => (
              <tr key={signal.key} className={signal.asserted ? CO_SIGNAL_ROW_ON_CLASS : CO_SIGNAL_ROW_OFF_CLASS}>
                <th scope="row" className={`${CO_SIGNAL_NAME_CLASS} sticky start-0 bg-surface`} dir="ltr">
                  {signal.key}
                </th>
                <td className={CO_SIGNAL_VALUE_CLASS} dir="ltr">
                  {signal.bits}
                </td>
                <td className={CO_SIGNAL_WHAT_CLASS}>{t(`control.signal.${signal.key}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Narrow: one card per signal, so the description wraps instead of clipping. */}
      <div className={`${CO_STACK_LIST_CLASS} sm:hidden`}>
        {signals.map((signal) => (
          <article
            key={signal.key}
            className={`${CO_STACK_CARD_CLASS} ${signal.asserted ? CO_SIGNAL_ROW_ON_CLASS : ''}`}
          >
            <div className={CO_STACK_HEAD_CLASS}>
              <span className={CO_STACK_TITLE_CLASS} dir="ltr">
                {signal.key}
              </span>
              <span className="font-mono text-[12px] font-bold text-foreground" dir="ltr">
                {signal.bits}
              </span>
            </div>
            <p className="m-0 text-[12px] leading-[1.5] text-text-subtle">
              {t(`control.signal.${signal.key}`)}
            </p>
          </article>
        ))}
      </div>
      <p className={CO_PANEL_TEXT_CLASS} dir="ltr">
        {t('control.aluControl', { code: alu.code, op: alu.op })}
      </p>
    </section>
  );
}
