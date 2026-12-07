// @ts-check

import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';

const SPEEDS = [
  { value: '0.5', labelKey: 'slow' },
  { value: '1', labelKey: 'normal' },
  { value: '2', labelKey: 'fast' },
];

const SPEED_ITEM_CLASS = [
  'data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-accent-ink',
  'data-[state=on]:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'data-[state=on]:hover:text-accent-ink',
].join(' ');

export interface PlaybackDockProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  /** Translation namespace prefix (defaults to the data-structure visualizer). */
  namespace?: string;
}

/**
 * Playback and speed controls shared by visualizer stages.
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
  namespace = 'dataStructures:visualizer',
}: PlaybackDockProps) {
  const t = useT();
  const hasSteps = totalSteps > 0;
  const sliderMax = Math.max(0, totalSteps - 1);
  const sliderIndex = Math.min(Math.max(0, stepIndex), sliderMax);

  return (
    <div
      className="flex flex-wrap items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3 py-2.5"
      role="group"
      aria-label={t(`${namespace}.playback`)}
    >
      <div className="flex items-center gap-1.5">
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
          <span className="ms-0.5 max-[480px]:hidden">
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

      <div className="flex flex-[1_1_180px] min-w-[140px] items-center gap-2.5">
        <Slider
          className="min-w-0 flex-1"
          min={0}
          max={sliderMax}
          step={1}
          value={[sliderIndex]}
          disabled={!hasSteps}
          onValueChange={(values) => {
            const [value] = values;
            if (typeof value === 'number') onSeek(value);
          }}
          aria-label={t(`${namespace}.scrubber`)}
        />
        <span
          className="shrink-0 font-mono text-[11px] tabular-nums text-text-subtle"
          aria-hidden="true"
        >
          {hasSteps ? `${stepIndex + 1} / ${totalSteps}` : `0 / 0`}
        </span>
      </div>

      <ToggleGroup
        type="single"
        value={String(speed)}
        onValueChange={(value) => {
          if (value) onSpeedChange(Number(value));
        }}
        variant="outline"
        size="sm"
        aria-label={t(`${namespace}.speed.label`)}
      >
        {SPEEDS.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value} className={SPEED_ITEM_CLASS}>
            {t(`${namespace}.speed.${item.labelKey}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
