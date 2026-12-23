import { useT } from '@/hooks/useT';
import { aluControlSummary, readSignals } from '../engine/control';
import {
  CONTROL,
  type InstructionKind,
} from '../engine/instructions';
import {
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
      <div className="min-w-0 overflow-x-auto">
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
                <th scope="row" className={CO_SIGNAL_NAME_CLASS} dir="ltr">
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
      <p className={CO_PANEL_TEXT_CLASS} dir="ltr">
        {t('control.aluControl', { code: alu.code, op: alu.op })}
      </p>
    </section>
  );
}
