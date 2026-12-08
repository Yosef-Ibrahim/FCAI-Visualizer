// @ts-check

import StackScene from '../../data-structures/scenes/StackScene';
import QueueScene from '../../data-structures/scenes/QueueScene';
import { dsHighlightOf, dsValuesOf } from '../utils/adapters';

/**
 * Stack/queue playback scene for one Compare panel.
 *
 * @param {{ algorithmId: string, step: any }} props
 */
export interface CompareDsSceneProps {
  algorithmId: string;
  step: Record<string, unknown> | null | undefined;
}

export default function CompareDsScene({ algorithmId, step }: CompareDsSceneProps) {
  const values = dsValuesOf(step);
  const capacity = Math.max(5, values.length);
  const highlight = dsHighlightOf(step);
  return algorithmId === 'queue-ds'
    ? <QueueScene values={values} capacity={capacity} highlight={highlight} />
    : <StackScene values={values} capacity={capacity} highlight={highlight} />;
}
