// @ts-check

import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '../../../hooks/useT';
import { useLocale } from '../../../hooks/useLocale';
import { formatNumber } from '../../../i18n/format';
import { CARD_CLASS, LABEL_CLASS, NOTE_CLASS, SELECT_CLASS } from '../compareStyles';

/**
 * Compare playback bar above the stage. Props only.
 */
export interface ComparePlaybackProps {
  session: unknown;
  tick: number;
  total: number;
  isPlaying: boolean;
  speed: number;
  onSeek: (tick: number) => void;
  onTogglePlay: () => void;
  onSpeed: (speed: number) => void;
}

export default function ComparePlayback({ session, tick, total, isPlaying, speed, onSeek, onTogglePlay, onSpeed }: ComparePlaybackProps) {
  const t = useT('compare');
  const { locale } = useLocale();

  return (
    <section className={CARD_CLASS} aria-label={t('playback.aria')}>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button type="button" variant="outline" size="sm" disabled={!session || tick === 0} onClick={() => onSeek(0)}>
          <RotateCcw /> {t('common:actions.reset')}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!session || tick === 0} onClick={() => onSeek(tick - 1)}>
          <ChevronLeft /> {t('playback.back')}
        </Button>
        <Button type="button" size="sm" disabled={!session} onClick={onTogglePlay}>
          {isPlaying ? <Pause /> : <Play />}
          {isPlaying ? t('common:actions.pause') : session && tick === total ? t('playback.replay') : t('common:actions.play')}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!session || tick === total} onClick={() => onSeek(tick + 1)}>
          {t('playback.next')} <ChevronRight />
        </Button>
        <label className={`${LABEL_CLASS} ms-auto flex-row items-center max-[600px]:ms-0`}>{t('playback.speed')}
          <select
            className={`${SELECT_CLASS} h-8 w-auto`}
            value={speed}
            onChange={(event) => onSpeed(Number(event.target.value))}
          >
            {[1, 2, 3, 5, 10].map((value) => (
              <option key={value} value={value}>{t('playback.stepsPerSecond', { value: formatNumber(value, locale) })}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-[18px] grid grid-cols-[1fr_auto] text-sm font-semibold">
        {t('playback.timeline')} <span>{formatNumber(tick, locale)} / {formatNumber(total, locale)}</span>
        <input
          type="range"
          className="col-span-2 w-full accent-[var(--accent)]"
          min="0"
          max={total || 1}
          value={tick}
          disabled={!session}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
      </label>
      <p className={`${NOTE_CLASS} mt-2.5`}>{t('playback.disclaimer')}</p>
    </section>
  );
}
