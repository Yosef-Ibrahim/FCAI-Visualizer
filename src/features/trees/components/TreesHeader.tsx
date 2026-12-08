import { useT } from '../../../hooks/useT';
import { TREE_TYPES } from '../treesStore';
import type { TreeVisualizerType } from '../treesStore';
import {
  TX_EYEBROW_CLASS,
  TX_HEADER_CLASS,
  TX_HEADING_COPY_CLASS,
  TX_HEADING_TITLE_CLASS,
  TX_TYPE_TABS_CLASS,
  txTypeTabClass,
} from '../txStyles';

export interface TreesHeaderProps {
  type: TreeVisualizerType;
  fixed: boolean;
  onTypeChange: (type: TreeVisualizerType) => void;
}

export default function TreesHeader({ type, fixed, onTypeChange }: TreesHeaderProps) {
  const t = useT('trees');

  return (
    <header className={TX_HEADER_CLASS}>
      <div>
        <span className={TX_EYEBROW_CLASS}>{t('visualizer.eyebrow')}</span>
        <h1 className={TX_HEADING_TITLE_CLASS}>{t(`visualizer.type.${type}.title`)}</h1>
        <p className={TX_HEADING_COPY_CLASS}>{t(`visualizer.type.${type}.description`)}</p>
      </div>
      {!fixed && (
        <div className={TX_TYPE_TABS_CLASS} role="group" aria-label={t('visualizer.typesAria')}>
          {TREE_TYPES.map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={type === id}
              className={txTypeTabClass(type === id)}
              onClick={() => onTypeChange(id)}
            >
              {t(`visualizer.type.${id}.title`)}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
