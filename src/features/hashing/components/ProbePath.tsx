// @ts-check

import { useT } from '@/hooks/useT';
import {
  HX_PROBE_CHIP_CLASS,
  HX_PROBE_CHIP_CURRENT_CLASS,
  HX_PROBE_CLASS,
  HX_PROBE_LABEL_CLASS,
  HX_PROBE_LIST_CLASS,
  HX_PROBE_STEP_CLASS,
} from '../hxStyles';

/**
 * Numbered probe sequence for the current step.
 *
 * @param {{ probePath: number[] }} props
 */
export interface ProbePathProps { probePath?: number[] }
export default function ProbePath({ probePath }: ProbePathProps) {
  const t = useT('hashing');
  if (!probePath || probePath.length === 0) return null;

  return (
    <div className={HX_PROBE_CLASS} aria-label={t('stage.probePathLabel')}>
      <span className={HX_PROBE_LABEL_CLASS}>{t('stage.probePathLabel')}</span>
      <ol className={HX_PROBE_LIST_CLASS}>
        {probePath.map((index, pos) => (
          <li
            key={`${pos}-${index}`}
            className={pos === probePath.length - 1 ? HX_PROBE_CHIP_CURRENT_CLASS : HX_PROBE_CHIP_CLASS}
          >
            <span className={HX_PROBE_STEP_CLASS}>#{pos + 1}</span>
            <span className="ltr-keep">[{index}]</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
