// @ts-check

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import {
  VIZ_DESCRIPTION_CLASS,
  VIZ_EYEBROW_CLASS,
  VIZ_HEADER_CLASS,
  VIZ_STATS_CLASS,
  VIZ_STAT_VALUE_CLASS,
  VIZ_TITLE_CLASS,
} from '@/shared/styles/vizShell.js';
import { GRAPH_VISUALIZER_ALGOS } from '../engine/index';
import { GX_CHIP_CLASS, GX_HEADER_COPY_CLASS, GX_HEADER_META_CLASS, GX_TABS_LIST_CLASS } from '../gxStyles';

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
export interface GraphsHeaderProps {
  algo: string;
  onAlgoChange: (algo: string) => void;
  complexity?: { time?: string; avg?: string; worst?: string; space?: string; [key: string]: unknown } | null;
  nodeCount: number;
  edgeCount: number;
  start: number;
}
export default function GraphsHeader({
  algo,
  onAlgoChange,
  complexity,
  nodeCount,
  edgeCount,
  start,
}: GraphsHeaderProps) {
  const t = useT('graphs');
  const tCommon = useT();
  const title = tCommon(`algorithms:${algo}.name`, { defaultValue: algo.toUpperCase() });

  return (
    <header className={VIZ_HEADER_CLASS}>
      <div className={GX_HEADER_COPY_CLASS}>
        <p className={VIZ_EYEBROW_CLASS}>{t('title')}</p>
        <h1 className={VIZ_TITLE_CLASS}>{title}</h1>
        <p className={VIZ_DESCRIPTION_CLASS}>{t(`algos.${algo}.description`)}</p>
      </div>

      <div className={GX_HEADER_META_CLASS}>
        <Tabs
          value={algo}
          onValueChange={(value) => {
            if (value) onAlgoChange(value);
          }}
        >
          <TabsList className={GX_TABS_LIST_CLASS} aria-label={t('tabs.aria')}>
            {GRAPH_VISUALIZER_ALGOS.map((id) => (
              <TabsTrigger key={id} value={id}>
                {tCommon(`algorithms:${id}.name`, { defaultValue: id.toUpperCase() })}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className={VIZ_STATS_CLASS}>
          <Badge variant="secondary">
            <span>{t('stats.nodes')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{nodeCount}</span>
          </Badge>
          <Badge variant="secondary">
            <span>{t('stats.edges')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{edgeCount}</span>
          </Badge>
          <Badge variant="secondary">
            <span>{t('stats.start')}</span>
            <span className={VIZ_STAT_VALUE_CLASS}>{start}</span>
          </Badge>
        </div>

        {complexity && (
          <div className={VIZ_STATS_CLASS} aria-label={t('complexity.aria')}>
            {COMPLEXITY_ROWS.map((row) => (
              <Badge key={row} variant="outline" className={GX_CHIP_CLASS}>
                <span>{t(`complexity.${row}`)}</span>
                <code>{String(complexity[row] ?? '')}</code>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
