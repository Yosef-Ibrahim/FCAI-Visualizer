import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useStore } from 'zustand';
import PlaybackDock from '@/components/shared/PlaybackDock';
import CodePanel from '@/components/shared/CodePanel';
import { Button } from '@/components/ui/button';
import { useT } from '@/hooks/useT';
import { VIZ_DESCRIPTION_CLASS, VIZ_EYEBROW_CLASS, VIZ_HEADER_CLASS, VIZ_PAGE_CLASS, VIZ_TITLE_CLASS } from '@/shared/styles/vizShell';
import { deadlockCycle, type Scenario } from './engine/simulation';
import { scenariosByTopic } from './engine/scenarios';
import { createOsPlayback } from './playbackStore';
import { eventLabel, instructionLabel, processLabel } from './lessonText';
import { OS_COURSE_PATH, osProcessTopics, type OsProcessTopicId } from './topics';
import SimulationStage from './SimulationStage';

function Simulation({ lesson, scenario }: { lesson: OsProcessTopicId; scenario: Scenario }) {
  const t = useT('osProcesses');
  const [store] = useState(() => createOsPlayback(scenario));
  const { frames, index, playing, speed, choose, seek, tick, toggle, reset, setSpeed } = useStore(store);
  const snapshot = frames[index];
  const event = snapshot.event;
  const cycle = deadlockCycle(scenario, snapshot);
  const lines: string[] = [];
  let activeLine = -1;
  for (const [actor, program] of scenario.programs.entries()) {
    if (lines.length) lines.push('');
    lines.push(processLabel(actor));
    if (event?.actor === actor) activeLine = lines.length + event.line;
    lines.push(...program.instructions.map((instruction) => `  ${instructionLabel(t, instruction)}`));
  }

  useEffect(() => {
    if (!playing) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(tick, reduced ? 1250 : 850 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, speed, tick]);

  const done = snapshot.actors.every(({ state }) => state === 'terminated');
  const currentMessage = cycle.length
    ? t('deadlocked', { cycle: cycle.map(processLabel).join(' → ') })
    : done && (scenario.id === 'race' || scenario.id === 'mutex')
      ? t(snapshot.counter === 2 ? 'counterSuccess' : 'counterLost', { value: snapshot.counter })
      : done ? t('complete')
        : event ? eventLabel(t, event, scenario.programs[event.actor].instructions[event.line]) : t('ready');
  const recent = frames.slice(Math.max(1, index - 5), index + 1).reverse();

  return (
    <>
      <div className="rounded-lg border border-border bg-surface p-4">
        <h2 className="m-0 text-base font-semibold">{t(`preset.${scenario.id}.title`)}</h2>
        <p className="mb-0 mt-1 text-sm text-text-subtle">{t(`preset.${scenario.id}.prompt`)}</p>
      </div>
      <PlaybackDock
        stepIndex={index}
        totalSteps={frames.length}
        isPlaying={playing}
        speed={speed}
        onToggle={toggle}
        onPrev={() => seek(index - 1)}
        onNext={() => seek(index + 1)}
        onSeek={seek}
        onReset={reset}
        onSpeedChange={setSpeed}
      />
      <p role="status" className={`m-0 rounded-md border px-3 py-2 text-sm [overflow-wrap:anywhere] ${cycle.length ? 'border-destructive/60 bg-destructive/10 text-foreground' : 'border-border bg-surface text-foreground'}`}>
        {currentMessage}
      </p>
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SimulationStage scenario={scenario} snapshot={snapshot} cycle={cycle} showWaitGraph={lesson === 'deadlock'} onChoose={choose} />
        <div className="grid min-w-0 gap-3">
          <CodePanel codeSnippet={lines.join('\n')} activeLine={activeLine} />
          <section className="min-w-0 rounded-lg border border-border bg-surface p-3" aria-label={t('eventLog')}>
            <h2 className="m-0 text-sm font-semibold">{t('eventLog')}</h2>
            {recent.length ? (
              <ol className="m-0 mt-2 list-none space-y-1 p-0">
                {recent.map(({ event: item, tick: stepNumber }) => item && (
                  <li key={stepNumber}>
                    <button type="button" className="flex min-h-9 w-full items-baseline gap-2 rounded-md px-2 py-1 text-start text-xs text-text-subtle hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" onClick={() => seek(stepNumber)}>
                      <span className="shrink-0 font-mono">{stepNumber}</span>
                      <span className="[overflow-wrap:anywhere]">{eventLabel(t, item, scenario.programs[item.actor].instructions[item.line])}</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : <p className="mb-0 mt-1 text-xs text-text-subtle">{t('emptyLog')}</p>}
          </section>
        </div>
      </div>
    </>
  );
}

function Lesson({ lesson }: { lesson: OsProcessTopicId }) {
  const t = useT('osProcesses');
  const presets = scenariosByTopic[lesson];
  const [presetIndex, setPresetIndex] = useState(0);
  const scenario = presets[presetIndex];
  const next = osProcessTopics[osProcessTopics.findIndex(({ id }) => id === lesson) + 1];

  return (
    <div className={VIZ_PAGE_CLASS}>
      <Link to={OS_COURSE_PATH} className="inline-flex w-fit items-center gap-2 rounded text-sm text-text-subtle hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />{t('catalog:course.operating-systems.title')}
      </Link>
      <header className={VIZ_HEADER_CLASS}>
        <div className="min-w-0">
          <p className={VIZ_EYEBROW_CLASS}>{t('catalog:course.operating-systems.title')}</p>
          <h1 className={VIZ_TITLE_CLASS}>{t(`catalog:topic.${lesson}.title`)}</h1>
          <p className={VIZ_DESCRIPTION_CLASS}>{t(`topic.${lesson}`)}</p>
        </div>
      </header>
      <div role="group" aria-label={t('scenarios')} className="flex flex-wrap gap-2">
        {presets.map((item, position) => (
          <Button
            type="button"
            key={item.id}
            variant={scenario.id === item.id ? 'default' : 'outline'}
            aria-pressed={scenario.id === item.id}
            onClick={() => setPresetIndex(position)}
            className="h-auto min-h-9 max-w-full whitespace-normal"
          >
            {t(`preset.${item.id}.title`)}
          </Button>
        ))}
      </div>
      <Simulation key={scenario.id} lesson={lesson} scenario={scenario} />
      {next && (
        <Link to={`${OS_COURSE_PATH}/${next.id}`} className="ms-auto inline-flex min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-link hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          {t(`catalog:topic.${next.id}.title`)} <ArrowRight className="size-4 shrink-0 rtl-flip" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function OsProcessPage({ lesson }: { lesson: OsProcessTopicId }) {
  return <Lesson key={lesson} lesson={lesson} />;
}
