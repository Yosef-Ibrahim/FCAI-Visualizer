export type Instruction =
  | { op: 'admit' | 'dispatch' | 'compute' | 'preempt' | 'io' | 'wake' | 'exit' | 'readCounter' | 'writeCounter' | 'work' }
  | { op: 'fork' | 'join'; child: number }
  | { op: 'exec'; image: string }
  | { op: 'change'; amount: number }
  | { op: 'lock' | 'readLock' | 'unlock' | 'wait' | 'signal'; resource: string }
  | { op: 'send' | 'put'; value: string }
  | { op: 'receive'; nonBlocking?: boolean }
  | { op: 'take' | 'readShared' };

export interface Program {
  role?: string;
  image?: string;
  instructions: readonly Instruction[];
}

interface ResourceSpec {
  kind: 'lock' | 'semaphore';
  permits?: number;
}

export interface Scenario {
  id: string;
  programs: readonly Program[];
  turns?: readonly number[];
  processModel?: 'cpu' | 'tree';
  resources?: Record<string, ResourceSpec>;
  capacity?: number;
  counter?: number;
  allowOvertaking?: boolean;
  ring?: boolean;
}

type ProcessState = 'new' | 'ready' | 'running' | 'waiting' | 'terminated';

export interface Actor {
  cursor: number;
  state: ProcessState;
  savedPc: number;
  savedRegister: number;
  local: number | null;
  message: string | null;
  image: string | null;
  waitingSince: number | null;
  parent: number | null;
}

interface Resource {
  kind: ResourceSpec['kind'];
  permits: number;
  owners: number[];
  shared: boolean;
}

export interface Event {
  actor: number;
  line: number;
  op: Instruction['op'];
  result: 'applied' | 'blocked' | 'empty';
  target?: string;
  value?: number | string;
}

export interface Snapshot {
  actors: Actor[];
  resources: Record<string, Resource>;
  buffer: string[];
  counter: number | null;
  cpu: { actor: number; pc: number; register: number } | null;
  event: Event | null;
  tick: number;
}

export const TRACE_LIMIT = 160;

export function start(scenario: Scenario): Snapshot {
  return {
    actors: scenario.programs.map((program, index) => ({
      cursor: 0,
      state: scenario.processModel === 'cpu' || (scenario.processModel === 'tree' && index > 0) ? 'new' : 'ready',
      savedPc: 0,
      savedRegister: 0,
      local: null,
      message: null,
      image: program.image ?? null,
      waitingSince: null,
      parent: null,
    })),
    resources: Object.fromEntries(Object.entries(scenario.resources ?? {}).map(([key, spec]) => [
      key, { kind: spec.kind, permits: spec.permits ?? 1, owners: [], shared: false },
    ])),
    buffer: [],
    counter: scenario.counter ?? null,
    cpu: null,
    event: null,
    tick: 0,
  };
}

function instructionAt(scenario: Scenario, snapshot: Snapshot, index: number): Instruction | undefined {
  const actor = snapshot.actors[index];
  return actor && actor.state !== 'terminated' ? scenario.programs[index]?.instructions[actor.cursor] : undefined;
}

function requestsResource(instruction: Instruction | undefined): string | undefined {
  if (instruction?.op === 'lock' || instruction?.op === 'readLock' || instruction?.op === 'wait') {
    return instruction.resource;
  }
  return undefined;
}

function canAcquire(scenario: Scenario, snapshot: Snapshot, index: number, instruction: Instruction): boolean {
  const key = requestsResource(instruction);
  if (!key) return false;
  const resource = snapshot.resources[key];
  const available = resource.kind === 'semaphore'
    ? resource.permits > 0
    : resource.owners.length === 0 || (instruction.op === 'readLock' && resource.shared);
  if (!available || scenario.allowOvertaking) return available;

  const waitingSince = snapshot.actors[index].waitingSince ?? Infinity;
  return !snapshot.actors.some((actor, other) => (
    actor.waitingSince !== null && actor.waitingSince < waitingSince
    && requestsResource(instructionAt(scenario, snapshot, other)) === key
  ));
}

function isBlocked(scenario: Scenario, snapshot: Snapshot, index: number, instruction: Instruction): boolean {
  switch (instruction.op) {
    case 'lock':
    case 'readLock':
    case 'wait':
      return !canAcquire(scenario, snapshot, index, instruction);
    case 'join':
      return snapshot.actors[instruction.child].state !== 'terminated';
    case 'send':
    case 'put':
      return snapshot.buffer.length >= (scenario.capacity ?? 1);
    case 'receive':
      return !instruction.nonBlocking && snapshot.buffer.length === 0;
    case 'take':
      return snapshot.buffer.length === 0;
    default:
      return false;
  }
}

export function canStep(scenario: Scenario, snapshot: Snapshot, index: number): boolean {
  const instruction = instructionAt(scenario, snapshot, index);
  if (!instruction || snapshot.tick >= TRACE_LIMIT) return false;
  const actor = snapshot.actors[index];
  if (actor.waitingSince !== null && isBlocked(scenario, snapshot, index, instruction)) return false;
  if (scenario.processModel === 'tree' && actor.state === 'new') return false;

  switch (instruction.op) {
    case 'admit':
      return actor.state === 'new';
    case 'dispatch':
      return actor.state === 'ready' && snapshot.cpu === null;
    case 'compute':
    case 'preempt':
    case 'io':
      return snapshot.cpu?.actor === index;
    case 'exit':
      return scenario.processModel !== 'cpu' || snapshot.cpu?.actor === index;
    case 'wake':
      return actor.state === 'waiting';
    default:
      return true;
  }
}

function saveCpu(next: Snapshot, actor: Actor) {
  if (!next.cpu) return;
  actor.savedPc = next.cpu.pc;
  actor.savedRegister = next.cpu.register;
  next.cpu = null;
}

export function step(scenario: Scenario, snapshot: Snapshot, index: number): Snapshot | null {
  const instruction = instructionAt(scenario, snapshot, index);
  if (!instruction || !canStep(scenario, snapshot, index)) return null;

  const next: Snapshot = structuredClone(snapshot);
  const actor = next.actors[index];
  const event: Event = { actor: index, line: actor.cursor, op: instruction.op, result: 'applied' };
  next.tick += 1;
  next.event = event;
  if ('resource' in instruction) event.target = instruction.resource;
  if ('child' in instruction) event.target = `P${instruction.child}`;

  if (isBlocked(scenario, snapshot, index, instruction)) {
    event.result = 'blocked';
    actor.waitingSince = next.tick;
    actor.state = 'waiting';
    return next;
  }

  actor.waitingSince = null;
  if (scenario.processModel !== 'cpu') actor.state = 'ready';
  actor.cursor += 1;

  switch (instruction.op) {
    case 'admit':
    case 'wake':
      actor.state = 'ready';
      break;
    case 'dispatch':
      next.cpu = { actor: index, pc: actor.savedPc, register: actor.savedRegister };
      actor.state = 'running';
      break;
    case 'compute':
      if (next.cpu) {
        next.cpu.pc += 1;
        next.cpu.register += 1;
      }
      break;
    case 'preempt':
    case 'io':
      saveCpu(next, actor);
      actor.state = instruction.op === 'io' ? 'waiting' : 'ready';
      break;
    case 'exit':
      saveCpu(next, actor);
      actor.state = 'terminated';
      break;
    case 'fork':
      next.actors[instruction.child].parent = index;
      next.actors[instruction.child].image = actor.image;
      next.actors[instruction.child].state = 'ready';
      break;
    case 'exec':
      actor.image = instruction.image;
      actor.savedPc = 0;
      actor.savedRegister = 0;
      event.target = instruction.image;
      break;
    case 'join':
    case 'work':
      break;
    case 'readCounter':
    case 'readShared':
      actor.local = next.counter;
      event.value = actor.local ?? undefined;
      break;
    case 'change':
      actor.local = (actor.local ?? 0) + instruction.amount;
      event.value = actor.local;
      break;
    case 'writeCounter':
      next.counter = actor.local;
      event.value = next.counter ?? undefined;
      break;
    case 'lock':
    case 'readLock': {
      const resource = next.resources[instruction.resource];
      resource.owners.push(index);
      resource.shared = instruction.op === 'readLock';
      break;
    }
    case 'unlock': {
      const resource = next.resources[instruction.resource];
      resource.owners = resource.owners.filter((owner) => owner !== index);
      if (!resource.owners.length) resource.shared = false;
      break;
    }
    case 'wait':
      next.resources[instruction.resource].permits -= 1;
      event.value = next.resources[instruction.resource].permits;
      break;
    case 'signal':
      next.resources[instruction.resource].permits += 1;
      event.value = next.resources[instruction.resource].permits;
      break;
    case 'send':
    case 'put':
      next.buffer.push(instruction.value);
      event.value = instruction.value;
      break;
    case 'receive':
    case 'take':
      actor.message = next.buffer.shift() ?? null;
      event.value = actor.message ?? undefined;
      if (actor.message === null) event.result = 'empty';
      break;
  }

  if (actor.cursor === scenario.programs[index].instructions.length) actor.state = 'terminated';
  return next;
}

export function actorState(scenario: Scenario, snapshot: Snapshot, index: number): ProcessState {
  const actor = snapshot.actors[index];
  return actor.waitingSince !== null && canStep(scenario, snapshot, index) ? 'ready' : actor.state;
}

export function waitEdges(scenario: Scenario, snapshot: Snapshot): Array<{ from: number; to: number; resource: string }> {
  return snapshot.actors.flatMap((actor, from) => {
    const instruction = instructionAt(scenario, snapshot, from);
    const resource = requestsResource(instruction);
    if (actor.waitingSince === null || !resource || !instruction || !isBlocked(scenario, snapshot, from, instruction)) return [];
    const lock = snapshot.resources[resource];
    if (lock.kind !== 'lock' || (instruction.op === 'readLock' && lock.shared)) return [];
    return lock.owners.map((to) => ({ from, to, resource }));
  });
}

export function deadlockCycle(scenario: Scenario, snapshot: Snapshot): number[] {
  const edges = waitEdges(scenario, snapshot);
  const finished = new Set<number>();

  function visit(actor: number, path: number[]): number[] {
    const repeated = path.indexOf(actor);
    if (repeated >= 0) return [...path.slice(repeated), actor];
    if (finished.has(actor)) return [];
    for (const edge of edges.filter(({ from }) => from === actor)) {
      const cycle = visit(edge.to, [...path, actor]);
      if (cycle.length) return cycle;
    }
    finished.add(actor);
    return [];
  }

  for (const { from } of edges) {
    const cycle = visit(from, []);
    if (cycle.length) return cycle;
  }
  return [];
}

export function plannedSteps(scenario: Scenario, initial: Snapshot): Snapshot[] {
  const result: Snapshot[] = [];
  let cursor = initial;

  while (cursor.tick < TRACE_LIMIT) {
    if (deadlockCycle(scenario, cursor).length) break;
    const preferred = scenario.turns?.[cursor.tick];
    const next = preferred !== undefined && canStep(scenario, cursor, preferred)
      ? preferred
      : cursor.actors.findIndex((_, index) => canStep(scenario, cursor, index));
    if (next < 0) break;
    const frame = step(scenario, cursor, next);
    if (!frame) break;
    result.push(frame);
    cursor = frame;
  }

  return result;
}
