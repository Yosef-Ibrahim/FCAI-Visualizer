// @ts-check

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { GRAPH_VISUALIZER_ALGOS } from '../engine/index.js';

const COMPLEXITY_ROWS = ['access', 'search', 'insert', 'delete', 'space'];

/**
 * @param {{
 *   algo: string,
 *   onAlgoChange: (algo: string) => void,
 *   complexity: Record<string, string> | undefined,
 *   nodeCount: number,
 *   edgeCount: number,
 *   start: number,
 * }} props
 */
export default function GraphsHeader({
  algo,
  onAlgoChange,
  complexity,
  nodeCount,
  edgeCount,
  start,
}) {
  const t = useT('graphs');
  const tCommon = useT();
  const title = tCommon(`algorithms:${algo}.name`, { defaultValue: algo.toUpperCase() });

  return (
    <header className="gx-header">
      <div className="gx-header__copy">
        <p className="gx-eyebrow">{t('title')}</p>
        <h1 className="gx-title">{title}</h1>
        <p className="gx-description">{t(`algos.${algo}.description`)}</p>
      </div>

      <div className="gx-header__meta">
        <Tabs
          value={algo}
          onValueChange={(value) => {
            if (value) onAlgoChange(value);
          }}
        >
          <TabsList className="gx-tabs__list" aria-label={t('tabs.aria')}>
            {GRAPH_VISUALIZER_ALGOS.map((id) => (
              <TabsTrigger key={id} value={id} className="gx-tabs__trigger">
                {tCommon(`algorithms:${id}.name`, { defaultValue: id.toUpperCase() })}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="gx-stats">
          <Badge variant="secondary" className="gx-stat">
            <span>{t('stats.nodes')}</span>
            <span className="gx-stat__value">{nodeCount}</span>
          </Badge>
          <Badge variant="secondary" className="gx-stat">
            <span>{t('stats.edges')}</span>
            <span className="gx-stat__value">{edgeCount}</span>
          </Badge>
          <Badge variant="secondary" className="gx-stat">
            <span>{t('stats.start')}</span>
            <span className="gx-stat__value">{start}</span>
          </Badge>
        </div>

        {complexity && (
          <div className="gx-complexity" aria-label={t('complexity.aria')}>
            {COMPLEXITY_ROWS.map((row) => (
              <Badge key={row} variant="outline" className="gx-chip">
                <span>{t(`complexity.${row}`)}</span>
                <code>{complexity[row]}</code>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
