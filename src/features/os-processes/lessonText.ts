import type { TranslateFn } from '@/hooks/useT';
import type { Event, Instruction } from './engine/simulation';

export const processLabel = (actor: number) => `P${actor}`;

export function resourceLabel(t: TranslateFn, id: string) {
  return id === 'empty' || id === 'full' ? t(`resources.${id}`) : id;
}

export function instructionLabel(t: TranslateFn, instruction: Instruction) {
  return t(`instruction.${instruction.op}`, {
    resource: 'resource' in instruction ? resourceLabel(t, instruction.resource) : undefined,
    child: 'child' in instruction ? processLabel(instruction.child) : undefined,
    image: 'image' in instruction ? t(`images.${instruction.image}`) : undefined,
    value: 'value' in instruction ? instruction.value : undefined,
    amount: 'amount' in instruction ? instruction.amount : undefined,
  });
}

export function eventLabel(t: TranslateFn, event: Event, instruction: Instruction) {
  const params = { actor: processLabel(event.actor), instruction: instructionLabel(t, instruction), value: event.value };
  return t(event.result === 'applied' && event.value !== undefined ? 'events.value' : `events.${event.result}`, params);
}
