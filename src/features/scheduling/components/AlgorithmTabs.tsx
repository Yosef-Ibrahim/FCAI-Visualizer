// @ts-check

import { useT } from '../../../hooks/useT';
import { SCHED_ALGO_TABS_CLASS, schedAlgoTabClass } from '../schedStyles';

export interface AlgorithmTabsProps {
  ids: readonly string[];
  activeId: string;
  onSelect: (id: string) => void;
}

/**
 * The seven scheduler tabs. Switching keeps the current route family.
 */
export default function AlgorithmTabs({ ids, activeId, onSelect }: AlgorithmTabsProps) {
  const t = useT('scheduling');

  return (
    <div className={SCHED_ALGO_TABS_CLASS} role="tablist" aria-label={t('controls.algorithm')}>
      {ids.map((id) => {
        const isActive = id === activeId;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={schedAlgoTabClass(isActive)}
            onClick={() => onSelect(id)}
          >
            {t(`algos.${id}.name`)}
          </button>
        );
      })}
    </div>
  );
}
