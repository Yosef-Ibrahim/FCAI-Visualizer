// @ts-check

import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import ArrayScene from '../scenes/ArrayScene.jsx';
import LinkedListScene from '../scenes/LinkedListScene.jsx';
import QueueScene from '../scenes/QueueScene.jsx';
import StackScene from '../scenes/StackScene.jsx';

/**
 * @param {{
 *   structureId: string,
 *   variant: string,
 *   values: unknown[],
 *   step: import('../engine/trace.js').DsStep | null,
 *   capacity: number | null,
 *   onOpenCode: () => void,
 * }} props
 */
export default function Stage({
  structureId,
  variant,
  values,
  step,
  capacity,
  onOpenCode,
}) {
  const t = useT();
  const narration = step
    ? stepText(step)
    : t('dataStructures:visualizer.idleNarration');

  return (
    <section className="dsx-stage" aria-label={t('dataStructures:visualizer.stage')}>
      <div className="dsx-stage__top">
        <span className="dsx-stage__label">{t('dataStructures:visualizer.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('dataStructures:visualizer.code.open')}
        </Button>
      </div>

      <div className="dsx-stage__scene [--cam-controls-top:10px] [--cam-controls-bottom:auto] [--cam-controls-right:10px]">
        {structureId === 'array' && (
          <ArrayScene
            values={values}
            capacity={capacity ?? 12}
            highlight={step?.highlight ?? -1}
            compare={step?.compare ?? -1}
            found={step?.found ?? -1}
          />
        )}
        {structureId === 'stack' && (
          <StackScene
            values={values}
            capacity={capacity ?? 10}
            highlight={step?.highlight ?? -1}
            compare={step?.compare ?? -1}
            found={step?.found ?? -1}
          />
        )}
        {structureId === 'queue' && (
          <QueueScene
            values={values}
            capacity={capacity ?? 10}
            highlight={step?.highlight ?? -1}
            compare={step?.compare ?? -1}
            found={step?.found ?? -1}
          />
        )}
        {structureId === 'linked-list' && (
          <LinkedListScene
            values={values}
            variant={variant}
            highlight={step?.highlight ?? -1}
            compare={step?.compare ?? -1}
            found={step?.found ?? -1}
          />
        )}
      </div>

      <p className="dsx-narration" role="status" aria-live="polite">
        {narration}
      </p>
    </section>
  );
}
