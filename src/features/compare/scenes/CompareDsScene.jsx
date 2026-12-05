// @ts-check

import StackScene from '../../data-structures/scenes/StackScene.jsx';
import QueueScene from '../../data-structures/scenes/QueueScene.jsx';
import { dsHighlightOf, dsValuesOf } from '../utils/adapters.js';

/**
 * Stack/queue playback scene for one Compare panel.
 *
 * @param {{ algorithmId: string, step: any }} props
 */
export default function CompareDsScene({ algorithmId, step }) {
  const values = dsValuesOf(step);
  const capacity = Math.max(5, values.length);
  const highlight = dsHighlightOf(step);
  return algorithmId === 'queue-ds'
    ? <QueueScene values={values} capacity={capacity} highlight={highlight} />
    : <StackScene values={values} capacity={capacity} highlight={highlight} />;
}
