// @ts-check

import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import DistanceTable from './DistanceTable.jsx';
import FrontierStrip from './FrontierStrip.jsx';
import GraphScene from './GraphScene.jsx';

const LEGEND_BY_ALGO = {
  bfs: ['visited', 'current'],
  dfs: ['visited', 'current', 'tree', 'back', 'forward', 'cross'],
  dijkstra: ['visited', 'current', 'path'],
};

/**
 * @param {{
 *   algo: string,
 *   graph: import('../utils/graphModel.js').GraphModel,
 *   step: import('../engine/steps.js').GraphStep | null,
 *   pendingSource: number | null,
 *   onNodeClick: (id: number) => void,
 *   stepIndex: number,
 *   totalSteps: number,
 *   isPlaying: boolean,
 *   speed: number,
 *   onToggle: () => void,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   onSeek: (index: number) => void,
 *   onReset: () => void,
 *   onSpeedChange: (speed: number) => void,
 *   onOpenCode: () => void,
 * }} props
 */
export default function GraphStage({
  algo,
  graph,
  step,
  pendingSource,
  onNodeClick,
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
  onOpenCode,
}) {
  const t = useT('graphs');
  const narration = step ? stepText(step) : t('narration.idle');
  const legend = LEGEND_BY_ALGO[algo] ?? LEGEND_BY_ALGO.bfs;

  return (
    <section className="gx-stage" aria-label={t('stage.aria')}>
      <div className="gx-stage__top">
        <span className="gx-stage__label">{t('stage.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('code.open')}
        </Button>
      </div>

      <div className="gx-stage__scene">
        <GraphScene
          graph={graph}
          step={step}
          pendingSource={pendingSource}
          onNodeClick={onNodeClick}
        />
      </div>

      <div className="gx-strips">
        <FrontierStrip algo={algo} step={step} />
        <DistanceTable step={step} />
      </div>

      <div className="gx-legend" aria-label={t('legend.aria')}>
        {legend.map((key) => (
          <span key={key} className="gx-legend__item">
            <span className={`gx-swatch gx-swatch--${key}`} aria-hidden="true" />
            {t(`legend.${key}`)}
          </span>
        ))}
      </div>

      <p className="gx-narration" role="status" aria-live="polite">
        {narration}
      </p>

      <PlaybackDock
        namespace="graphs:visualizer"
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        speed={speed}
        onToggle={onToggle}
        onPrev={onPrev}
        onNext={onNext}
        onSeek={onSeek}
        onReset={onReset}
        onSpeedChange={onSpeedChange}
      />
    </section>
  );
}
