// @ts-check

import { useT } from '@/hooks/useT';

/**
 * Shows the working container of the active traversal: the BFS queue or the
 * DFS stack. Dijkstra has no frontier of its own here (its table shows the
 * priority order), so the strip stays hidden for it.
 *
 * @param {{ step: import('../engine/steps.js').GraphStep | null, algo: string }} props
 */
export default function FrontierStrip({ step, algo }) {
  const t = useT('graphs');
  const payload = step?.graph ?? {};

  const queue = Array.isArray(payload.queue) ? payload.queue : null;
  const stack = Array.isArray(payload.stack) ? payload.stack : null;
  const list = algo === 'bfs' ? queue : algo === 'dfs' ? stack : null;
  if (!list || (list.length === 0 && algo === 'bfs' && !step)) return null;

  const label = algo === 'bfs' ? t('frontier.queue') : t('frontier.stack');

  return (
    <div className="gx-frontier" aria-label={label}>
      <span className="gx-frontier__label">{label}</span>
      {list.length === 0 ? (
        <span className="gx-frontier__empty">{t('frontier.empty')}</span>
      ) : (
        <ol className="gx-frontier__list">
          {(algo === 'dfs' ? [...list].reverse() : list).map((id, index) => (
            <li key={`${id}-${index}`} className="gx-frontier__chip ltr-keep">
              {String(id)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
