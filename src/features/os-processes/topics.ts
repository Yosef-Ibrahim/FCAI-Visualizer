import { Boxes, GitBranch, Lock, Mail, Workflow } from 'lucide-react';

export const OS_COURSE_PATH = '/courses/operating-systems';

export const osProcessTopics = [
  { id: 'processes', title: 'Processes', description: 'Follow processes as they share a CPU and wait for I/O.', icon: Workflow, tags: ['Process states', 'Context switches', 'Process trees'] },
  { id: 'ipc', title: 'Interprocess Communication', description: 'Send messages between processes and see when a sender or receiver has to wait.', icon: Mail, tags: ['Mailboxes', 'Blocking', 'Shared memory'] },
  { id: 'process-synchronization', title: 'Process Synchronization', description: 'Create a race, protect a critical section, and control access with semaphores.', icon: Lock, tags: ['Race conditions', 'Mutexes', 'Semaphores'] },
  { id: 'deadlock', title: 'Deadlock', description: 'Trace a cycle of waiting processes and break it with a consistent acquisition order.', icon: GitBranch, tags: ['Wait-for graphs', 'Lock ordering', 'Starvation'] },
  { id: 'synchronization-problems', title: 'Synchronization Problems', description: 'Coordinate producers, readers, writers, and dining philosophers.', icon: Boxes, tags: ['Bounded buffer', 'Readers–Writers', 'Dining philosophers'] },
] as const;

export type OsProcessTopicId = (typeof osProcessTopics)[number]['id'];
