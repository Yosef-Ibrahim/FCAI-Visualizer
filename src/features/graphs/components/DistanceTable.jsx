// @ts-check

import { useT } from '@/hooks/useT';

/**
 * Dijkstra's distance table plus the final path summary.
 *
 * @param {{ step: import('../engine/steps.js').GraphStep | null }} props
 */
export default function DistanceTable({ step }) {
  const t = useT('graphs');
  const payload = step?.graph ?? {};
  const distances = /** @type {Record<string, number> | undefined} */ (payload.distances);
  if (!distances) return null;

  const path = Array.isArray(payload.path) ? payload.path : [];
  const cost = typeof payload.pathCost === 'number' ? payload.pathCost : null;

  return (
    <div className="gx-distances">
      <span className="gx-distances__label">{t('distances.title')}</span>
      <ul className="gx-distances__list">
        {Object.entries(distances).map(([id, value]) => (
          <li key={id} className="gx-distances__item">
            <span className="gx-distances__node ltr-keep">{id}</span>
            <span className="gx-distances__value ltr-keep">
              {Number.isFinite(value) ? value : '∞'}
            </span>
          </li>
        ))}
      </ul>
      {path.length > 1 && cost !== null && Number.isFinite(cost) && (
        <p className="gx-distances__path">
          <span>{t('distances.path')}</span>
          <code className="ltr-keep">{path.join(' → ')}</code>
          <span>{t('distances.cost', { cost })}</span>
        </p>
      )}
    </div>
  );
}
