// @ts-check

import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '../../../hooks/useT.js';
import { useLocale } from '../../../hooks/useLocale.js';
import { formatNumber } from '../../../i18n/format.js';

/**
 * Compare playback bar above the stage. Props only.
 */
export default function ComparePlayback({ session, tick, total, isPlaying, speed, onSeek, onTogglePlay, onSpeed }) {
  const t = useT('compare');
  const { locale } = useLocale();

  return (
    <section className="cmp-playback" aria-label={t('playback.aria')}>
      <div className="cmp-toolbar">
        <button type="button" disabled={!session || tick === 0} onClick={() => onSeek(0)}>
          <RotateCcw size={16} /> {t('common:actions.reset')}
        </button>
        <button type="button" disabled={!session || tick === 0} onClick={() => onSeek(tick - 1)}>
          <ChevronLeft size={16} /> {t('playback.back')}
        </button>
        <button className="cmp-primary" type="button" disabled={!session} onClick={onTogglePlay}>
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          {isPlaying ? t('common:actions.pause') : session && tick === total ? t('playback.replay') : t('common:actions.play')}
        </button>
        <button type="button" disabled={!session || tick === total} onClick={() => onSeek(tick + 1)}>
          {t('playback.next')} <ChevronRight size={16} />
        </button>
        <label className="cmp-speed">{t('playback.speed')}
          <select value={speed} onChange={(event) => onSpeed(Number(event.target.value))}>
            {[1, 2, 3, 5, 10].map((value) => (
              <option key={value} value={value}>{t('playback.stepsPerSecond', { value: formatNumber(value, locale) })}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="cmp-timeline">{t('playback.timeline')} <span>{formatNumber(tick, locale)} / {formatNumber(total, locale)}</span>
        <input type="range" min="0" max={total || 1} value={tick} disabled={!session} onChange={(event) => onSeek(Number(event.target.value))} />
      </label>
      <p className="cmp-note">{t('playback.disclaimer')}</p>
    </section>
  );
}
