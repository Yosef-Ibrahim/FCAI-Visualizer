// @ts-check

import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import {
  VIZ_NARRATION_CLASS,
  VIZ_STAGE_CLASS,
  VIZ_STAGE_LABEL_CLASS,
  VIZ_STAGE_TOP_CLASS,
} from '@/shared/styles/vizShell.js';
import {
  GX_LEGEND_CLASS,
  GX_LEGEND_ITEM_CLASS,
  GX_SCENE_CLASS,
  GX_STRIPS_CLASS,
  swatchClass,
} from '../gxStyles';
import DistanceTable from './DistanceTable';
import FrontierStrip from './FrontierStrip';
import GraphScene from './GraphScene';

const LEGEND_BY_ALGO = {
  bfs: ['visited', 'current'],
  dfs: ['visited', 'current', 'tree', 'back', 'forward', 'cross'],
  dijkstra: ['visited', 'current', 'path'],
};

/**
 * @param {{
 *   algo: string,
 *   graph: import('../utils/graphModel').GraphModel,
 *   step: import('../engine/steps').GraphStep | null,
 *   pendingSource: number | null,
 *   onNodeClick: (id: number) => void,
 *   onOpenCode: () => void,
 * }} props
 */
export interface GraphStageProps {
  algo: string;
  graph: import('../utils/graphModel').GraphModel;
  step?: { graph?: Record<string, unknown>; msg?: string; msgKey?: string; msgParams?: Record<string, unknown>; [key: string]: unknown } | null;
  pendingSource?: number | null;
  onNodeClick?: (id: number) => void;
  onOpenCode: () => void;
}
export default function GraphStage({
  algo,
  graph,
  step,
  pendingSource,
  onNodeClick,
  onOpenCode,
}: GraphStageProps) {
  const t = useT('graphs');
  const narration = step ? stepText(step) : t('narration.idle');
  const legend = (LEGEND_BY_ALGO as Record<string, readonly string[]>)[algo] ?? LEGEND_BY_ALGO.bfs;

  return (
    <section className={VIZ_STAGE_CLASS} aria-label={t('stage.aria')}>
      <div className={VIZ_STAGE_TOP_CLASS}>
        <span className={VIZ_STAGE_LABEL_CLASS}>{t('stage.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('code.open')}
        </Button>
      </div>

      <div className={`${GX_SCENE_CLASS} [--cam-controls-top:10px] [--cam-controls-bottom:auto] [--cam-controls-right:10px]`}>
        <GraphScene
          graph={graph}
          step={step}
          pendingSource={pendingSource}
          onNodeClick={onNodeClick}
        />
      </div>

      <div className={GX_STRIPS_CLASS}>
        <FrontierStrip algo={algo} step={step} />
        <DistanceTable step={step} />
      </div>

      <div className={GX_LEGEND_CLASS} aria-label={t('legend.aria')}>
        {legend.map((key) => (
          <span key={key} className={GX_LEGEND_ITEM_CLASS}>
            <span className={swatchClass(key)} aria-hidden="true" />
            {t(`legend.${key}`)}
          </span>
        ))}
      </div>

      <p className={VIZ_NARRATION_CLASS} role="status" aria-live="polite">
        {narration}
      </p>
    </section>
  );
}
