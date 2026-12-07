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
import { DS_SCENE_CLASS } from '../dsxStyles';
import ArrayScene from '../scenes/ArrayScene';
import LinkedListScene from '../scenes/LinkedListScene';
import QueueScene from '../scenes/QueueScene';
import StackScene from '../scenes/StackScene';

/**
 * @param {{
 *   structureId: string,
 *   variant: string,
 *   values: unknown[],
 *   step: import('../engine/trace').DsStep | null,
 *   capacity: number | null,
 *   onOpenCode: () => void,
 * }} props
 */
export interface StageProps {
  structureId: string;
  variant: string | null;
  values: Array<string | number>;
  step?: import('../engine/trace').DsStep | null;
  capacity: number;
  onOpenCode: () => void;
}

export default function Stage({
  structureId,
  variant,
  values,
  step,
  capacity,
  onOpenCode,
}: StageProps) {
  const t = useT();
  const narration = step
    ? stepText(step)
    : t('dataStructures:visualizer.idleNarration');

  return (
    <section className={VIZ_STAGE_CLASS} aria-label={t('dataStructures:visualizer.stage')}>
      <div className={VIZ_STAGE_TOP_CLASS}>
        <span className={VIZ_STAGE_LABEL_CLASS}>{t('dataStructures:visualizer.visualization')}</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
          <Code2 />
          {t('dataStructures:visualizer.code.open')}
        </Button>
      </div>

      <div className={`${DS_SCENE_CLASS} [--cam-controls-top:10px] [--cam-controls-bottom:auto] [--cam-controls-right:10px]`}>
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
            variant={variant ?? 'singly'}
            highlight={step?.highlight ?? -1}
            compare={step?.compare ?? -1}
            found={step?.found ?? -1}
          />
        )}
      </div>

      <p className={VIZ_NARRATION_CLASS} role="status" aria-live="polite">
        {narration}
      </p>
    </section>
  );
}
