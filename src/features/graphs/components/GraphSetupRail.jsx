// @ts-check

import { Play, Shuffle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import { MAX_NODES, MIN_NODES } from '../utils/graphModel.js';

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
}) {
  const t = useT('graphs');

  return (
    <aside className="gx-rail" aria-label={t('setup.aria')}>
      <section className="gx-section">
        <span className="gx-label">{t('setup.graph')}</span>
        <div className="gx-row">
          <label className="gx-field gx-field--inline">
            <span>{t('setup.nodeCount')}</span>
            <select
              className="gx-select"
              value={nodeCount}
              onChange={(event) => onNodeCountChange(Number(event.target.value))}
            >
              {NODE_COUNTS.map((count) => (
                <option key={count} value={count}>{count}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="gx-row">
          <Button type="button" variant="outline" size="sm" onClick={onCreate}>
            {t('setup.create')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onRandom}>
            <Shuffle />
            {t('setup.random')}
          </Button>
        </div>
        <p className="gx-hint">
          {pendingSource === null
            ? t('setup.hint')
            : t('setup.pending', { id: pendingSource })}
        </p>
      </section>

      <section className="gx-section">
        <span className="gx-label">{t('setup.edgeMode')}</span>
        <ToggleGroup
          type="single"
          value={directed ? 'directed' : 'undirected'}
          onValueChange={(value) => {
            if (value) onDirectedChange(value === 'directed');
          }}
          variant="outline"
          size="sm"
          className="gx-toggle"
          aria-label={t('setup.edgeMode')}
        >
          <ToggleGroupItem value="undirected">{t('setup.undirected')}</ToggleGroupItem>
          <ToggleGroupItem value="directed">{t('setup.directed')}</ToggleGroupItem>
        </ToggleGroup>

        <label className="gx-field">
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

      <section className="gx-section">
        <span className="gx-label">{t('setup.traversal')}</span>
        <label className="gx-field">
          <span>{t('setup.start')}</span>
          <select
            className="gx-select"
            value={start}
            onChange={(event) => onStartChange(Number(event.target.value))}
          >
            {nodeIds.map((id) => (
              <option key={id} value={id}>{id}</option>
            ))}
          </select>
        </label>
        <Button type="button" className="gx-run" onClick={onRun}>
          <Play />
          {t('setup.run')}
        </Button>
      </section>

      <section className="gx-section">
        <div className="gx-row">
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
        <p className="gx-notice gx-notice--error" role="alert">
          {t(notice.key.replace(/^graphs:/, ''))}
        </p>
      )}
    </aside>
  );
}
