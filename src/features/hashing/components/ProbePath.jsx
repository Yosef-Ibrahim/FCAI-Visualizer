// @ts-check

import { useT } from '@/hooks/useT';

/**
 * Numbered probe sequence for the current step.
 *
 * @param {{ probePath: number[] }} props
 */
export default function ProbePath({ probePath }) {
  const t = useT('hashing');
  if (!probePath || probePath.length === 0) return null;

  return (
    <div className="hx-probe" aria-label={t('stage.probePathLabel')}>
      <span className="hx-probe__label">{t('stage.probePathLabel')}</span>
      <ol className="hx-probe__list">
        {probePath.map((index, pos) => (
          <li
            key={`${pos}-${index}`}
            className={`hx-probe__chip${pos === probePath.length - 1 ? ' is-current' : ''}`}
          >
            <span className="hx-probe__step">#{pos + 1}</span>
            <span className="hx-probe__index ltr-keep">[{index}]</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
