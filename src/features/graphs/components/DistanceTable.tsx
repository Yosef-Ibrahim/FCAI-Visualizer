// @ts-check

import { useT } from '@/hooks/useT';
import {
  GX_DISTANCE_NODE_CLASS,
  GX_DISTANCE_VALUE_CLASS,
  GX_PATH_CLASS,
  GX_STRIP_CHIP_CLASS,
  GX_STRIP_CLASS,
  GX_STRIP_LABEL_CLASS,
  GX_STRIP_LIST_CLASS,
} from '../gxStyles';

/**
 * Dijkstra's distance table plus the final path summary.
 *
 * @param {{ step: import('../engine/steps').GraphStep | null }} props
 */
export interface DistanceTableProps { step?: { graph?: Record<string, unknown> } | null }
export default function DistanceTable({ step }: DistanceTableProps) {
  const t = useT('graphs');
  const payload = step?.graph ?? {};
  const distances = /** @type {Record<string, number> | undefined} */ (payload.distances);
  if (!distances) return null;

  const path = Array.isArray(payload.path) ? payload.path : [];
  const cost = typeof payload.pathCost === 'number' ? payload.pathCost : null;

  return (
    <div className={GX_STRIP_CLASS}>
      <span className={GX_STRIP_LABEL_CLASS}>{t('distances.title')}</span>
      <ul className={GX_STRIP_LIST_CLASS}>
        {Object.entries(distances).map(([id, value]) => (
          <li key={id} className={GX_STRIP_CHIP_CLASS}>
            <span className={`${GX_DISTANCE_NODE_CLASS} ltr-keep`}>{id}</span>
            <span className={`${GX_DISTANCE_VALUE_CLASS} ltr-keep`}>
              {Number.isFinite(value) ? String(value) : '∞'}
            </span>
          </li>
        ))}
      </ul>
      {path.length > 1 && cost !== null && Number.isFinite(cost) && (
        <p className={GX_PATH_CLASS}>
          <span>{t('distances.path')}</span>
          <code className="ltr-keep">{path.join(' → ')}</code>
          <span>{t('distances.cost', { cost })}</span>
        </p>
      )}
    </div>
  );
}
