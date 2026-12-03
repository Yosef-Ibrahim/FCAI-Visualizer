// @ts-check

import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import '../../styles/PlaybackDock.css';

const SPEEDS = [
  { value: '0.5', labelKey: 'dataStructures:visualizer.speed.slow' },
  { value: '1', labelKey: 'dataStructures:visualizer.speed.normal' },
  { value: '2', labelKey: 'dataStructures:visualizer.speed.fast' },
];

/**
 * Playback and speed controls shared by visualizer stages.
 *
 * @param {{
 *   stepIndex: number,
 *   totalSteps: number,
 *   isPlaying: boolean,
 *   speed: number,
 *   onToggle: () => void,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   onSeek: (index: number) => void,
 *   onReset: () => void,
 *   onSpeedChange: (speed: number) => void,
 * }} props
 */
export default function PlaybackDock({
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
}) {
  const t = useT();
  const hasSteps = totalSteps > 0;
  const sliderIndex = Math.max(0, stepIndex);
  const sliderMax = Math.max(0, totalSteps - 1);

  return (
    <div className="playback-dock" role="group" aria-label={t('dataStructures:visualizer.playback')}>
      <div className="playback-dock__buttons">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={onPrev}
          disabled={!hasSteps || stepIndex < 0}
          aria-label={t('actions.stepBack')}
        >
          <SkipBack />
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onToggle}
          disabled={!hasSteps}
          aria-label={isPlaying ? t('actions.pause') : t('actions.play')}
        >
          {isPlaying ? <Pause /> : <Play />}
          <span className="playback-dock__label">
            {isPlaying ? t('actions.pause') : t('actions.play')}
          </span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={onNext}
          disabled={!hasSteps || stepIndex >= totalSteps - 1}
          aria-label={t('actions.stepForward')}
        >
          <SkipForward />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onReset}
          disabled={!hasSteps || stepIndex < 0}
          aria-label={t('actions.reset')}
        >
          <RotateCcw />
        </Button>
      </div>

      <label className="playback-dock__scrubber">
        <span className="sr-only">{t('dataStructures:visualizer.scrubber')}</span>
        <input
          type="range"
          min="0"
          max={sliderMax}
          step="1"
          value={sliderIndex}
          disabled={!hasSteps}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
        <span className="playback-dock__count" aria-hidden="true">
          {hasSteps ? `${stepIndex + 1} / ${totalSteps}` : `0 / 0`}
        </span>
      </label>

      <ToggleGroup
        type="single"
        value={String(speed)}
        onValueChange={(value) => {
          if (value) onSpeedChange(Number(value));
        }}
        variant="outline"
        size="sm"
        aria-label={t('dataStructures:visualizer.speed.label')}
      >
        {SPEEDS.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value}>
            {t(item.labelKey)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
