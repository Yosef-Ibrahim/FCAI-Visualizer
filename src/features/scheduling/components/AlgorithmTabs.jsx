// @ts-check

import { useT } from '../../../hooks/useT';

/**
 * The seven scheduler tabs. Switching keeps the current route family.
 *
 * @param {{ ids: readonly string[], activeId: string, onSelect: (id: string) => void }} props
 */
export default function AlgorithmTabs({ ids, activeId, onSelect }) {
  const t = useT('scheduling');

  return (
    <div className="sched-algo-tabs" role="tablist" aria-label={t('controls.algorithm')}>
      {ids.map((id) => {
        const isActive = id === activeId;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`sched-algo-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onSelect(id)}
          >
            {t(`algos.${id}.name`)}
          </button>
        );
      })}
    </div>
  );
}
