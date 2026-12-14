// Everything the reader can change: the schedule text, the preset, the
// protocol, the per-transaction timestamps, and the playback controls. All of
// it talks to the store directly, so a preset selection and a manual edit are
// the same kind of change.

import { useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Slider } from '../../../components/ui/slider';
import { useT } from '../../../hooks/useT';
import { PROTOCOL_LIST } from '../engine/protocols';
import { PRESETS } from '../engine/samples';
import type { ProtocolId } from '../engine/types';
import { useConcurrencyStore } from '../store/concurrencyStore';
import { CARD_CLASS, FIELD_CLASS, FIELD_LABEL_CLASS, NOTE_CLASS } from './chipStyles';

const CUSTOM = 'custom';

const TEXTAREA_CLASS = [
  'w-full resize-y rounded-lg border border-input bg-background px-3 py-2',
  'font-mono text-[13px] leading-6 text-foreground outline-none transition-colors',
  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
  'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
  'dark:bg-input-background',
].join(' ');

export default function ControlBar() {
  const t = useT('concurrency');
  const {
    schedule,
    protocol,
    problem,
    timestamps,
    transactions,
    snapshots,
    stepIndex,
    playing,
    setSchedule,
    setProtocol,
    setTs,
    loadPreset,
    run,
    seek,
    next,
    prev,
    togglePlay,
  } = useConcurrencyStore();

  const [presetId, setPresetId] = useState<string>(CUSTOM);
  const total = snapshots.length;
  const last = Math.max(0, total - 1);

  return (
    <section className={cn(CARD_CLASS, 'mb-4')}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className={FIELD_CLASS}>
          <label className="text-sm font-semibold text-foreground" htmlFor="schedule">
            {t('control.schedule')}
          </label>
          <textarea
            id="schedule"
            value={schedule}
            rows={3}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={Boolean(problem)}
            aria-describedby="schedule-status"
            onChange={(event) => {
              setPresetId(CUSTOM);
              setSchedule(event.target.value);
            }}
            className={TEXTAREA_CLASS}
          />
          <p
            id="schedule-status"
            role={problem ? 'alert' : undefined}
            className={cn(
              NOTE_CLASS,
              problem && 'flex flex-wrap items-center gap-1 font-semibold text-destructive',
            )}
          >
            {problem ? (
              <>
                <span>{t('control.parseError')}</span>
                <span className="font-mono">{problem.message}</span>
                <span>{t('control.atPosition', { position: problem.position })}</span>
              </>
            ) : (
              t('control.scheduleHint')
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className={FIELD_CLASS}>
              <span className={FIELD_LABEL_CLASS}>{t('control.preset')}</span>
              <Select
                value={presetId}
                onValueChange={(value) => {
                  setPresetId(value);
                  if (value !== CUSTOM) loadPreset(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CUSTOM}>{t('control.custom')}</SelectItem>
                  {PRESETS.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className={FIELD_CLASS}>
              <span className={FIELD_LABEL_CLASS}>{t('control.protocol')}</span>
              <Select value={protocol} onValueChange={(value) => setProtocol(value as ProtocolId)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROTOCOL_LIST.map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className={FIELD_CLASS}>
            <span className={FIELD_LABEL_CLASS}>{t('control.timestamps')}</span>
            <div className="flex flex-wrap items-center gap-2">
              {transactions.map((tx) => (
                <label key={tx} className="flex items-center gap-1 text-[11px] font-semibold text-text-muted">
                  <span className="font-mono">T{tx}</span>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={timestamps[tx] ?? tx}
                    aria-label={t('control.tsFor', { tx })}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setTs(tx, Number.isFinite(value) && value > 0 ? Math.floor(value) : tx);
                    }}
                    className="h-7 w-16 px-1.5 font-mono text-xs"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Button size="sm" onClick={run}>
          <RotateCcw aria-hidden="true" />
          {t('control.run')}
        </Button>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={prev}
            disabled={stepIndex <= 0}
            aria-label={t('control.prev')}
          >
            <SkipBack aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={togglePlay}
            disabled={total === 0}
            aria-label={playing ? t('control.pause') : t('control.play')}
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={next}
            disabled={stepIndex >= last}
            aria-label={t('control.next')}
          >
            <SkipForward aria-hidden="true" />
          </Button>
        </div>

        <div className="flex min-w-[180px] flex-1 items-center gap-3">
          <div role="group" aria-label={t('control.stepSlider')} className="flex-1">
            <Slider
              min={0}
              max={last}
              step={1}
              value={[Math.min(stepIndex, last)]}
              disabled={total === 0}
              onValueChange={(value) => seek(value[0] ?? 0)}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] text-text-muted">
            {t('control.step', { index: Math.min(stepIndex + 1, Math.max(total, 1)), total })}
          </span>
        </div>
      </div>
    </section>
  );
}
