import { useT } from '@/hooks/useT';
import { COMPONENT_SIGNALS, readSignal } from '../engine/control';
import type { ControlSignals } from '../engine/instructions';
import {
  CO_CHIP_LIST_CLASS,
  CO_CHIP_OFF_CLASS,
  CO_CHIP_ON_CLASS,
  CO_CLEAR_CLASS,
  CO_PANEL_CLASS,
  CO_PANEL_HEAD_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_PANEL_TITLE_CLASS,
  CO_SECTION_CLASS,
} from '../computerOrganizationStyles';

interface ComponentInspectorProps {
  /** Id of the clicked block, or null when nothing is selected. */
  selected: string | null;
  /** Current step's control signals, so the chips show live values. */
  control: ControlSignals;
  onClear: () => void;
}

/** What the clicked block does, plus the control signals that touch it. */
export default function ComponentInspector({ selected, control, onClear }: ComponentInspectorProps) {
  const t = useT('computerOrganization');

  if (!selected) {
    return (
      <aside className={CO_PANEL_CLASS}>
        <h2 className={CO_PANEL_TITLE_CLASS}>{t('components.hintTitle')}</h2>
        <p className={CO_PANEL_TEXT_CLASS}>{t('components.hint')}</p>
      </aside>
    );
  }

  const related = COMPONENT_SIGNALS[selected] ?? [];

  return (
    <aside className={CO_PANEL_CLASS} aria-live="polite">
      <div className={CO_PANEL_HEAD_CLASS}>
        <h2 className={CO_PANEL_TITLE_CLASS}>{t(`components.${selected}.title`)}</h2>
        <button type="button" className={CO_CLEAR_CLASS} onClick={onClear}>
          {t('components.clear')}
        </button>
      </div>
      <p className={CO_PANEL_TEXT_CLASS}>{t(`components.${selected}.what`)}</p>
      {related.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className={CO_SECTION_CLASS}>{t('components.signals')}</span>
          <ul className={CO_CHIP_LIST_CLASS}>
            {related.map((key) => {
              const reading = readSignal(control, key);
              return (
                <li
                  key={key}
                  className={reading.asserted ? CO_CHIP_ON_CLASS : CO_CHIP_OFF_CLASS}
                  dir="ltr"
                >
                  {key} = {reading.bits}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
