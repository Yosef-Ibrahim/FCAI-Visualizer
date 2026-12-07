// @ts-check

import { Play, Shuffle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import {
  VIZ_FIELD_CLASS,
  VIZ_NOTICE_CLASS,
  VIZ_NOTICE_ERROR_CLASS,
  VIZ_RAIL_CLASS,
} from '@/shared/styles/vizShell.js';
import {
  GX_FIELD_INLINE_CLASS,
  GX_HINT_CLASS,
  GX_LABEL_CLASS,
  GX_ROW_CLASS,
  GX_RUN_CLASS,
  GX_SECTION_CLASS,
  GX_SELECT_CLASS,
  GX_TOGGLE_CLASS,
} from '../gxStyles';
import { MAX_NODES, MIN_NODES } from '../utils/graphModel';

const NODE_COUNTS = Array.from(
  { length: MAX_NODES - MIN_NODES + 1 },
  (_, index) => MIN_NODES + index,
);

/**
 * @param {{
 *   nodeCount: number,
 *   onNodeCountChange: (count: number) => void,
 *   onCreate: () => void,
 *   onRandom: () => void,
 *   directed: boolean,
 *   onDirectedChange: (directed: boolean) => void,
 *   weight: number,
 *   onWeightChange: (weight: number) => void,
 *   start: number,
 *   nodeIds: number[],
 *   onStartChange: (start: number) => void,
 *   onRun: () => void,
 *   onResetEdges: () => void,
 *   onClear: () => void,
 *   pendingSource: number | null,
 *   notice: { type: string, key: string } | null,
 * }} props
 */
export interface GraphSetupRailProps {
  nodeCount: number;
  onNodeCountChange: (count: number) => void;
  onCreate: () => void;
  onRandom: () => void;
  directed: boolean;
  onDirectedChange: (directed: boolean) => void;
  weight: number;
  onWeightChange: (weight: number) => void;
  start: number;
  nodeIds: number[];
  onStartChange: (id: number) => void;
  onRun: () => void;
  onResetEdges: () => void;
  onClear: () => void;
  pendingSource?: number | null;
  notice?: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
}
export default function GraphSetupRail({
  nodeCount,
  onNodeCountChange,
  onCreate,
  onRandom,
  directed,
  onDirectedChange,
  weight,
  onWeightChange,
  start,
  nodeIds,
  onStartChange,
  onRun,
  onResetEdges,
  onClear,
  pendingSource,
  notice,
}: GraphSetupRailProps) {
  const t = useT('graphs');

  return (
    <aside className={VIZ_RAIL_CLASS} aria-label={t('setup.aria')}>
      <section className={GX_SECTION_CLASS}>
        <span className={GX_LABEL_CLASS}>{t('setup.graph')}</span>
        <div className={GX_ROW_CLASS}>
          <label className={GX_FIELD_INLINE_CLASS}>
            <span>{t('setup.nodeCount')}</span>
            <select
              className={GX_SELECT_CLASS}
              value={nodeCount}
              onChange={(event) => onNodeCountChange(Number(event.target.value))}
            >
              {NODE_COUNTS.map((count) => (
                <option key={count} value={count}>{count}</option>
              ))}
            </select>
          </label>
        </div>
        <div className={GX_ROW_CLASS}>
          <Button type="button" variant="outline" size="sm" onClick={onCreate}>
            {t('setup.create')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onRandom}>
            <Shuffle />
            {t('setup.random')}
          </Button>
        </div>
        <p className={GX_HINT_CLASS}>
          {pendingSource === null
            ? t('setup.hint')
            : t('setup.pending', { id: pendingSource })}
        </p>
      </section>

      <section className={GX_SECTION_CLASS}>
        <span className={GX_LABEL_CLASS}>{t('setup.edgeMode')}</span>
        <ToggleGroup
          type="single"
          value={directed ? 'directed' : 'undirected'}
          onValueChange={(value) => {
            if (value) onDirectedChange(value === 'directed');
          }}
          variant="outline"
          size="sm"
          className={GX_TOGGLE_CLASS}
          aria-label={t('setup.edgeMode')}
        >
          <ToggleGroupItem value="undirected">{t('setup.undirected')}</ToggleGroupItem>
          <ToggleGroupItem value="directed">{t('setup.directed')}</ToggleGroupItem>
        </ToggleGroup>

        <label className={VIZ_FIELD_CLASS}>
          <span>{t('setup.weight')}</span>
          <Input
            type="number"
            min="1"
            max="99"
            value={weight}
            onChange={(event) => onWeightChange(Number(event.target.value))}
            inputMode="numeric"
          />
        </label>
      </section>

      <section className={GX_SECTION_CLASS}>
        <span className={GX_LABEL_CLASS}>{t('setup.traversal')}</span>
        <label className={VIZ_FIELD_CLASS}>
          <span>{t('setup.start')}</span>
          <select
            className={GX_SELECT_CLASS}
            value={start}
            onChange={(event) => onStartChange(Number(event.target.value))}
          >
            {nodeIds.map((id) => (
              <option key={id} value={id}>{id}</option>
            ))}
          </select>
        </label>
        <Button type="button" className={GX_RUN_CLASS} onClick={onRun}>
          <Play />
          {t('setup.run')}
        </Button>
      </section>

      <section className={GX_SECTION_CLASS}>
        <div className={GX_ROW_CLASS}>
          <Button type="button" variant="ghost" size="sm" onClick={onResetEdges}>
            {t('setup.resetEdges')}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            <Trash2 />
            {t('setup.clear')}
          </Button>
        </div>
      </section>

      {notice?.type === 'error' && (
        <p className={`${VIZ_NOTICE_CLASS} ${VIZ_NOTICE_ERROR_CLASS}`} role="alert">
          {t((notice.key ?? '').replace(/^graphs:/, ''))}
        </p>
      )}
    </aside>
  );
}
