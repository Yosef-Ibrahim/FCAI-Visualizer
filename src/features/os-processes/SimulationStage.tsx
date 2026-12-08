import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useT } from '@/hooks/useT';
import { VIZ_STAGE_CLASS } from '@/shared/styles/vizShell';
import ProcessGraph from './ProcessGraph';
import { actorState, canStep, type Scenario, type Snapshot } from './engine/simulation';
import { instructionLabel, processLabel, resourceLabel } from './lessonText';

const tile = 'min-w-0 rounded-md border border-border bg-background/65 px-3 py-2';
const meta = 'text-xs text-text-subtle';
const stateClasses = {
  new: 'bg-muted text-muted-foreground',
  ready: 'bg-accent/12 text-foreground',
  running: 'bg-primary/20 text-foreground',
  waiting: 'bg-destructive/12 text-foreground',
  terminated: 'bg-muted text-muted-foreground',
};
const states = ['new', 'ready', 'running', 'waiting', 'terminated'] as const;

interface StageProps {
  scenario: Scenario;
  snapshot: Snapshot;
  cycle: number[];
  showWaitGraph: boolean;
  onChoose: (actor: number) => void;
}

export default function SimulationStage({ scenario, snapshot, cycle, showWaitGraph, onChoose }: StageProps) {
  const t = useT('osProcesses');
  const resources = Object.entries(snapshot.resources);

  return (
    <section className={VIZ_STAGE_CLASS} aria-label={t('simulation')}>
      {scenario.processModel === 'cpu' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {states.map((state) => (
            <div key={state} className={tile}>
              <div className="text-xs font-semibold">{t(`state.${state}`)}</div>
              <div className="mt-1 font-mono text-xs" dir="ltr">
                {snapshot.actors.flatMap((_, index) => actorState(scenario, snapshot, index) === state ? [processLabel(index)] : []).join(', ') || '—'}
              </div>
            </div>
          ))}
        </div>
      )}
      {scenario.processModel === 'cpu' && (
        <div className={tile}>
          <div className={meta}>{t('cpu')}</div>
          <strong className="block text-sm" dir="auto">
            {snapshot.cpu ? t('cpuState', { actor: processLabel(snapshot.cpu.actor), pc: snapshot.cpu.pc, register: snapshot.cpu.register }) : t('idle')}
          </strong>
        </div>
      )}
      {snapshot.counter !== null && (
        <div className={tile}>
          <div className={meta}>{t('counter')}</div>
          <strong className="font-mono text-2xl tabular-nums" data-os-counter>{snapshot.counter}</strong>
        </div>
      )}
      {scenario.capacity !== undefined && (
        <div className={tile}>
          <div className={meta}>{t('buffer', { used: snapshot.buffer.length, capacity: scenario.capacity })}</div>
          <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
            {Array.from({ length: scenario.capacity }, (_, index) => (
              <span key={index} className="grid size-10 place-items-center rounded-md border border-border bg-muted font-mono text-sm" aria-label={snapshot.buffer[index] ?? t('emptySlot')}>
                {snapshot.buffer[index] ?? '—'}
              </span>
            ))}
          </div>
        </div>
      )}
      {!!resources.length && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3" aria-label={t('sharedResources')}>
          {resources.map(([id, resource]) => {
            const waiters = snapshot.actors.flatMap((actor, index) => {
              const instruction = scenario.programs[index].instructions[actor.cursor];
              return actor.waitingSince !== null && instruction && 'resource' in instruction && instruction.resource === id ? [processLabel(index)] : [];
            });
            return (
              <div key={id} className={tile}>
                <div className={meta}>{resourceLabel(t, id)}</div>
                <div className="text-sm font-semibold">
                  {resource.kind === 'semaphore'
                    ? t('permits', { count: resource.permits })
                    : resource.owners.length ? t('heldBy', { actors: resource.owners.map(processLabel).join(', ') }) : t('available')}
                </div>
                {!!waiters.length && <div className={meta}>{t('queue', { actors: waiters.join(', ') })}</div>}
              </div>
            );
          })}
        </div>
      )}
      {(showWaitGraph || scenario.ring) && <ProcessGraph scenario={scenario} snapshot={snapshot} cycle={cycle} />}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label={t('actors')}>
        {snapshot.actors.map((actor, index) => {
          const state = actorState(scenario, snapshot, index);
          const { role, instructions } = scenario.programs[index];
          const next = instructions[actor.cursor];
          const previous = snapshot.event?.actor === index;
          return (
            <article key={index} data-os-actor={index} className={`min-w-0 rounded-lg border bg-surface p-3 ${previous ? 'border-accent' : 'border-border'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="m-0 text-sm font-semibold" dir="auto">
                  {processLabel(index)}{role && ` · ${t(`roles.${role}`)}`}
                </h2>
                <Badge className={stateClasses[state]}>{t(`state.${state}`)}</Badge>
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {actor.image && <div className={meta}>{t('image', { name: t(`images.${actor.image}`) })}</div>}
                {actor.parent !== null && <div className={meta}>{t('parent', { actor: processLabel(actor.parent) })}</div>}
                {scenario.processModel === 'cpu' && <div className={meta}>{t('pcb', { pc: actor.savedPc, register: actor.savedRegister })}</div>}
                {actor.local !== null && <div className={meta}>{t('localValue', { value: actor.local })}</div>}
                {actor.message !== null && <div className={meta}>{t('received', { value: actor.message })}</div>}
                {actor.waitingSince !== null && <div className={meta}>{t('since', { step: actor.waitingSince })}</div>}
                {next && <div className="break-words text-xs text-foreground">{instructionLabel(t, next)}</div>}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-3 h-auto min-h-9 max-w-full whitespace-normal"
                disabled={cycle.length > 0 || !canStep(scenario, snapshot, index)}
                onClick={() => onChoose(index)}
              >
                {t('stepActor', { actor: processLabel(index) })}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
