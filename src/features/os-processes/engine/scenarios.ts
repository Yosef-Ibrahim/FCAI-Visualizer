import type { OsProcessTopicId } from '../topics';
import type { Instruction, Program, Scenario } from './simulation';

const program = (...instructions: Instruction[]): Program => ({ instructions });
const lock = (resource: string): Instruction => ({ op: 'lock', resource });
const unlock = (resource: string): Instruction => ({ op: 'unlock', resource });
const wait = (resource: string): Instruction => ({ op: 'wait', resource });
const signal = (resource: string): Instruction => ({ op: 'signal', resource });
const mutex = { kind: 'lock' } as const;

const increment: Instruction[] = [{ op: 'readCounter' }, { op: 'change', amount: 1 }, { op: 'writeCounter' }];
const protectedIncrement = program(lock('M'), ...increment, unlock('M'));
const takePair = (first: string, second: string) => program(lock(first), lock(second), { op: 'work' }, unlock(second), unlock(first));

const buffer = (capacity: number): Scenario => ({
  id: 'buffer',
  capacity,
  resources: {
    M: mutex,
    empty: { kind: 'semaphore', permits: capacity },
    full: { kind: 'semaphore', permits: 0 },
  },
  programs: [
    { role: 'producer', instructions: ['A', 'B', 'C'].flatMap((value): Instruction[] => [
      wait('empty'), lock('M'), { op: 'put', value }, unlock('M'), signal('full'),
    ]) },
    { role: 'consumer', instructions: ['A', 'B', 'C'].flatMap((): Instruction[] => [
      wait('full'), lock('M'), { op: 'take' }, unlock('M'), signal('empty'),
    ]) },
  ],
  turns: [1],
});

function philosophers(ordered: boolean): Scenario {
  return {
    id: ordered ? 'orderedDining' : 'dining',
    ring: true,
    resources: Object.fromEntries(Array.from({ length: 5 }, (_, index) => [`F${index}`, mutex])),
    programs: Array.from({ length: 5 }, (_, index) => {
      const neighbor = (index + 1) % 5;
      return ordered
        ? takePair(`F${Math.min(index, neighbor)}`, `F${Math.max(index, neighbor)}`)
        : takePair(`F${index}`, `F${neighbor}`);
    }),
    turns: [0, 1, 2, 3, 4, 0, 1, 2, 3, 4],
  };
}

export const scenariosByTopic: Record<OsProcessTopicId, readonly Scenario[]> = {
  processes: [
    {
      id: 'lifecycle',
      processModel: 'cpu',
      programs: [
        program({ op: 'admit' }, { op: 'dispatch' }, { op: 'compute' }, { op: 'io' }, { op: 'wake' }, { op: 'dispatch' }, { op: 'compute' }, { op: 'exit' }),
        program({ op: 'admit' }, { op: 'dispatch' }, { op: 'compute' }, { op: 'preempt' }, { op: 'dispatch' }, { op: 'compute' }, { op: 'exit' }),
      ],
      turns: [0, 1, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1],
    },
    {
      id: 'processTree',
      processModel: 'tree',
      programs: [
        { image: 'Shell', instructions: [{ op: 'fork', child: 1 }, { op: 'join', child: 1 }, { op: 'exit' }] },
        program({ op: 'exec', image: 'Editor' }, { op: 'work' }, { op: 'exit' }),
      ],
      turns: [0, 0, 1, 1, 1, 0, 0],
    },
  ],
  ipc: [
    {
      id: 'mailbox',
      capacity: 1,
      programs: [
        { role: 'sender', instructions: [{ op: 'send', value: 'A' }, { op: 'send', value: 'B' }] },
        { role: 'receiver', instructions: [{ op: 'receive' }, { op: 'work' }, { op: 'receive' }] },
      ],
      turns: [1, 0, 0, 1, 0, 1, 1],
    },
    {
      id: 'polling',
      capacity: 1,
      programs: [
        { role: 'sender', instructions: [{ op: 'send', value: 'A' }] },
        { role: 'receiver', instructions: [{ op: 'receive', nonBlocking: true }, { op: 'work' }, { op: 'receive', nonBlocking: true }] },
      ],
      turns: [1, 1, 0, 1],
    },
  ],
  'process-synchronization': [
    {
      id: 'race',
      counter: 0,
      programs: [program(...increment), program(...increment)],
      turns: [0, 1, 0, 1, 0, 1],
    },
    {
      id: 'mutex',
      counter: 0,
      resources: { M: mutex },
      programs: [protectedIncrement, protectedIncrement],
      turns: [0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1],
    },
    {
      id: 'permits',
      resources: { S: { kind: 'semaphore', permits: 2 } },
      programs: Array.from({ length: 3 }, () => program(wait('S'), { op: 'work' }, signal('S'))),
      turns: [0, 1, 2, 0, 0, 2, 1, 1, 2, 2],
    },
  ],
  deadlock: [
    {
      id: 'cycle',
      resources: { A: mutex, B: mutex },
      programs: [takePair('A', 'B'), takePair('B', 'A')],
      turns: [0, 1, 0, 1],
    },
    {
      id: 'ordered',
      resources: { A: mutex, B: mutex },
      programs: [takePair('A', 'B'), takePair('A', 'B')],
      turns: [0, 1],
    },
    {
      id: 'starvation',
      resources: { M: mutex },
      allowOvertaking: true,
      programs: [
        program(...Array.from({ length: 3 }, (): Instruction[] => [lock('M'), { op: 'work' }, unlock('M')]).flat()),
        program(lock('M'), { op: 'work' }, unlock('M')),
      ],
      turns: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    },
  ],
  'synchronization-problems': [
    buffer(2),
    {
      id: 'readers',
      counter: 0,
      resources: { R: mutex },
      programs: [
        ...Array.from({ length: 2 }, () => ({
          role: 'reader',
          instructions: [{ op: 'readLock', resource: 'R' }, { op: 'readShared' }, unlock('R')] as Instruction[],
        })),
        { role: 'writer', instructions: [lock('R'), ...increment, unlock('R')] },
      ],
      turns: [0, 1, 2, 0, 1, 0, 1],
    },
    philosophers(false),
    philosophers(true),
  ],
};
